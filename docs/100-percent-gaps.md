# UniBite — Çfarë mbetet për 100% aplikacionin

Përmbledhje e paketës së validimeve të rrepta (commit `37b895a`) dhe e hapave që mbeten për një aplikacion plotësisht funksional në telefon real.

## 1. Çfarë u zbatuar tani
- **Telefon +383:** fushë me prefiks fiks `+383`, normalizim i `044…`/`383…` në `+383 44 123 456`, pranohen vetëm celularët `043–049` dhe fiksi i Mitrovicës `028`.
- **Rrugë ekzistuese + GPS:** 685 rrugë reale të Mitrovicës nga OpenStreetMap (ODbL) me koordinata (`src/data/rrugemit.ts`); zgjedhje/filtrim nga lista, ose GPS me `expo-location` + reverse-geocode Nominatim me fallback rruga më e afërt brenda 1.5 km. Nuk pranohet tekst i lirë (p.sh. «hfhfhjf»).
- **Fjalëkalim i sigurt + rikuperim:** minimum 8 karaktere, shkronjë e madhe, numër, karakter special; checklist në regjistrim dhe rivendosje; «Harrove fjalëkalimin?» → email me lidhje `unibite://reset-password` (`src/app/forgot-password.tsx`, `src/app/reset-password.tsx`).
- **Të dhënat e kartës:** emri i mbajtësit, 16 shifra + kontroll Luhn, MM/YY jo e skaduar, CVV 3–4; formatim automatik; **nuk ruhen në bazë** — vetëm `Kartë •••• 4 shifrat e fundit` në porosi.
- **Njoftime sipas rolit:** Realtime `postgres_changes` mbi `public.orders` — pronari merr «Porosi e re», klienti merr «Përditësim i porosisë» kur ndryshon statusi (`src/lib/njoftime-rolit.ts`, `supabase/realtime-orders.sql`). Te **Urban** nuk ka më njoftime me kohëmatës: statusin e vendos vetëm pronari.
- **Përkthime:** tekstet e reja janë përkthyer edhe në anglisht; parazgjedhja mbetet shqip.

## 2. Hapat e domosdoshëm në Supabase (bëhen një herë)
1. Në **SQL Editor → New query**, zgjidh rolin **`postgres`** (jo `authenticated`, që jep `42501 permission denied`) dhe ekzekuto me radhë:
   - `supabase/fix-dardan-owner.sql` — lidh Urbanin me Dardan Ibishi (`cfb4d604-b3a2-46a1-9927-4e08ae967759`).
   - `supabase/seed-urban.sql` — dy INSERT-et (Urban + menu me 42 artikuj, oferta 07:00–11:00 kafe/çaj 0.70€).
   - `supabase/realtime-orders.sql` — përfshin `orders` në Realtime + `replica identity full`.
2. **Authentication → URL Configuration → Redirect URLs:** shto `unibite://reset-password`.
3. Kontrollo me SELECT: `pronari_id` te Urban, numrin e artikujve, dhe `tablename = 'orders'` te `pg_publication_tables`.

## 3. Çfarë mbetet për 100% (propozim sipas prioritetit)

| # | Çfarë mbetet | Pse është e nevojshme | Si zgjidhet |
|---|---|---|---|
| 1 | **APK i ri me `expo-location` + `scheme`** | OTA nuk shton module native; GPS dhe deep-link i rikuperimit nuk punojnë në APK-në e vjetër | Instalo build-in e ri Android (`eas build -p android --profile preview`) |
| 2 | **Konfigurim FCM për njoftime kur app-i është i mbyllur** | Tani njoftimet nga Realtime punojnë me app të hapur; pronari nuk merr «Porosi e re» nëse e ka mbyllur app-in | `google-services.json` / FCM v1 credentials në EAS + Edge Function që dërgon push te `expo_push_tokens` kur bëhet INSERT/UPDATE në `orders` |
| 3 | **Debitim real me kartë (PSP)** | Tani të dhënat e kartës validohen si në app-et reale, por nuk bëhet pagesë | Lidhje me PSP të licencuar (p.sh. Stripe / gateway lokal bankar) + Edge Function; kartat nuk kalojnë kurrë në serverin tonë (PCI) |
| 4 | **Verifikimi i email-it studentor** | Tani regjistrimi lejon çdo email me rregullat e universitetit; për 100% duhet konfirmim i domainit | Aktivizo «Confirm email» në Supabase Auth + template email me emrin UniBite |
| 5 | **Test i plotë në dy telefona** | Student → Urban → Dardan → ndryshim statusi → njoftim | 1 llogari studenti + 1 llogari `dardan.ibishi@urban.demo`; provo edhe «Harrove fjalëkalimin?» |
| 6 | **Anulim porosie & vlerësim (opsionale, por rekomandohet)** | Përditëson ciklin e porosisë dhe besueshmërinë e lokalit | Buton «Anulo» brenda 2 min nga konfirmuar + yje 1–5 pas dorëzimit |
| 7 | **Dorëzim i APK-së në ekip** | Preview APK direkt, pa Play Store | Shpërndaj linkun e EAS build; Elma dhe Dardan e instalojnë dhe testojnë |

## 4. Rregulla që duhen respektuar
- `.env.local` dhe `service_role` **nuk** commit-ohen; klienti përdor vetëm `anon` key.
- Statusi i porosive te Urban vendoset **vetëm nga pronari** (pa timer automatik).
- Qyteti është vetëm **Mitrovicë**; çdo 10 porosi japin kupon −10% automatikisht.
- Kush bën `git push`, ai bën edhe `eas update`.
