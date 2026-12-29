// Oferta e mëngjesit te Urban: nga 07:00 deri 11:00 të gjitha kafetë dhe çajrat kushtojnë 0.70€.
export const URBAN_ID = "b9fb855f-fc36-49cb-b5a5-f398f21bf339";
export const CMIMI_MENGJESIT = 0.7;
const ORA_FILLIM = 7;
const ORA_FUND = 11;

const PIJE_TE_NGROHTA =
  /pije të ngrohta|hot drinks|kafe|coffee|çaj|caj|tea|macchiato|espresso|nescafe|cappuccino|çokollatë|chocolate|plumb/i;

export function eshteOferteMengjesi(
  restorantId: string,
  emriRestorantit: string | null | undefined,
  emriArtikullit: string | null | undefined,
  kategoria?: string | null,
  tani: Date = new Date()
): boolean {
  const eshteUrban =
    restorantId === URBAN_ID || (emriRestorantit || "").trim().toLowerCase() === "urban";
  if (!eshteUrban) return false;

  const ora = tani.getHours();
  if (ora < ORA_FILLIM || ora >= ORA_FUND) return false;

  return PIJE_TE_NGROHTA.test(`${kategoria ?? ""} ${emriArtikullit}`);
}

/** Çmimi që i shfaqet klientit dhe futet në shportë, me ofertën e mëngjesit të aplikuar. */
export function cmimiEfektiv(
  restorantId: string,
  emriRestorantit: string | null | undefined,
  emriArtikullit: string | null | undefined,
  cmimi: number,
  kategoria?: string | null,
  tani: Date = new Date()
): number {
  return eshteOferteMengjesi(
    restorantId,
    emriRestorantit,
    emriArtikullit,
    kategoria,
    tani
  )
    ? CMIMI_MENGJESIT
    : Number(cmimi);
}
