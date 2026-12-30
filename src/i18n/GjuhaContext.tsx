import { createContext, useContext, useEffect, type ReactNode, useState } from "react";
import "expo-sqlite/localStorage/install";

// Gjuha e aplikacionit: shqip (parazgjedhur) ose anglisht.
// Përkthimi bëhet me tekstin shqip si çelës, që kodet të mbeten të lexueshme.
export type Gjuha = "sq" | "en";

const CELESI = "unibite_gjuha";

const ANGLISHT: Record<string, string> = {
  // #region te perbashketa
  Anulo: "Cancel",
  Hyr: "Sign in",
  Dil: "Sign out",
  Fshi: "Delete",
  Gabim: "Error",
  Sukses: "Success",
  "Prisni…": "Please wait…",
  "Po dilni…": "Signing out…",
  "Hyr / Krijo llogari": "Sign in / Create account",
  "Kërkohet llogari": "Account required",
  "Për të porositur duhet të hyni ose të krijoni llogari.":
    "To order, sign in or create an account.",
  "Për të shtuar restorant duhet të hyni ose të krijoni llogari.":
    "To add a restaurant, sign in or create an account.",
  "Ndrysho gjuhën": "Change language",
  "Pamja e aplikacionit": "App appearance",
  Light: "Light",
  Dark: "Dark",
  "Sipas pajisjes": "Use device setting",
  // #endregion

  // #region menuja dhe titujt
  "UniBite · Vizitor": "UniBite · Visitor",
  "Profili im": "My profile",
  "Shto Restorant": "Add restaurant",
  Menuja: "Menu",
  Shporta: "Cart",
  Porosia: "Order",
  "Shpërblimet": "Rewards",
  "Porositë e mia": "My orders",
  "Porosia juaj po përgatitet": "Your order is being prepared",
  "Oferta e mëngjesit (07:00–11:00): të gjitha kafetë dhe çajrat 0.70€": "Morning offer (07:00–11:00): all coffees and teas €0.70",
  "Porosia juaj është në rrugë": "Your order is on the way",
  "Porosia juaj pothuajse ka mbërritur": "Your order is almost there",
  "Ushqimi ka mbërritur": "Your food has arrived",
  "Porosia u konfirmua": "Order confirmed",
  "Porosia po përgatitet": "Order is being prepared",
  "Porosia është në rrugë": "Order is on the way",
  "Porosia u dorëzua": "Order delivered",
  "~{minuta} min": "~{minuta} min",
  "Koha pritshme: {minuta} min · {kaluar} min nga porosia": "Estimated time: {minuta} min · {kaluar} min since order",
  "{kaluar} min nga porosia": "{kaluar} min since order",
  Hyrja: "Sign in",
  Restorantet: "Restaurants",
  "Porositë": "Orders",
  // #endregion

  // #region faqja kryesore
  "Përshëndetje": "Hello",
  "Çka po hajmë sot?": "What are we eating today?",
  "{n} restorante · po shfletoni si vizitor": "{n} restaurants · browsing as visitor",
  "{n} restorante · gati për porosi": "{n} restaurants · ready to order",
  "Shporta · {n}": "Cart · {n}",
  "+ Shto": "+ Add",
  "Vizitor · Hyni për të porositur ose për të shtuar restorant":
    "Visitor · Sign in to order or add a restaurant",
  "Nuk ka restorante aktualisht": "No restaurants at the moment",
  "Provoni përsëri më vonë ose kontaktoni administratorin.":
    "Please try again later or contact the administrator.",
  "Po ngarkohen restorantet...": "Loading restaurants...",
  "Provo përsëri": "Try again",
  // #endregion

  // #region checkout
  "Mungon adresa": "Address missing",
  "Shkruani adresën / lokacionin e dorëzimit.": "Enter the delivery address / location.",
  "Mungon telefoni": "Phone missing",
  "Shkruani një numër telefoni të saktë.": "Enter a valid phone number.",
  "Shporta është bosh": "Your cart is empty",
  "Shtoni produkte para se të porosisni.": "Add items before ordering.",
  "Cash në dorëzim": "Cash on delivery",
  "Kartë në dorëzim": "Card on delivery",
  "Porosia u dërgua": "Order placed",
  "Qyteti: {qyteti}\nAdresa: {adresa}\nTelefoni: {telefoni}\nPagesa: {pagesa}\n{shenime}{kupon}\n{rreshtat}\n\nTotali: €{totali}":
    "City: {qyteti}\nAddress: {adresa}\nPhone: {telefoni}\nPayment: {pagesa}\n{shenime}{kupon}\n{rreshtat}\n\nTotal: €{totali}",
  "Shënime: {shenime}\n": "Notes: {shenime}\n",
  "Kupon: {kodi} (−{zbritje}%)\nZbritja: −€{zbritjaEuro}\n":
    "Coupon: {kodi} (−{zbritje}%)\nDiscount: −€{zbritjaEuro}\n",
  "Urime!": "Congratulations!",
  "Fitove një kupon {zbritje}% për porosinë e radhës.\nKodi: {kodi}\n\nDo të aplikohet automatikisht në checkout.":
    "You earned a {zbritje}% coupon for your next order.\nCode: {kodi}\n\nIt will be applied automatically at checkout.",
  "Kthehu te restorantet": "Back to restaurants",
  "Të dhënat e porosisë": "Order details",
  "Plotësoni adresën dhe telefonin që dorëzuesi t'ju gjejë.":
    "Fill in your address and phone so the courier can find you.",
  "Qyteti i dorëzimit": "Delivery city",
  "Adresa / lokacioni i dorëzimit *": "Delivery address / location *",
  "Rruga, numri, kati, apartamenti": "Street, number, floor, apartment",
  "Numri i telefonit *": "Phone number *",
  "Mënyra e pagesës": "Payment method",
  "Shënime (opsionale)": "Notes (optional)",
  "p.sh. pa qepë, zile 3, kati 2": "e.g. no onions, bell 3, floor 2",
  "Kupon −{zbritje}%": "Coupon −{zbritje}%",
  "Kodi: {kodi} · trokit për ta {veprim}": "Code: {kodi} · tap to {veprim}",
  hequr: "remove",
  "përdorur": "apply",
  "Besnikëria UniBite": "UniBite Loyalty",
  "{progresi}/{pragu} porosi drejt kuponit të radhës −10%":
    "{progresi}/{pragu} orders towards your next −10% coupon",
  "Përmbledhja e porosisë": "Order summary",
  "Zbritja e kuponit": "Coupon discount",
  Totali: "Total",
  "Porosit dhe konfirmo": "Place order",
  // #endregion

  // #region porosite
  "Fshi historikun?": "Clear history?",
  "Të gjitha porositë do të hiqen nga ky telefon. Ky veprim nuk kthehet.":
    "All orders will be removed from this phone. This cannot be undone.",
  "Fshi historikun": "Clear history",
  "Nuk ke porosi": "No orders yet",
  "Pasi të porosisësh, këtu mund ta ndjekësh porosinë hap pas hapi.":
    "Once you order, you can track it here step by step.",
  "Shiko restorantet": "Browse restaurants",
  "Porosi UniBite": "UniBite order",
  "Porosit përsëri": "Order again",
  Konfirmuar: "Confirmed",
  "Në përgatitje": "Preparing",
  "Në rrugë": "On the way",
  "Dorëzuar": "Delivered",
  "Menjëherë": "Now",
  "pas {n} min": "after {n} min",
  // #endregion

  // #region shperblimet
  "Shpërblimet UniBite": "UniBite Rewards",
  "Çdo {n} porosi = kupon −10% që aplikohet automatikisht":
    "Every {n} orders = a −10% coupon applied automatically",
  "{porosite} porosi gjithsej · edhe {mbetura} për kuponin e radhës":
    "{porosite} orders total · {mbetura} more until your next coupon",
  "Kuponët e mi": "My coupons",
  "Nuk ke kupon aktiv": "No active coupons",
  "Porosit edhe {n} herë dhe fiton një kupon −10% për porosinë tjetër.":
    "Order {n} more times to earn a −10% coupon for your next order.",
  "Porosit tani": "Order now",
  "Kodi: {kodi}": "Code: {kodi}",
  AKTIV: "ACTIVE",
  "Aplikohet automatikisht kur të porosisësh.": "Applied automatically when you order.",
  "Përdore tani": "Use now",
  "Si funksionon?": "How it works",
  "Porosit ushqim nga UniBite.": "Order food from UniBite.",
  "Çdo {n} porosi fiton një kupon −10%.": "Every {n} orders earns a −10% coupon.",
  "Kuponi aplikohet vetë në porosinë tjetër.": "The coupon applies itself to your next order.",
  "Kuponë të përdorur": "Used coupons",
  Përdorur: "Used",
  // #endregion

  // #region shporta
  "Po shfletoni si vizitor. Për të porositur, hyni ose krijoni llogari.":
    "You are browsing as a visitor. To order, sign in or create an account.",
  "Totali:": "Total:",
  "Për të porositur duhet të hyni ose të krijoni llogari. Shporta juaj do të ruhet.":
    "To order, sign in or create an account. Your cart will be kept.",
  // #endregion

  // #region profili
  "Dil nga llogaria": "Sign out",
  "A jeni i sigurt që dëshironi të dilni?": "Are you sure you want to sign out?",
  "Dalja nuk u krye": "Sign out failed",
  "Profili nuk mund të lexohej. Kontrollo lidhjen ose kontakto administratorin.":
    "Profile could not be loaded. Check your connection or contact an administrator.",
  "Paneli i Pronarit": "Owner Dashboard",
  "Paneli i Administratorit": "Admin Dashboard",
  "Mirë se erdhe": "Welcome",
  "Restoranti im": "My restaurant",
  "Këtu do të menaxhosh restorantin, menunë dhe porositë. (Strukturë bazë)":
    "Here you will manage the restaurant, menu, and orders. (Basic structure)",
  "Menaxhimi i platformës": "Platform management",
  "Këtu do të menaxhosh përdoruesit, restorantet dhe porositë. (Strukturë bazë)":
    "Here you will manage users, restaurants, and orders. (Basic structure)",
  "Fshi restorantin": "Delete restaurant",
  'A jeni i sigurt që dëshironi të fshini "{emri}"? Ky veprim nuk kthehet.':
    'Are you sure you want to delete "{emri}"? This cannot be undone.',
  "Nuk u fshi": "Could not delete",
  "\n\nPër të lejuar fshirjen, ekzekuto skedarin supabase/j6-fshirja.sql në Supabase → SQL Editor.":
    "\n\nTo allow deletion, run supabase/j6-fshirja.sql in Supabase → SQL Editor.",
  "Nuk jeni i kyçur": "You are not signed in",
  "Hyni ose krijoni llogari për të parë profilin dhe restorantet tuaja.":
    "Sign in or create an account to see your profile and restaurants.",
  "Anëtar i UniBite": "UniBite member",
  "Po shfletoni si vizitor": "Browsing as visitor",
  "në shportë": "in cart",
  porosi: "orders",
  restorante: "restaurants",
  "kuponë aktivë": "active coupons",
  qyteti: "city",
  "qyteti i llogarisë": "account city",
  "Lokacioni i llogarisë": "Account location",
  "Nuk jemi të lidhur": "We're not connected",
  "Kontrollo lidhjen e telefonit dhe provo përsëri.":
    "Check your phone's connection and try again.",
  "Po zgjat më shumë se zakonisht": "This is taking longer than usual",
  "Prit pak dhe provo përsëri.": "Wait a moment and try again.",
  "Nuk mund ta kryejmë tani": "We can't do that right now",
  "Provo më vonë ose kthehu në fillim.": "Try again later or go back to the start.",
  "Diçka nuk shkoi si duhet": "Something went wrong",
  "Provo përsëri pas pak.": "Try again in a moment.",
  "Konfirmo porosinë": "Confirm order",
  "Po, dërgoje": "Yes, send it",
  "Porosia nuk u ruajt": "Order was not saved",
  "Kontrollo lidhjen dhe provo përsëri.": "Check your connection and try again.",
  "Porosia mund të jetë krijuar pa artikujt. Kontrollo Porositë e mia para se të provosh përsëri.":
    "The order may have been created without its items. Check My orders before trying again.",
  "Restoranti nuk gjendet në bazën e të dhënave. Zgjidh një restorant tjetër ose kontakto administratorin.":
    "This restaurant is missing from the database. Choose another restaurant or contact the administrator.",
  "Hyr përsëri në llogari. Nëse problemi vazhdon, kontrollo lejet e porosive në Supabase.":
    "Sign in again. If the problem continues, check the order permissions in Supabase.",
  "Konfigurimi i tabelave të porosive mungon ose është i paplotë. Kontrollo supabase/j7-porosite.sql.":
    "The order tables are missing or incomplete. Check supabase/j7-porosite.sql.",
  Rifresko: "Refresh",
  "Po ngarkohen porositë...": "Loading orders...",
  "Statusi i porosisë": "Order status",
  "Porositë e restorantit": "Restaurant orders",
  "Ndrysho statusin": "Change status",
  Klienti: "Customer",
  "Asnjë porosi ende": "No orders yet",
  "Kur klientët të porosisin, porositë do të shfaqen këtu.": "When customers place orders, they will appear here.",
  "Porosia u ruajt dhe po pritet nga restoranti.": "Your order was saved and is waiting for the restaurant.",
  "Statusi u ndryshua.": "Status updated.",
  "Përdoruesit": "Users",
  "Shiko llogaritë dhe rolet e përdoruesve.": "View user accounts and roles.",
  "Shiko restorantet e regjistruara në platformë.": "View restaurants registered on the platform.",
  "Shiko porositë e bëra në platformë.": "View orders placed on the platform.",
  "Zgjidh një seksion më poshtë për të parë të dhënat e platformës.": "Choose a section below to view platform data.",
  "Shënim: për menaxhim të plotë (ndryshim rolesh/fshirje), përdor Supabase Dashboard.": "Note: for full management (role changes/deletions), use the Supabase Dashboard.",
  "Lista e llogarive të regjistruara.": "List of registered accounts.",
  "Nuk u morën të dhënat": "Could not load data",
  "Kontrollo që je kyçur si admin dhe që politikat e Supabase janë ekzekutuar.": "Make sure you are signed in as admin and Supabase policies are applied.",
  "Nuk ka përdorues për të shfaqur.": "No users to show.",
  "Universiteti": "University",
  "Pronar restoranti": "Restaurant owner",
  "Restorantet e regjistruara në platformë.": "Restaurants registered on the platform.",
  "Kontrollo lidhjen dhe politikat e Supabase.": "Check your connection and Supabase policies.",
  "Nuk ka restorante për të shfaqur.": "No restaurants to show.",
  "Jo aktiv": "Inactive",
  "Aktiv": "Active",
  "Pronari": "Owner",
  "Përdorues": "User",
  "Katalog": "Catalog",
  "Porositë e fundit në platformë.": "Latest orders on the platform.",
  "Për të parë të gjitha porositë si admin, shto politikën admin në Supabase (shiko supabase/admin-rls.sql).": "To see all orders as admin, add the admin policy in Supabase (see supabase/admin-rls.sql).",
  "Nuk ka porosi për të shfaqur.": "No orders to show.",
  "Qyteti: {qyteti}": "City: {qyteti}",
  "UniBite është dedikuar studentëve në Mitrovicë.": "UniBite is dedicated to students in Mitrovica.",
  "Rreth aplikacionit": "About the app",
  "Zhvilluar nga Dhurata Canhasi dhe Elma Arifi.": "Developed by Dhurata Canhasi and Elma Arifi.",
  "Politika e privatësisë": "Privacy policy",
  "Programi i besnikërisë": "Loyalty program",
  "Çdo 10 porosi = 1 kupon −10%": "Every 10 orders = 1 coupon −10%",
  "Versioni": "Version",
  "Zhvilluar nga": "Developed by",
  "Kontakti": "Contact",
  "porosi të përfunduara": "completed orders",
  "Veprime të shpejta": "Quick actions",
  "Shiko porositë dhe statusin e tyre": "View your orders and their status",
  "Përdor kuponët e tu": "Use your coupons",
  "{n} artikuj gati për porosi": "{n} items ready to order",
  "{n} kuponë aktivë −10%": "{n} active −10% coupons",
  "Restorantet e mia": "My restaurants",
  "Nuk keni restorante": "No restaurants yet",
  "Shtoni restorantin tuaj të parë dhe do të shfaqet këtu.":
    "Add your first restaurant and it will appear here.",
  "Shto restorant": "Add restaurant",
  "Pa kategori": "No category",
  "UniBite · versioni 1.0.0": "UniBite · version 1.0.0",
  Gjuha: "Language",
  // #endregion

  // #region hyrja
  "Shkruani email-in dhe fjalëkalimin.": "Enter your email and password.",
  "Zgjidh universitetin.": "Select a university.",
  "Për Universitetin \"Isa Boletini\" përdor email @umib.net.":
    "For University \"Isa Boletini\" use an @umib.net email.",
  "Për IBCM përdor email @ibcmitrovica.eu.": "For IBCM use an @ibcmitrovica.eu email.",
  "Llogaria u krijua. Hapni email-in, konfirmojeni, pastaj hyni.":
    "Account created. Open your email, confirm it, then sign in.",
  "Ushqimi i kampusit, një porosi larg.": "Campus food, one order away.",
  "Mirë se vini": "Welcome",
  "Hyni ose krijoni llogarinë tuaj.": "Sign in or create your account.",
  "Email-i": "Email",
  "Fjalëkalimi": "Password",
  "Krijo llogari": "Create account",
  "Regjistrohu me email-in e universitetit.": "Sign up with your university email.",
  "Ke llogari?": "Already have an account?",
  "Nuk ke llogari?": "Don't have an account?",
  "Hyni me email-in dhe fjalëkalimin.": "Sign in with your email and password.",
  "Universiteti *": "University *",
  "Universiteti \"Isa Boletini\" – Mitrovicë": "University \"Isa Boletini\" – Mitrovica",
  "IBCM – Mitrovicë": "IBCM – Mitrovica",
  ose: "or",
  "Vazhdo si vizitor": "Continue as visitor",
  "Shfletoni restorantet pa llogari. Për të porositur, do t'ju kërkohet të hyni.":
    "Browse restaurants without an account. To order, you will be asked to sign in.",
  // #endregion

  // #region restoranti
  "Po ngarkohen produktet...": "Loading items...",
  "Nuk ka produkte në menunë": "No items on the menu",
  Restoranti: "Restaurant",
  "Të tjera": "Other",
  "Vizitor · Mund të shtoni në shportë, por për të porositur duhet llogari.":
    "Visitor · You can add to cart, but ordering requires an account.",
  Shtuar: "Added",
  "Produkti u shtua në shportë": "Item added to cart",
  // #endregion

  // #region shto restorant
  "Emri i restorantit është i detyrueshëm": "Restaurant name is required",
  "Restoranti u shtua me sukses!": "Restaurant added successfully!",
  "Emri i restorantit *": "Restaurant name *",
  "p.sh. Pizza House": "e.g. Pizza House",
  Kategoria: "Category",
  "p.sh. Pizza, Fast Food": "e.g. Pizza, Fast Food",
  Adresa: "Address",
  "p.sh. Rruga Adem Jashari": "e.g. Adem Jashari Street",
  Qyteti: "City",
  "Qyteti merret nga zgjedhja në krye të aplikacionit.":
    "The city comes from the selection at the top of the app.",
  "Koha e dorëzimit": "Delivery time",
  "p.sh. 20-30 min": "e.g. 20-30 min",
  "Po ruhet...": "Saving...",
  Ruaj: "Save",
  // #endregion

  // #region ofertat
  "Ofertat e javës": "Weekly deals",
  "Combo dhe zbritje sipas ditës e orarit": "Combos and discounts by day and time",
  "● Aktive tani": "● Active now",
  "Mëngjes Combo": "Breakfast Combo",
  "Kafe + croissant ose omletë me çmim të zbritur.":
    "Coffee + croissant or omelette at a reduced price.",
  "Pasta, rizoto ose sallatë me çmim studenti.": "Pasta, risotto or salad at a student price.",
  "Bli një picë të madhe dhe merr të dytën falas.":
    "Buy a large pizza and get the second one free.",
  "Zbritje në të gjitha rolls dhe setet e mbrëmjes.":
    "Discount on all rolls and evening sets.",
  "Fundjavë Familjare": "Family Weekend",
  "Grill dhe pjata familjare me zbritje fundjave.":
    "Grill and family platters with weekend discounts.",
  "Dy kafe speciale për çmimin e njërës.": "Two specialty coffees for the price of one.",
  "2 për 1": "2 for 1",
  // #endregion

  // #region validime, rikuperim, rruge dhe karte
  "Të paktën 8 karaktere": "At least 8 characters",
  "Të paktën një shkronjë e madhe": "At least one uppercase letter",
  "Të paktën një numër": "At least one number",
  "Të paktën një karakter special (!@#$%…)": "At least one special character (!@#$%…)",
  "Fjalëkalimi nuk plotëson kërkesën: {rregulli}.": "Password does not meet the requirement: {rregulli}.",
  "Fjalëkalimi duhet të përmbajë:": "Password must contain:",
  "Shfaq fjalëkalimin": "Show password",
  "Fshih fjalëkalimin": "Hide password",
  "Harrove fjalëkalimin?": "Forgot password?",
  "Rikupero fjalëkalimin": "Reset password",
  "Shkruani email-in e llogarisë dhe do t'ju dërgojmë një lidhje për ta ndryshuar.":
    "Enter your account email and we will send you a link to change it.",
  "Shkruani një email të vlefshëm.": "Enter a valid email address.",
  "Kemi dërguar një email për rikuperim. Hapni lidhjen nga email-i për të vendosur fjalëkalimin e ri.":
    "We sent a password reset email. Open the link in the email to set a new password.",
  "Dërgo lidhjen": "Send reset link",
  "Kthehu te hyrja": "Back to sign in",
  "Fjalëkalim i ri": "New password",
  "Hapni lidhjen e dërguar në email për të vendosur fjalëkalimin e ri.":
    "Open the link sent to your email to set a new password.",
  "Fjalëkalimi i ri": "New password",
  "Përsërit fjalëkalimin": "Repeat password",
  "Fjalëkalimet nuk përputhen.": "Passwords do not match.",
  "Fjalëkalimi u ndryshua. Hyni me fjalëkalimin e ri.":
    "Password changed. Sign in with your new password.",
  "Ruaj fjalëkalimin": "Save password",
  "Lokacioni nuk u gjet": "Location not found",
  "Restoranti është joaktiv": "Restaurant is inactive",
  "Nuk mund të porosisni deri më {periudha}. Zgjidhni një restorant tjetër.":
    "You cannot order until {periudha}. Please choose another restaurant.",
  "Fitove një kupon {zbritje}% për porosinë e radhës.\\nKodi: {kodi}\\n\\nDo të aplikohet automatikisht në checkout.":
    "You earned a {zbritje}% coupon for your next order.\\nCode: {kodi}\\n\\nIt will be applied automatically at checkout.",
  "Mungon rruga": "Street missing",
  "Zgjidhni një rrugë ekzistuese të Mitrovicës nga lista ose përdorni GPS.":
    "Choose an existing street in Mitrovica from the list or use GPS.",
  "Numri i telefonit nuk është i saktë": "Invalid phone number",
  "Përdorni formatin +383 XX XXX XXX (p.sh. +383 44 123 456).":
    "Use the format +383 XX XXX XXX (e.g. +383 44 123 456).",
  "Të dhënat e kartës nuk janë të vlefshme": "Invalid card details",
  "Shkruani emrin e plotë të mbajtësit të kartës.": "Enter the cardholder's full name.",
  "Numri i kartës nuk është i vlefshëm (16 shifra, kontrolli Luhn).":
    "Card number is invalid (16 digits, Luhn check).",
  "Shkruani datën e skadimit në formatin MM/YY.": "Enter the expiry date as MM/YY.",
  "Data e skadimit të kartës ka kaluar ose nuk është e saktë.":
    "Card expiry date has passed or is invalid.",
  "Kodi CVV duhet të ketë 3 ose 4 shifra.": "CVV must be 3 or 4 digits.",
  "Shënime: {shenime}\\n": "Notes: {shenime}\\n",
  "Kupon: {kodi} (−{zbritje}%)\\nZbritja: −€{zbritjaEuro}\\n":
    "Coupon: {kodi} (−{zbritje}%)\\nDiscount: −€{zbritjaEuro}\\n",
  "Qyteti: {qyteti}\\nAdresa: {adresa}\\nTelefoni: {telefoni}\\nPagesa: {pagesa}\\n{shenime}{kupon}\\n{rreshtat}\\n\\nTotali: €{totali}":
    "City: {qyteti}\\nAddress: {adresa}\\nPhone: {telefoni}\\nPayment: {pagesa}\\n{shenime}{kupon}\\n{rreshtat}\\n\\nTotal: €{totali}",
  "Rruga e dorëzimit *": "Delivery street *",
  "Zgjidh rrugë ekzistuese…": "Select an existing street…",
  "📍 GPS": "📍 GPS",
  "Kërko rrugën në Mitrovicë…": "Search a street in Mitrovica…",
  "Nuk u gjet rrugë. Zgjidh një nga lista ose përdor GPS.":
    "No street found. Pick one from the list or use GPS.",
  "✓ Rruga u gjet me GPS: {rruga}": "✓ Street found via GPS: {rruga}",
  "Numri i shtëpisë / kati / apartamenti (opsionale)":
    "House number / floor / apartment (optional)",
  "p.sh. nr. 12, kati 2, ap. 4": "e.g. no. 12, floor 2, apt. 4",
  "Vetëm formati +383 XX XXX XXX (043–049 celular, 028 Mitrovicë).":
    "Only format +383 XX XXX XXX (043–049 mobile, 028 Mitrovica).",
  "Të dhënat e kartës bankare": "Bank card details",
  "Emri i mbajtësit në kartë": "Cardholder name",
  "Të dhënat validohen si në porositë reale, por nuk ruhen dhe nuk bëhet debitim pa lidhje me PSP.":
    "Details are validated like in real orders, but are not stored and no charge is made without a PSP.",
  "Objekti i UMIB-it *": "UMIB building *",
  "Për studentët e UMIB-it tregojmë objektin/ndërtesën, jo numrin e shtëpisë.":
    "UMIB students specify the building, not a house number.",
  "Objekti 1": "Building 1",
  "Objekti 2": "Building 2",
  "Objekti 3": "Building 3",
  "Objekti 4": "Building 4",
  "Objekti 5": "Building 5",
  Tjetër: "Other",
  "Shkruaj objektin/ndërtesën": "Enter the building",
  "Mungon objekti": "Building missing",
  "Zgjidhni objektin e UMIB-it ku duhet të dorëzohet porosia (p.sh. Objekti 1, Objekti 2).":
    "Choose the UMIB building where the order should be delivered (e.g. Building 1, Building 2).",
  "Detajet e dorëzimit (IBCM)": "Delivery details (IBCM)",
  "Do ta tregojë më vonë": "Will specify later",
  "Adresën e saktë do ta tregosh kur të të kontaktojë dorëzuesi.":
    "You will give the exact location when the courier contacts you.",
  "Ndrysho foton e restorantit": "Change restaurant photo",
  "Fotografia e restorantit u ndryshua.": "Restaurant photo updated.",
  "Nuk u ndryshua fotografia": "Photo not updated",
  "Nuk u ngarkua fotografia": "Photo upload failed",
  "Fotografia e artikullit (opsionale)": "Item photo (optional)",
  "Zgjidh foto nga telefoni": "Choose photo from phone",
  "Ndrysho foton e artikullit": "Change item photo",
  // #endregion
};

