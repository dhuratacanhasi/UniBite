-- UniBite — Menaxhimi i menutë nga pronari
-- Ekzekutohet në Supabase → SQL Editor (pas j6-hyrja-rls.sql).
-- Pronari mund të shtojë dhe të ndryshojë artikuj vetëm në restorantet e tij.
-- Fshirja mbulohet tashmë nga j6-fshirja.sql.

grant insert, update on public.menu_items to authenticated;

-- 1) Shtim: vetëm brenda restorantit të pronarit.
drop policy if exists "pronari shton menute" on public.menu_items;
create policy "pronari shton menute"
  on public.menu_items for insert to authenticated
  with check (
    exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id
        and r.pronari_id = (select auth.uid())
    )
  );

-- 2) Ndryshim: vetëm artikujt e restorantit të pronarit.
drop policy if exists "pronari ndryshon menute" on public.menu_items;
create policy "pronari ndryshon menute"
  on public.menu_items for update to authenticated
  using (
    exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id
        and r.pronari_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id
        and r.pronari_id = (select auth.uid())
    )
  );

-- 3) Verifikim
-- select policyname, cmd from pg_policies where tablename = 'menu_items';
