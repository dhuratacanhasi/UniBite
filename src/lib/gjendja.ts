// Gjendjet e aplikacionit me mesazhe njerëzore — pa terma teknikë.
// Tekstet shqip shërbejnë njëkohësisht si çelësa përkthimi në
// src/i18n/GjuhaContext.tsx, ndaj thirren me t(...) në ekrane.

/** Sa presim për një përgjigje para se t'i shfaqim përdoruesit mesazhin. */
export const AFATI_I_PRITJES_MS = 10_000;

export type LlojiGjendjes = "pa_rrjet" | "vonese" | "refuzim" | "gabim" | "bosh";

export type Gjendja = {
  lloji: LlojiGjendjes;
  figura: string;
  titulli: string;
  mesazhi: string;
  veprimi: string;
};

/** Pajisja nuk arrin të lidhet fare. */
export function gjendjaPaRrjet(): Gjendja {
  return {
    lloji: "pa_rrjet",
    figura: "📡",
    titulli: "Nuk jemi të lidhur",
    mesazhi: "Kontrollo lidhjen e telefonit dhe provo përsëri.",
    veprimi: "Provo përsëri",
  };
}

/** Përgjigjja po vonohet më shumë se 10 sekonda. */
export function gjendjaVonese(): Gjendja {
  return {
    lloji: "vonese",
    figura: "⏳",
    titulli: "Po zgjat më shumë se zakonisht",
    mesazhi: "Prit pak dhe provo përsëri.",
    veprimi: "Provo përsëri",
  };
}

/** Veprimi nuk lejohet për këtë llogari. */
export function gjendjaRefuzim(): Gjendja {
  return {
    lloji: "refuzim",
    figura: "🔒",
    titulli: "Nuk mund ta kryejmë tani",
    mesazhi: "Provo më vonë ose kthehu në fillim.",
    veprimi: "Provo përsëri",
  };
}

/** Gabim i papritur, pa detaje teknike. */
export function gjendjaGabim(): Gjendja {
  return {
    lloji: "gabim",
    figura: "⚠️",
    titulli: "Diçka nuk shkoi si duhet",
    mesazhi: "Provo përsëri pas pak.",
    veprimi: "Provo përsëri",
  };
}

/** Lista e restoranteve është bosh për qytetin e zgjedhur. */
export function gjendjaBosh(): Gjendja {
  return {
    lloji: "bosh",
    figura: "🍽️",
    titulli: "Nuk ka restorante në {qyteti}",
    mesazhi: "Provo një qytet tjetër ose shiko të gjitha restorantet.",
    veprimi: "Ndrysho qytetin",
  };
}

/** Llogaria është e re dhe s'ka ende restorant të vetin. */
export function gjendjaBoshRestorantet(): Gjendja {
  return {
    lloji: "bosh",
    figura: "🏪",
    titulli: "Nuk keni restorante",
    mesazhi: "Shtoni restorantin tuaj të parë dhe do të shfaqet këtu.",
    veprimi: "Shto restorant",
  };
}

/**
 * Kthen mesazhin njerëzor që i përshtatet gabimit të marrë.
 * Përdoret për të mos e shfaqur tekstin teknik të serverit.
 */
export function gjendjaNgaGabimi(gabimi?: string | null): Gjendja {
  const teksti = (gabimi ?? "").toLowerCase();

  if (/(network|failed to fetch|fetch failed|offline|internet|econn|enotfound|dns)/.test(teksti)) {
    return gjendjaPaRrjet();
  }

  if (/(timeout|timed out|abort|econnaborted)/.test(teksti)) {
    return gjendjaVonese();
  }

  if (/(401|403|permission|policy|not authorized|unauthorized|jwt|denied|refus)/.test(teksti)) {
    return gjendjaRefuzim();
  }

  return gjendjaGabim();
}
