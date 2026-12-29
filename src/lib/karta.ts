// Validimi i të dhënave të kartës bankare si në aplikacionet e porositjes.
// Të dhënat e plota NUK ruhen në bazë dhe NUK dërgohen në server: vetëm etiketa me 4 shifrat e fundit.

export type TeDhenatKartes = {
  emri: string;
  numri: string;
  skadimi: string;
  cvv: string;
};

function luhn(shifra: string): boolean {
  let shuma = 0;
  let dyfisho = false;
  for (let i = shifra.length - 1; i >= 0; i--) {
    let v = Number(shifra[i]);
    if (dyfisho) {
      v *= 2;
      if (v > 9) v -= 9;
    }
    shuma += v;
    dyfisho = !dyfisho;
  }
  return shuma % 10 === 0;
}

export function formatoNumrinKartes(teksti: string): string {
  const shifra = teksti.replace(/\D/g, "").slice(0, 16);
  return shifra.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function formatoSkadimin(teksti: string): string {
  const shifra = teksti.replace(/\D/g, "").slice(0, 4);
  if (shifra.length <= 2) return shifra;
  return `${shifra.slice(0, 2)}/${shifra.slice(2)}`;
}

/** Kthen null nëse kartës i kalon kontrollin, ndryshe mesazhin e gabimit në shqip. */
export function validoKarten(k: TeDhenatKartes): string | null {
  const emri = k.emri.trim();
  if (emri.length < 3 || /[0-9]/.test(emri) || !/[A-Za-zÀ-ÿ]/.test(emri)) {
    return "Shkruani emrin e plotë të mbajtësit të kartës.";
  }

  const shifra = k.numri.replace(/\D/g, "");
  if (shifra.length !== 16 || !luhn(shifra)) {
    return "Numri i kartës nuk është i vlefshëm (16 shifra, kontrolli Luhn).";
  }

  const pjeset = k.skadimi.split("/");
  if (pjeset.length !== 2 || !/^\d{2}$/.test(pjeset[0]) || !/^\d{2}$/.test(pjeset[1])) {
    return "Shkruani datën e skadimit në formatin MM/YY.";
  }
  const muaji = Number(pjeset[0]);
  const viti = 2000 + Number(pjeset[1]);
  const tani = new Date();
  const fundiMuajit = new Date(viti, muaji, 0, 23, 59, 59);
  if (muaji < 1 || muaji > 12 || fundiMuajit < tani) {
    return "Data e skadimit të kartës ka kaluar ose nuk është e saktë.";
  }

  if (!/^\d{3,4}$/.test(k.cvv.trim())) {
    return "Kodi CVV duhet të ketë 3 ose 4 shifra.";
  }

  return null;
}

/** Etiketa që ruhet në porosi: asnjëherë numri i plotë, data apo CVV. */
export function etiketaPagesesKartes(k: TeDhenatKartes): string {
  const shifra = k.numri.replace(/\D/g, "");
  return `Kartë •••• ${shifra.slice(-4)}`;
}
