-- UniBite — Foto nga telefoni (Supabase Storage)
-- Ekzekutohet në Supabase → SQL Editor (pas roles-profiles.sql, j6-hyrja-rls.sql, admin-rls.sql).
-- Bucket publik për lexim; vetëm admini dhe pronari i restorantit mund të ngarkojnë/njdryshojnë/fshijnë foto.
-- Rrugët: restoranti/{restaurant_id}/{file} dhe menuja/{restaurant_id}/{file}
--
-- RËNDËSISHME: nëse SQL Editor lejon vetëm NJË deklaratë për "Run", ekzekuto secilën veç e veç.

-- 1) Krijo bucket-in (publik, deri në 5 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('unibite-foto', 'unibite-foto', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- 2) Lexim: të gjithë mund t'i shohin fotot e publikuara
drop policy if exists "unibite foto lexo" on storage.objects;
create policy "unibite foto lexo"
  on storage.objects for select
  using (bucket_id = 'unibite-foto');

-- 3) Admini mund të ngarkojë, ndryshojë dhe fshijë çdo foto
drop policy if exists "unibite foto admin" on storage.objects;
create policy "unibite foto admin"
  on storage.objects for all to authenticated
  using (bucket_id = 'unibite-foto' and public.is_admin())
  with check (bucket_id = 'unibite-foto' and public.is_admin());

-- 4) Pronari: vetëm fotot e restorantit të vet (restoranti/... dhe menuja/...)
drop policy if exists "unibite foto pronari" on storage.objects;
create policy "unibite foto pronari"
  on storage.objects for all to authenticated
  using (
    bucket_id = 'unibite-foto'
    and (storage.foldername(name))[1] in ('restoranti', 'menuja')
    and exists (
      select 1 from public.restaurants r
      where r.id::text = (storage.foldername(name))[2]
        and r.pronari_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'unibite-foto'
    and (storage.foldername(name))[1] in ('restoranti', 'menuja')
    and exists (
      select 1 from public.restaurants r
      where r.id::text = (storage.foldername(name))[2]
        and r.pronari_id = (select auth.uid())
    )
  );