type Vlera = Record<string, string | number>;

function zevendeso(teksti: string, vlera?: Vlera): string {
  if (!vlera) return teksti;
  return teksti.replace(/\{(\w+)\}/g, (_, celesi: string) => String(vlera[celesi] ?? `{${celesi}}`));
}

type GjuhaContextType = {
  gjuha: Gjuha;
  eshteAnglisht: boolean;
  ndryshoGjuhen: (gjuha: Gjuha) => void;
  ndrysho: () => void;
  t: (shqip: string, vlera?: Vlera) => string;
};

const GjuhaContext = createContext<GjuhaContextType | undefined>(undefined);

export function GjuhaProvider({ children }: { children: ReactNode }) {
  const [gjuha, setGjuha] = useState<Gjuha>("sq");

  useEffect(() => {
    try {
      const ruajtur = localStorage.getItem(CELESI);
      if (ruajtur === "en" || ruajtur === "sq") setGjuha(ruajtur);
    } catch {
      // Ruajtja lokale mund të dështojë në web; mbetet shqip.
    }
  }, []);

  function ndryshoGjuhen(g: Gjuha) {
    setGjuha(g);
    try {
      localStorage.setItem(CELESI, g);
    } catch {
      // ignore
    }
  }

  function ndrysho() {
    ndryshoGjuhen(gjuha === "sq" ? "en" : "sq");
  }

  function t(shqip: string, vlera?: Vlera): string {
    return zevendeso(gjuha === "en" ? (ANGLISHT[shqip] ?? shqip) : shqip, vlera);
  }

  return (
    <GjuhaContext.Provider value={{ gjuha, eshteAnglisht: gjuha === "en", ndryshoGjuhen, ndrysho, t }}>
      {children}
    </GjuhaContext.Provider>
  );
}

export function useGjuha() {
  const context = useContext(GjuhaContext);
  if (!context) {
    throw new Error("useGjuha must be used within GjuhaProvider");
  }
  return context;
}
