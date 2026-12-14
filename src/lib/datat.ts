// Data ruhet në Supabase si YYYY-MM-DD; në UI shfaqet DD.MM.YYYY.
export function formatoDatën(vlera?: string | null): string {
  if (!vlera) return "—";
  const pjesët = vlera.slice(0, 10).split("-");
  if (pjesët.length !== 3) return vlera;
  const [viti, muaji, dita] = pjesët;
  return `${dita}.${muaji}.${viti}`;
}

// Pranon DD.MM.YYYY (formati që shkruan pronari) ose YYYY-MM-DD; kthen null nëse është bosh.
export function ngaTeksti(vlera: string): string | null {
  const teksti = vlera.trim();
  if (!teksti) return null;

  const shqip = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(teksti);
  if (shqip) return `${shqip[3]}-${shqip[2]}-${shqip[1]}`;

  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(teksti);
  if (iso) return teksti;

  return null;
}

// Teksti i periudhës që shfaqet te klienti kur restoranti është joaktiv.
export function periudhaJoaktive(nga?: string | null, deri?: string | null): string {
  if (nga && deri) return `${formatoDatën(nga)} – ${formatoDatën(deri)}`;
  if (deri) return formatoDatën(deri);
  if (nga) return `${formatoDatën(nga)} – ...`;
  return "";
}
