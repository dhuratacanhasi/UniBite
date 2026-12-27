// Rregullat e fjalëkalimit: të njëjta në regjistrim, rikuperim dhe në shtresën e autentikimit.
export type RregullFjalekalimi = {
  id: "gjatesi" | "shkronjeMadhe" | "numer" | "karakterSpecial";
  tekst: string;
  test: (fjalekalimi: string) => boolean;
};

function kaShkronjeTeMadhe(teksti: string): boolean {
  for (const shenja of teksti) {
    if (shenja.toUpperCase() === shenja && shenja.toLowerCase() !== shenja) return true;
  }
  return false;
}

export const RREGULLAT_FJALEKALIMIT: RregullFjalekalimi[] = [
  {
    id: "gjatesi",
    tekst: "Të paktën 8 karaktere",
    test: (p) => p.length >= 8,
  },
  {
    id: "shkronjeMadhe",
    tekst: "Të paktën një shkronjë e madhe",
    test: kaShkronjeTeMadhe,
  },
  {
    id: "numer",
    tekst: "Të paktën një numër",
    test: (p) => /\d/.test(p),
  },
  {
    id: "karakterSpecial",
    tekst: "Të paktën një karakter special (!@#$%…)",
    test: (p) => /[^A-Za-z0-9\s]/.test(p),
  },
];

/** Kthen mesazhin e parë të rregullit të plotësuar gabim, ose null nëse fjalëkalimi është i vlefshëm. */
export function validoFjalekalimin(fjalekalimi: string): string | null {
  for (const rregulli of RREGULLAT_FJALEKALIMIT) {
    if (!rregulli.test(fjalekalimi)) return rregulli.tekst;
  }
  return null;
}
