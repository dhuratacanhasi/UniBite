# 🍽️ UniBite

**Aplikacion mobil për porositje ushqimi** — shfletim restorantesh, menu, shportë, checkout, besnikëri dhe ndjekje porosie.

![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres%20%2B%20RLS-3ECF8E?logo=supabase&logoColor=white)

## APK (Preview Android)

- **Shkarko/instalo APK (EAS build, preview):** https://expo.dev/accounts/dhuratecanhasis-team/projects/unibite/builds/4ad68ed7-4321-478f-b901-a1e4d4f345fe
  (skedari direkt: https://expo.dev/artifacts/eas/Mqe8-ixo6Czrr5qjCJLhkcoXyBgTgjVrjdmIPl7jzjQ.apk)
- **Privacy policy (publike):** https://dhuratacanhasi.github.io/UniBite/privacy-policy.html
- **Kanal OTA (preview):** `preview` (runtime `1.0.0`)

> Instalo APK-në e fundit për testim në telefon real. Ky build përfshin `expo-image-picker` (foto nga galeria), prandaj zëvendësoni çdo instalim të mëparshëm. Ndryshimet vetëm JS pas këtij build-i merren me `eas update`; ndryshimet native kërkojnë build të ri APK.

---

## Për projektin

UniBite është një aplikacion mobil i ndërtuar me **Expo (React Native)** dhe **Supabase**, që u mundëson përdoruesve të shfletojnë restorante, të shohin menunë, të shtojnë produkte në shportë dhe të bëjnë porosi për dorëzim. Aplikacioni është ndërtuar si projekt i lëndës dhe demonstron një rrjedhë të plotë: autentifikim, katalog me të dhëna reale, RLS në server, porositje dhe besnikëri.

### Karakteristikat kryesore

- 🔐 **Autentifikim** me email dhe fjalëkalim përmes Supabase Auth.
- 👤 **Modaliteti vizitor** — shfletim i katalogut demo pa llogari; porositja dhe shtimi i restorantit kërkojnë llogari. Shporta ruhet edhe pas hyrjes në llogari.
- 🏙️ **Fokus në Mitrovicë** — aplikacioni është dedikuar studentëve në Mitrovicë; nga katalogu demo prej 20 restorantesh dhe 160 artikujsh, në ekranin kryesor shfaqen vetëm restorantet në Mitrovicë.
- 🛒 **Shportë dhe checkout** — qytet i dorëzimit (Mitrovicë), adresë, telefon, mënyrë pagese (cash/kartë), shënime dhe përmbledhje e porosisë.
- 🎁 **Programi i besnikërisë** — çdo 10 porosi të përfunduara fiton një kupon **−10%**, i cili aplikohet automatikisht në checkout. Ekran i dedikuar shpërblimesh.
- 📦 **Porositë reale** — porositë ruhen në Supabase (`orders` / `order_items`) dhe statusi ndryshohet nga pronari i restorantit (pa timer automatik).
- 🏪 **Menaxhimi i restoranteve** — përdoruesi mund të shtojë dhe të fshijë restorantin e vet; restorantet e tjera mbeten të pandryshueshme falë RLS-së.
- 🌐 **Ndërfaqe dygjuhëshe** — shqip (parazgjedhur) dhe anglisht, duke përfshirë përmbajtjen e katalogut; zgjedhja ruhet në pajisje.
- 📍 **Lokacion i qartë** — profili dhe checkout-i tregojnë Mitrovicën si qytet të aplikacionit; adresa e dorëzimit plotësohet në checkout.
- 🎨 **Identitet vizual** — paletë vjollcë (`#7C3AED` / `#5B21B6`), ikona PNG të personalizuara dhe ekran splash i markës.

## Teknologjitë

| Shtresa | Teknologjia |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Gjuha | TypeScript 6 |
| Navigimi | Expo Router (file-based routing) |
| Backend | Supabase (Auth, PostgreSQL, Row Level Security) |
| Ruajtja lokale | `expo-sqlite` (polyfill për `localStorage`) |
| UI | React Native core, Expo Linear Gradient, ikona PNG |

## Struktura e projektit

```text
src/
├── app/                 # Ekranet (Expo Router)
│   ├── index.tsx        # Home: qyteti, ofertat, lista e restoranteve
│   ├── restaurant/[id]  # Menuja e restorantit
│   ├── artikull/[id]    # Detajet e produktit
│   ├── cart.tsx         # Shporta
│   ├── checkout.tsx     # Porosia
│   ├── porosite.tsx     # Ndjekja e porosive
│   ├── shperblimet.tsx  # Shpërblimet dhe kuponat
│   ├── profili.tsx      # Profili, besnikëria, restorantet e mia
│   ├── add-restaurant.tsx
│   └── hyrja.tsx        # Hyrje / regjistrim
├── components/          # Komponentë të ripërdorshëm (butona, shiriti i poshtëm, ofertat)
├── context/             # Gjendja globale: shporta, lokacioni, besnikëria, porositë, tema
├── data/                # Katalogu demo dhe përkthimet e përmbajtjes
├── i18n/                # Fjalori shqip ⇄ anglisht dhe konteksti i gjuhës
├── lib/                 # Supabase, sesioni, bashkimi i katalogut
└── types/               # Tipet TypeScript

supabase/
├── seed-katalogu.sql      # Të dhëna fillestare për katalogun
├── j6-hyrja-rls.sql       # Politikat RLS për restaurants / menu_items
├── j6-fshirja.sql         # Politikat për fshirjen e restorantit të vet
├── roles-profiles.sql     # Profilet, rolet dhe regjistrimi universitar
├── j7-porosite.sql        # Porositë reale (orders / order_items) + RLS
├── j8-joaktiv-data.sql    # Periudha joaktive për restorantet
├── j9-menu-pronari.sql    # Menaxhimi i menusë nga pronari + RLS
└── admin-rls.sql          # Politika shtesë leximi për adminin
```

## Instalimi dhe nisja

**Kërkesat:** Node.js 20+, npm, aplikacioni Expo Go (ose emulator Android/iOS).

```bash
# 1. Klonimi i repositorit
git clone https://github.com/dhuratacanhasi/projekti-im.git
cd projekti-im

# 2. Instalimi i varësive
npm install

# 3. Konfigurimi i variablave të mjedisit
#    Kopjo .env.example në .env.local dhe plotëso vlerat e projektit Supabase
cp .env.example .env.local

# 4. Nisja e aplikacionit
npx expo start
```

Skano QR-kodin me Expo Go ose shtyp `a` për emulatorin Android.

### Variablat e mjedisit

Krijo skedarin `.env.local` në rrënjë të projektit:

```env
EXPO_PUBLIC_SUPABASE_URL=https://<projekti>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

> ⚠️ `.env.local` nuk duhet të komitohet kurrë. Vetëm çelësi **anon/publishable** përdoret në klient — çelësi `service_role` nuk duhet të shfaqet në aplikacion.

## Konfigurimi i Supabase

Në **Supabase → SQL Editor**, ekzekuto skriptet sipas radhës:

1. `supabase/seed-katalogu.sql` — katalogu i restoranteve dhe menusë.
2. `supabase/j6-hyrja-rls.sql` — RLS për restaurants/menu_items.
3. `supabase/j6-fshirja.sql` — fshirja e restorantit të pronarit.
4. `supabase/roles-profiles.sql` — profilet, rolet (student/pronar/admin).
5. `supabase/j7-porosite.sql` — porositë reale dhe statusi.
6. `supabase/j8-joaktiv-data.sql` — periudha joaktive e restorantit.
7. `supabase/j9-menu-pronari.sql` — menaxhimi i menusë nga pronari.
8. `supabase/admin-rls.sql` — qasja e adminit për lexim të të dhënave.
9. `supabase/seed-urban.sql` — menuja reale e Urban-it (42 artikuj, oferta 07:00–11:00).
10. `supabase/fix-dardan-owner.sql` — pronari i Urban-it (statusi vendoset vetëm nga pronari).
11. `supabase/realtime-orders.sql` — njoftimet Realtime sipas rolit.
12. `supabase/storage-foto.sql` — bucket-i `unibite-foto` dhe RLS për foto nga telefoni.

> Nëse SQL Editor lejon vetëm një deklaratë për “Run”, ekzekuto secilën deklaratë veç e veç.

### Modeli i sigurisë (RLS)

- Vizitorët (`anon`) **nuk** kanë qasje në tabelat e katalogut.
- Përdoruesit e kyçur lexojnë katalogun e përbashkët (`pronari_id IS NULL`) dhe restorantet e veta.
- `pronari_id` mbushet automatikisht nga serveri me `auth.uid()`; klienti nuk e dërgon.
- Shtimi dhe ndryshimi lejohen vetëm për rreshtat e pronarit.

## Të dhënat dhe ruajtja

| Të dhëna | Ruajtja |
| --- | --- |
| Porositë dhe artikujt e porosisë | Supabase (`orders`, `order_items`) |
| Profili/roli i përdoruesit | Supabase (`profiles`) |
| Kuponat/besnikëria | Lokale në pajisje (`unibite_kuponat:<userId>`) |
| Gjuha | Lokale në pajisje (`unibite_gjuha`) |
| Qyteti i llogarisë (Mitrovicë) | Lokale në pajisje (`unibite_qyteti_llogarise:<userId>`) |

Porositë ruhen në server (Supabase) dhe statusi i tyre ndryshohet nga pronari i restorantit. Kuponat dhe preferencat ruhen lokalisht për çdo llogari.

## Foto nga telefoni dhe dorëzimi sipas universitetit

- **Admini** mund të ndryshojë foton e çdo restoranti nga `Admin → Restorantet → 📷 Ndrysho foton e restorantit`.
- **Pronari** mund të ndryshojë foton e restorantit të vet (`Paneli i Pronarit`) dhe t'u shtojë/ndryshojë foto artikujve brenda `Menuja`.
- Fotot ruhen në Supabase Storage (`unibite-foto`) me RLS: vetëm admini ose pronari i atij restoranti mund t'i ngarkojë.
- Në **checkout**, studentët e **UMIB-it** zgjedhin objektin/ndërtesën (`Objekti 1`, `Objekti 2`, … ose `Tjetër`) poshtë rrugës/GPS; studentët e **IBCM-it** mund të zgjedhin **„Do ta tregojë më vonë“**.

## Gati për Demo Day

- Ditari i testimeve (5 përdorues jashtë ekipit + 3 rregullime): [docs/testimet.md](docs/testimet.md)
- Listing-u për Google Play (përshkrim, screenshots, hapa): [docs/play-listing.md](docs/play-listing.md)
- Checklist: [docs/checklist-dorezimi-16-dhjetor.md](docs/checklist-dorezimi-16-dhjetor.md)
- Politika e privatësisë: [docs/privacy-policy.html](docs/privacy-policy.html)
- Pas aktivizimit të GitHub Pages (main / `docs`), URL publike: `https://dhuratacanhasi.github.io/UniBite/privacy-policy.html`

## Ekipi

- **Elma Arifi**
- **Dhurata Canhasi**

Projekt i lëndës — UniBite · versioni 1.0.0.

## Licenca

Shih [LICENSE](LICENSE).
