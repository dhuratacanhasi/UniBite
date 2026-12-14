-- UniBite — Periudha kur restoranti nuk mund të përdoret
-- Ekzekutohet në Supabase → SQL Editor (pas j6-hyrja-rls.sql).
-- Pronari cakton datat; klienti i sheh në listë si shënim "joaktiv deri më ...".
-- Idempotent: mund të riekzekutohet.

-- 1) Kolonat e reja (NULL = nuk ka periudhë të caktuar)
alter table public.restaurants
  add column if not exists joaktiv_nga date,
  add column if not exists joaktiv_deri date;

-- 2) Deri duhet të jetë pas/or e njëjtë me nga.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'restaurants_joaktiv_deri_check'
      and conrelid = 'public.restaurants'::regclass
  ) then
    alter table public.restaurants
      add constraint restaurants_joaktiv_deri_check
      check (joaktiv_deri is null or joaktiv_nga is null or joaktiv_deri >= joaktiv_nga);
  end if;
end $$;

-- 3) Verifikim
-- select id, name, is_active, joaktiv_nga, joaktiv_deri from public.restaurants;
