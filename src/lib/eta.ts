import type { StatusiPorosise } from "@/context/PorositeContext";
import { DEMO_RESTAURANTS } from "@/data/demo";
import { URBAN_ID } from "@/lib/cmimi";

// Koha pritshme llogaritet nga koha e dorëzimit e restorantit dhe statusi
// që e vendos pronari. Nuk përdoret GPS: statusi është burimi i së vërtetës.
const MINUTA_VARSHIJE = 25;

function lexoMinutat(teksti: string | null | undefined): number {
  if (!teksti) return MINUTA_VARSHIJE;
  const numrat = teksti.match(/\d+/g);
  if (!numrat || numrat.length === 0) return MINUTA_VARSHIJE;
  return Math.max(...numrat.map(Number));
}

/** Koha maksimale e dorëzimit e restorantit, nga katalogu demo. */
export function minutaDorezimit(restorantId: string, emriRestorantit: string): number {
  const emri = (emriRestorantit || "").toLowerCase();
  const restoranti =
    DEMO_RESTAURANTS.find((r) => r.id === restorantId) ??
    DEMO_RESTAURANTS.find((r) => (r.name_sq || r.name || "").toLowerCase() === emri);
  return lexoMinutat(restoranti?.delivery_time);
}

// Sa pjesë e kohës së përgjithshme mbetet pas çdo hapi.
const PJESA_E_MBETUR: Record<StatusiPorosise, number> = {
  konfirmuar: 1,
  pergatitje: 0.72,
  rruges: 0.28,
  derguar: 0,
};

export function minutaMbetura(statusi: StatusiPorosise, minutaTotale: number): number {
  return Math.max(0, Math.round(minutaTotale * PJESA_E_MBETUR[statusi]));
}

/** Çelësi i tekstit për gjendjen aktuale (përkthehet në GjuhaContext). */
export function celesiMesazhit(statusi: StatusiPorosise): string {
  switch (statusi) {
    case "konfirmuar":
      return "Porosia u konfirmua";
    case "pergatitje":
      return "Porosia po përgatitet";
    case "rruges":
      return "Porosia është në rrugë";
    case "derguar":
      return "Porosia u dorëzua";
  }
}

// Statusi efektiv: avancon sipas kohës së kaluar, por kurrë nuk e kthen
// prapa statusin që ka vendosur pronari. "Dorëzuar" vendoset vetëm prej tij.
const STATUSI_NE_RRADHE: StatusiPorosise[] = ["konfirmuar", "pergatitje", "rruges", "derguar"];

export function statusiSipasKohes(
  statusi: StatusiPorosise,
  krijuar: string,
  tani: number,
  restorantId?: string | null
): StatusiPorosise {
  if (statusi === "derguar") return "derguar";
  // Për lokalin real (Urban), statusin e vendos vetëm pronari — nuk avancon automatikisht me kohën.
  if (restorantId === URBAN_ID) return statusi;
  const kaluarMinuta = Math.max(0, Math.floor((tani - new Date(krijuar).getTime()) / 60_000));
  const indeksiAutomatik = kaluarMinuta < 5 ? 0 : kaluarMinuta < 15 ? 1 : 2;
  const indeksiPronarit = STATUSI_NE_RRADHE.indexOf(statusi);
  const indeksiEfektiv = Math.max(indeksiAutomatik, indeksiPronarit < 0 ? 0 : indeksiPronarit);
  return STATUSI_NE_RRADHE[Math.min(indeksiEfektiv, 2)];
}

/** Përqindja e afatit që duhet shfaqur në shiritin e progresit. */
export function progresiAfatit(statusi: StatusiPorosise): number {
  switch (statusi) {
    case "konfirmuar":
      return 18;
    case "pergatitje":
      return 46;
    case "rruges":
      return 78;
    case "derguar":
      return 100;
  }
}
