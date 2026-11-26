-- UniBite — Rolet, profilet dhe regjistrimi universitar (Hapi 1 DB)
-- Ekzekutohet në Supabase → SQL Editor.
-- Idempotent sa më shumë që është e mundur. I sigurt për tabelën ekzistuese (përdor ALTER/CREATE OR REPLACE).
--
-- Vendimet e projektit:
--   • Regjistrimi publik: vetëm STUDENT.
--   • Domenet e lejuara për studentë: @umib.net (umib), @ibcmitrovica.eu (ibcmitrovica).
--   • Studenti zgjedh universitetin; emaili duhet të përputhet me domenin. Validim edhe në backend (trigger).
--   • Pronarët/adminët mund të kenë email tjetër; rolin e tyre e vendos/admin aprovon admini.
--   • Guest nuk është rol në DB.

-- #region 1 · tabela profiles (ekzistuese) + kolona university
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'student'
    check (role in ('student', 'restaurant_owner', 'admin')),
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists university text;

-- Kufizim për universitetin: vlera të lejuara ose NULL (për owner/admin të krijuar nga admini).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_university_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_university_check
      check (university in ('umib', 'ibcmitrovica') or university is null);
  end if;
end $$;

alter table public.profiles enable row level security;

grant select, update on public.profiles to authenticated;
-- #endregion

-- #region 2 · funksion ndihmës: a është admin?
-- SECURITY DEFINER + search_path fikse për të shmangur recursion në RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
-- #endregion

-- #region 3 · trigger: krijo profil pas regjistrimit
-- Regjistrimi publik krijon vetëm student.
-- Validim backend: universiteti dhe domeni duhet të përputhen.
--   umib        -> @umib.net
--   ibcmitrovica -> @ibcmitrovica.eu
-- Email-e studente pa university metadata refuzohen (duhet zgjedhur universiteti në app).
-- Email-e jo-studente pa university metadata lejohen si profil student me university NULL,
-- që admini të mund të krijojë llogari pronari/admini dhe pastaj t'ua caktojë rolin;
-- këto llogari NUK marrin leje pronari/admini pa ndryshim roli nga admini.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_university text;
begin
  v_email := lower(trim(coalesce(new.email, '')));
  v_university := lower(trim(coalesce(new.raw_user_meta_data ->> 'university', '')));

  if v_email = '' then
    raise exception 'Email-i mungon';
  end if;

  if v_university <> '' then
    if v_university not in ('umib', 'ibcmitrovica') then
      raise exception 'Universiteti i zgjedhur nuk është i vlefshëm';
    end if;

    if v_university = 'umib' and right(v_email, length('@umib.net')) <> '@umib.net' then
      raise exception 'Për Universitetin "Isa Boletini" përdor email @umib.net';
    end if;

    if v_university = 'ibcmitrovica' and right(v_email, length('@ibcmitrovica.eu')) <> '@ibcmitrovica.eu' then
      raise exception 'Për IBCM përdor email @ibcmitrovica.eu';
    end if;
  else
    -- Nuk ka university metadata: blloko email-et studentore që anashkalojnë formularin.
    if right(v_email, length('@umib.net')) = '@umib.net'
       or right(v_email, length('@ibcmitrovica.eu')) = '@ibcmitrovica.eu' then
      raise exception 'Zgjidh universitetin dhe përdor formularin e regjistrimit';
    end if;
    -- Email jo-studentor pa metadata: lejo krijimin (për rrjedha admini), roli mbetet student.
    v_university := null;
  end if;

  insert into public.profiles (id, email, role, university)
  values (new.id, v_email, 'student', nullif(v_university, ''))
  on conflict (id) do update
    set email = excluded.email,
        university = coalesce(excluded.university, public.profiles.university);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
-- #endregion

-- #region 4 · trigger: mos lejo ndryshimin e rolit nga vetë përdoruesi
-- SQL Editor / postgres (auth.uid() null) lejohet për administrim manual.
-- Admini i autentikuar lejohet gjithashtu.
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is null then
      return new;
    end if;

    if not public.is_admin() then
      raise exception 'Nuk ke leje ta ndryshosh rolin';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_role_change on public.profiles;
create trigger prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_role_change();
-- #endregion

-- #region 5 · RLS policies për profiles
drop policy if exists "profiles select own or admin" on public.profiles;
drop policy if exists "profiles update own" on public.profiles;
drop policy if exists "profiles insert own" on public.profiles;

-- Lexim: përdoruesi sheh profilin e vet; admini sheh të gjithë.
create policy "profiles select own or admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

-- Përditësim: vetëm profili i vet ose admini. Roli mbrohet nga trigger-i prevent_role_change.
create policy "profiles update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- Insert nga klienti nuk lejohet; profili krijohet nga trigger-i on_auth_user_created.
-- #endregion

-- #region 6 · backfill/migrim për profile ekzistuese
-- Shton profile për përdoruesit auth që mungojnë.
insert into public.profiles (id, email, role, university)
select
  u.id,
  lower(trim(coalesce(u.email, ''))),
  'student',
  case
    when right(lower(trim(coalesce(u.email, ''))), length('@umib.net')) = '@umib.net' then 'umib'
    when right(lower(trim(coalesce(u.email, ''))), length('@ibcmitrovica.eu')) = '@ibcmitrovica.eu' then 'ibcmitrovica'
    else null
  end
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

-- Plotëson university për profile ekzistuese ku mungon, nëse domeni është i njohur.
update public.profiles
set university = case
  when right(lower(email), length('@umib.net')) = '@umib.net' then 'umib'
  when right(lower(email), length('@ibcmitrovica.eu')) = '@ibcmitrovica.eu' then 'ibcmitrovica'
  else university
end
where university is null;
-- #endregion

-- #region 7 · cakto adminët (ruaj adminët ekzistues)
-- MOS ndrysho adminët ekzistues pa arsye. Ky bllok është i sigurt për t'u riekzekutuar.
update public.profiles
set role = 'admin'
where email in (
  'elma.arifi@umib.net',
  'dhurate.canhasi@umib.net'
);
-- #endregion

-- #region 8 · verifikim
-- select id, email, role, university, created_at from public.profiles order by created_at desc;
-- select routine_name from information_schema.routines where routine_schema='public' and routine_name in ('is_admin','prevent_role_change','handle_new_user');
-- select tgname from pg_trigger where tgname in ('on_auth_user_created','prevent_role_change');
-- #endregion
