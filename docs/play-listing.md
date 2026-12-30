# UniBite — Listing-u për Google Play (testim i brendshëm)

> Kriteri 4 i profesorit: faqe publike e privatësisë, ikona, pamjet e ekranit, përshkrimi dhe build-i i ngarkuar në Google Play (testim i brendshëm ose i mbyllur). Miratimi në Play **nuk vlerësohet**.

## 1) Faqja publike e privatësisë
https://dhuratacanhasi.github.io/UniBite/privacy-policy.html

## 2) Përshkrimi i aplikacionit (kopjo në Play Console → Store presence → Store listing)

**Përshkrim i shkurtër (80 karaktere):**
> Porosit ushqim në Mitrovicë nga studentët e UMIB-it dhe IBCM-it.

**Përshkrim i plotë:**
> UniBite është aplikacioni i porositjes së ushqimit për studentët në Mitrovicë.
>
> Shfleto restorantet dhe menytë, shto produkte në shportë dhe dërgo porosi me rrugë ekzistuese të Mitrovicës ose me GPS. Studentët e UMIB-it tregojnë objektin/ndërtesën ku dorëzohet porosia, ndërsa studentët e IBCM-it mund ta tregojnë adresën e saktë më vonë.
>
> • Menyja reale e Urban-it me ofertën e mëngjesit 07:00–11:00 (kafe/çaj 0.70€)
> • Statusi i porosisë vendoset nga pronari i restorantit, jo nga një kohëmatës
> • Njoftime sipas rolit: pronari merr "Porosi e re", klienti merr "Përditësim i porosisë"
> • Çdo 10 porosi → kupon automatik −10%
> • Fotot e restoranteve dhe të artikujve mund të ndryshohen drejtpërdrejt nga telefoni (admin / pronar)
> • Shqip dhe anglisht, temë e ndriçuar/e errët
>
> Faqja e privatësisë: https://dhuratacanhasi.github.io/UniBite/privacy-policy.html

## 3) Pamjet e ekranit (screenshots) — 4–5 foto nga telefoni
1. Ekrani kryesor: lista e restoranteve (Urban) + shiriti i qytetit Mitrovicë.
2. Menuja e Urban-it me çmimet dhe ofertën 07:00–11:00.
3. Checkout: rruga/GPS + objekti UMIB ose opsioni "Do ta tregojë më vonë" (IBCM).
4. "Porositë e mia" me statusin e vendosur nga pronari.
5. Paneli i pronarit: porosia + menuja/fotot.

Ruaji në `docs/screenshots/` dhe ngarkoji në Play Console → Store listing → Phone screenshots.

## 4) Hapat në Play Console
1. Krijo aplikacionin **UniBite** (Android, `com.dhuratacanhasi.unibite`).
2. Plotëso përshkrimin, ikonën (512×512) dhe pamjet e ekranit; vendos linkun ePrivacy Policy.
3. Testim i brendshëm (Internal testing) → **Create new release** → ngarko **AAB**-në nga `npx eas build -p android --profile production`.
4. Shto testuesit (email-et) dhe shpërnda linkun e testimit.
5. Në Demo Day trego pamjen nga Play Console (build i ngarkuar); nuk duhet miratim nga Google.

## 5) Ngrirja (12 janar 2027, 20:00)
- `git tag demo-day` + `git push origin demo-day`
- Ngarko APK-në e fundit si **GitHub Release** (`docs/apk.md` / linku në README).
