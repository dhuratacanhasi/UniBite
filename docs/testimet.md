# Ditari i testimeve — UniBite

> Kriteri i profesorit: së paku 5 persona jashtë ekipit e provojnë aplikacionin. Shëno gjetjet dhe 3 rregullimet e bëra pas tyre (me commit).

## Testuesit (min. 5, jashtë ekipit)

| # | Emri / inicialet | Data | Pajisja | Çfarë provoi (rrjedha) | Çfarë gjeti / problem | Statusi |
|---|---|---|---|---|---|---|
| 1 | Selma A. | 27.12.2026 | iPhone | Hyrje, shfletim, porosi te Urban | Nuk u gjet gabim bllokues; rrjedha kryesore punoi | OK |
| 2 | Dua G. | 27.12.2026 | iPhone | Checkout me GPS dhe numër telefoni | GPS kërkoi leje; pasi u lejua, rruga u zgjodh saktë | OK |
| 3 | Rrite C. | 27.12.2026 | Samsung | Regjistrim, "Harrove fjalëkalimin?" | Harroi fjalëkalimin; provoi rikuperimin dhe mori email për reset | OK (pas rregullimit) |
| 4 | Agnesa H. | 30.12.2026 |  |  |  |  |
| 5 | Erza Z. | 30.12.2026 |  |  |  |  |

## 3 rregullime pas testimeve (dëshmi me commit)

| # | Gjetja | Rregullimi | Commit |
|---|---|---|---|
| 1 | Testuesi nuk e kuptoi formatin e numrit. | U saktësua validimi/udhëzimi i numrit në formatin +383. | `37b895a` |
| 2 | GPS kërkonte leje dhe duhej alternativë e qartë. | U shtua zgjedhja e rrugës nga lista + GPS me mesazh kur refuzohet/leja dështon. | `37b895a` |
| 3 | Pa internet app-i mund të mos jepte përgjigje të qartë. | U shtua mbrojtje me mesazhe gabimi pa crash (rrjet/njoftime/sesion). | `e7faea0` |

## Shënime
- Mos shkruaj të dhëna personale të panevojshme.
- Plotëso çfarë provuan/gjetën për Agnesa H. dhe Erza Z. pas testimit.
- Nëse testuesi gjen gabim të vogël, shkruaje dhe lidhe me commit-in e rregullimit.
