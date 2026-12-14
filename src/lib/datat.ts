// Data ruhet në Supabase si YYYY-MM-DD; në UI shfaqet DD.MM.YYYY.
export function formatoDatën(vlera?: string | null): string {
  if (!vlera) return "—";
  const pjesët = vlera.slice(0, 10).split("-");
  if (pjesët.length !== 3) return vlera;
  const [viti, muaji, dita] = pjesët;
  return `${dita}.${muaji}.${viti}`;
}

// Teksti i periudhës që shfaqet te klienti kur restoranti është joaktiv.
export function periudhaJoaktive(nga?: string | null, deri?: string | null): string {
  if (nga && deri) return `${formatoDatën(nga)} – ${formatoDatën(deri)}`;
  if (deri) return formatoDatën(deri);
  if (nga) return `${formatoDatën(nga)} – ...`;
  return "";
}
