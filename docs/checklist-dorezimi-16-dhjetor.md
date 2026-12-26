# Checklist dorëzimi — 16 dhjetor 2026

Kjo listë përmbledh kërkesat e profesorit dhe hapat e dorëzimit për UniBite.

## 1. Lokal real (afër fakultetit)
- [x] Aplikacioni është shënjestruar vetëm në Mitrovicë (pa zgjedhje qytetesh demo).
- [x] Është siguruar një “po” nga një lokal real afër fakultetit.
- [x] Janë shënuar: emri i lokalit dhe data — **Urban** (Përballë Universitetit Isa Boletini, Mitrovicë; pronar Dardan Ibishi), aprovuar më **26.12.2026**.

## 2. Porositë reale (Supabase)
- [ ] Projekti Supabase është aktiv (Active).
- [ ] Janë ekzekutuar skriptet SQL në Supabase SQL Editor:
  - [ ] `supabase/roles-profiles.sql`
  - [ ] `supabase/j6-hyrja-rls.sql` (nëse nuk ishte ekzekutuar më parë)
  - [ ] `supabase/j6-fshirja.sql` (nëse nuk ishte ekzekutuar më parë)
  - [ ] `supabase/j7-porosite.sql`
  - [ ] `supabase/j8-joaktiv-data.sql`
  - [ ] `supabase/j9-menu-pronari.sql`
  - [ ] `supabase/admin-rls.sql`
- [ ] Porosia ruhet në tabelën `orders` (jo vetëm në UI).
- [ ] Artikujt e porosisë ruhen në tabelën `order_items`.
- [ ] Statusi i porosisë ndryshohet nga pronari i restorantit (pa timer automatik).
- [ ] Klienti e sheh statusin e përditësuar te “Porositë e mia”.

## 3. Build dhe privatësia
- [ ] Është aktivizuar GitHub Pages për folderin `docs/` (branch `main`).
- [ ] URL publike e politikës së privatësisë funksionon: `docs/privacy-policy.html`.
- [ ] Email-i i zhvilluesit është i dukshëm.
- [ ] Është krijuar build për internal testing (Expo/EAS, Android).
- [ ] Build-i është ngarkuar në Google Play Console (Internal testing).
- [ ] Janë shtuar testerët.

## 4. Testimi final
- [ ] Regjistrimi/hyrja funksionon (student/admin).
- [ ] Klienti mund të bëjë porosi.
- [ ] Pronari mund të ndryshojë statusin e porosisë.
- [ ] Admini mund të shohë përdoruesit, restorantet dhe porositë.
- [ ] Aplikacioni është testuar në telefon real.

## Shënime
- Çelësat sekretë (`.env.local`, service role) nuk vendosen në Git.
- Të dhënat e porosive ruhen në Supabase.