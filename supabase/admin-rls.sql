-- UniBite — Politika RLS shtesë për ADMIN
-- Ekzekutohet në Supabase → SQL Editor (pas roles-profiles.sql).
-- Lejon adminin të lexojë të gjitha restorantet, menutë, porositë dhe artikujt.
--
-- RËNDËSISHME: nëse SQL Editor lejon vetëm NJË deklaratë për "Run",
-- ekzekuto secilën deklaratë veç e veç.

-- 1) Restorantet: admini i sheh të gjitha
drop policy if exists "admin lexon restorantet" on public.restaurants;
create policy "admin lexon restorantet"
  on public.restaurants for select to authenticated
  using (public.is_admin());

-- 2) Menutë: admini i sheh të gjitha
drop policy if exists "admin lexon menute" on public.menu_items;
create policy "admin lexon menute"
  on public.menu_items for select to authenticated
  using (public.is_admin());

-- 3) Porositë: admini i sheh të gjitha
drop policy if exists "admin lexon porosite" on public.orders;
create policy "admin lexon porosite"
  on public.orders for select to authenticated
  using (public.is_admin());

-- 4) Artikujt e porosive: admini i sheh të gjitha
drop policy if exists "admin lexon artikujt e porosive" on public.order_items;
create policy "admin lexon artikujt e porosive"
  on public.order_items for select to authenticated
  using (public.is_admin());
