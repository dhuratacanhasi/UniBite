-- J7 · UniBite — Porositë reale (orders + order_items)
-- Ekzekutohet në Supabase → SQL Editor.
--
-- RËNDËSISHME: nëse SQL Editor lejon vetëm NJË deklaratë për "Run",
-- ekzekuto secilën deklaratë veç e veç, nga lart poshtë.

-- 1) Tabela e porosive
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  kodi text not null,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  restaurant_id uuid references public.restaurants (id) on delete set null,
  restaurant_name text not null default '',
  status text not null default 'konfirmuar'
    check (status in ('konfirmuar', 'pergatitje', 'rruges', 'derguar')),
  total numeric(10,2) not null default 0,
  zbritja numeric(10,2) not null default 0,
  totali_fundit numeric(10,2) not null default 0,
  qyteti text not null default '',
  adresa text not null default '',
  telefoni text not null default '',
  pagesa text not null default '',
  shenime text not null default '',
  created_at timestamptz not null default now()
);

-- 2) Artikujt e porosisë
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  emri text not null default '',
  sasia integer not null default 1,
  cmimi numeric(10,2) not null default 0
);

-- 3) Indekse
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

create index if not exists orders_restaurant_idx on public.orders (restaurant_id, created_at desc);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- 4) RLS
alter table public.orders enable row level security;

alter table public.order_items enable row level security;

grant select, insert on public.orders to authenticated;

grant update (status) on public.orders to authenticated;

grant select, insert on public.order_items to authenticated;

-- 5) Klienti sheh porositë e veta
drop policy if exists "klienti lexon porosite e veta" on public.orders;

create policy "klienti lexon porosite e veta"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()));

-- 6) Klienti krijon porosi për vete
drop policy if exists "klienti krijon porosi" on public.orders;

create policy "klienti krijon porosi"
  on public.orders for insert to authenticated
  with check (user_id = (select auth.uid()));

-- 7) Pronari i restorantit sheh porositë e restorantit të tij
drop policy if exists "pronari lexon porosite e restorantit" on public.orders;

create policy "pronari lexon porosite e restorantit"
  on public.orders for select to authenticated
  using (
    exists (
      select 1 from public.restaurants r
      where r.id = orders.restaurant_id
        and r.pronari_id = (select auth.uid())
    )
  );

-- 8) Pronari ndryshon statusin e porosive të restorantit të tij
drop policy if exists "pronari ndryshon statusin" on public.orders;

create policy "pronari ndryshon statusin"
  on public.orders for update to authenticated
  using (
    exists (
      select 1 from public.restaurants r
      where r.id = orders.restaurant_id
        and r.pronari_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.restaurants r
      where r.id = orders.restaurant_id
        and r.pronari_id = (select auth.uid())
    )
  );

-- 9) Klienti sheh artikujt e porosive të veta
drop policy if exists "klienti lexon artikujt e porosive" on public.order_items;

create policy "klienti lexon artikujt e porosive"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = (select auth.uid())
    )
  );

-- 10) Pronari sheh artikujt e porosive të restorantit të tij
drop policy if exists "pronari lexon artikujt e porosive" on public.order_items;

create policy "pronari lexon artikujt e porosive"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      join public.restaurants r on r.id = o.restaurant_id
      where o.id = order_items.order_id
        and r.pronari_id = (select auth.uid())
    )
  );

-- 11) Klienti shton artikujt e porosisë së vet
drop policy if exists "klienti shton artikujt" on public.order_items;

create policy "klienti shton artikujt"
  on public.order_items for insert to authenticated
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = (select auth.uid())
    )
  );
