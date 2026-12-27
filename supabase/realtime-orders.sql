-- UniBite — Njoftime sipas rolit në kohë reale.
-- Ekzekuto një herë në Supabase → SQL Editor si rol "postgres" (New query).
-- Pa këtë, njoftimet lokale funksionojnë vetëm kur rifreskohet ekrani, jo menjëherë.

-- 1) Përfshi orders në publikimin Realtime (idempotent).
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

-- 2) Dërgo edhe vlerat e vjetra te UPDATE, që app-i të dijë cili status ndryshoi.
alter table public.orders replica identity full;

-- 3) Kontrollo rezultatin.
select tablename from pg_publication_tables
where pubname = 'supabase_realtime' and tablename = 'orders';
