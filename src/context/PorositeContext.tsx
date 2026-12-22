import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import type { LlojiIkone } from "@/components/Ikona";

import { useSesioni } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";

// Porositë ruhen në Supabase (tabelat orders / order_items).
// Statusi ndryshohet nga pronari i restorantit, jo me kohëmatës.
export type StatusiPorosise = "konfirmuar" | "pergatitje" | "rruges" | "derguar";

export type ArtikullPorosie = {
  emri: string;
  sasia: number;
  cmimi: number;
};

export type Porosi = {
  id: string;
  kodi: string;
  restorantId: string;
  restoranti: string;
  statusi: StatusiPorosise;
  artikuj: ArtikullPorosie[];
  totali: number;
  zbritja: number;
  totaliFundit: number;
  qyteti: string;
  adresa: string;
  telefoni: string;
  pagesa: string;
  shenime: string;
  krijuar: string;
};

export class OrderSaveError extends Error {
  constructor(public code: string, public stage: "order" | "items", message: string) {
    super(message);
  }
}

export const HAPAT: {
  id: StatusiPorosise;
  etiketa: string;
  ikona: LlojiIkone;
  minuta: number;
}[] = [
  { id: "konfirmuar", etiketa: "Konfirmuar", ikona: "konfirmuar", minuta: 0 },
  { id: "pergatitje", etiketa: "Në përgatitje", ikona: "gatimi", minuta: 1 },
  { id: "rruges", etiketa: "Në rrugë", ikona: "dorezimi", minuta: 3 },
  { id: "derguar", etiketa: "Dorëzuar", ikona: "ushqimi", minuta: 6 },
];

export function indeksiStatusit(statusi: StatusiPorosise): number {
  const indeksi = HAPAT.findIndex((h) => h.id === statusi);
  return indeksi < 0 ? 0 : indeksi;
}

type OrderRow = {
  id: string;
  kodi: string;
  restaurant_id: string | null;
  restaurant_name: string | null;
  status: StatusiPorosise | null;
  total: number | null;
  zbritja: number | null;
  totali_fundit: number | null;
  qyteti: string | null;
  adresa: string | null;
  telefoni: string | null;
  pagesa: string | null;
  shenime: string | null;
  created_at: string | null;
};

type OrderItemRow = {
  order_id: string;
  emri: string | null;
  sasia: number | null;
  cmimi: number | null;
};

function hartaPorosise(rreshti: OrderRow, artikujt: ArtikullPorosie[]): Porosi {
  return {
    id: rreshti.id,
    kodi: rreshti.kodi,
    restorantId: rreshti.restaurant_id ?? "",
    restoranti: rreshti.restaurant_name ?? "",
    statusi: (rreshti.status as StatusiPorosise) ?? "konfirmuar",
    artikuj: artikujt,
    totali: Number(rreshti.total ?? 0),
    zbritja: Number(rreshti.zbritja ?? 0),
    totaliFundit: Number(rreshti.totali_fundit ?? 0),
    qyteti: rreshti.qyteti ?? "",
    adresa: rreshti.adresa ?? "",
    telefoni: rreshti.telefoni ?? "",
    pagesa: rreshti.pagesa ?? "",
    shenime: rreshti.shenime ?? "",
    krijuar: rreshti.created_at ?? new Date().toISOString(),
  };
}

type PorositeContextType = {
  porosite: Porosi[];
  porosiaAktive: Porosi | null;
  dukeLexuar: boolean;
  rifresko: () => Promise<void>;
  shtoPorosi: (porosi: Omit<Porosi, "id" | "kodi" | "krijuar" | "statusi">) => Promise<Porosi | null>;
  ndryshoStatusin: (porosiId: string, statusi: StatusiPorosise) => Promise<string | null>;
  lexoPorositeRestorantit: (restaurantId: string) => Promise<Porosi[]>;
};

const PorositeContext = createContext<PorositeContextType | undefined>(undefined);

export function PorositeProvider({ children }: { children: ReactNode }) {
  const { perdoruesi } = useSesioni();
  const perdoruesId = perdoruesi?.id ?? null;
  const [porosite, setPorosite] = useState<Porosi[]>([]);
  const [dukeLexuar, setDukeLexuar] = useState(false);

  const rifresko = useCallback(async () => {
    if (!perdoruesId) {
      setPorosite([]);
      return;
    }

    setDukeLexuar(true);
    try {
      const { data: rreshtat, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", perdoruesId)
        .order("created_at", { ascending: false });

      if (error || !rreshtat) {
        setPorosite([]);
        return;
      }

      const idte = rreshtat.map((r) => r.id);
      let artikujtSipasPorosise = new Map<string, ArtikullPorosie[]>();
      if (idte.length > 0) {
        const { data: artikujt } = await supabase
          .from("order_items")
          .select("order_id, emri, sasia, cmimi")
          .in("order_id", idte);

        for (const r of (artikujt ?? []) as OrderItemRow[]) {
          const lista = artikujtSipasPorosise.get(r.order_id) ?? [];
          lista.push({
            emri: r.emri ?? "",
            sasia: Number(r.sasia ?? 1),
            cmimi: Number(r.cmimi ?? 0),
          });
          artikujtSipasPorosise.set(r.order_id, lista);
        }
      }

      setPorosite(
        (rreshtat as OrderRow[]).map((r) => hartaPorosise(r, artikujtSipasPorosise.get(r.id) ?? []))
      );
    } finally {
      setDukeLexuar(false);
    }
  }, [perdoruesId]);

  useEffect(() => {
    void rifresko();
  }, [rifresko]);

  async function shtoPorosi(
    porosi: Omit<Porosi, "id" | "kodi" | "krijuar" | "statusi">
  ): Promise<Porosi | null> {
    if (!perdoruesId) return null;

    const kodi = `UB-${Math.floor(1000 + Math.random() * 9000)}`;

    const { data: rreshti, error } = await supabase
      .from("orders")
      .insert({
        kodi,
        user_id: perdoruesId,
        restaurant_id: porosi.restorantId || null,
        restaurant_name: porosi.restoranti,
        status: "konfirmuar",
        total: porosi.totali,
        zbritja: porosi.zbritja,
        totali_fundit: porosi.totaliFundit,
        qyteti: porosi.qyteti,
        adresa: porosi.adresa,
        telefoni: porosi.telefoni,
        pagesa: porosi.pagesa,
        shenime: porosi.shenime,
      })
      .select("*")
      .single();

    if (error || !rreshti) {
      throw new OrderSaveError(error?.code ?? "", "order", error?.message ?? "Porosia nuk u ruajt.");
    }

    if (porosi.artikuj.length > 0) {
      const { error: gabimArtikujsh } = await supabase.from("order_items").insert(
        porosi.artikuj.map((a) => ({
          order_id: rreshti.id,
          emri: a.emri,
          sasia: a.sasia,
          cmimi: a.cmimi,
        }))
      );
      if (gabimArtikujsh) {
        throw new OrderSaveError(gabimArtikujsh.code, "items", gabimArtikujsh.message);
      }
    }

    const eRe = hartaPorosise(rreshti as OrderRow, porosi.artikuj);
    setPorosite((lista) => [eRe, ...lista]);
    return eRe;
  }

  async function ndryshoStatusin(porosiId: string, statusi: StatusiPorosise): Promise<string | null> {
    const { error } = await supabase.from("orders").update({ status: statusi }).eq("id", porosiId);
    if (error) return error.message;

    setPorosite((lista) => lista.map((p) => (p.id === porosiId ? { ...p, statusi } : p)));
    return null;
  }

  async function lexoPorositeRestorantit(restaurantId: string): Promise<Porosi[]> {
    const { data: rreshtat, error } = await supabase
      .from("orders")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false });

    if (error || !rreshtat) return [];

    const idte = rreshtat.map((r) => r.id);
    let artikujtSipasPorosise = new Map<string, ArtikullPorosie[]>();
    if (idte.length > 0) {
      const { data: artikujt } = await supabase
        .from("order_items")
        .select("order_id, emri, sasia, cmimi")
        .in("order_id", idte);
      for (const r of (artikujt ?? []) as OrderItemRow[]) {
        const lista = artikujtSipasPorosise.get(r.order_id) ?? [];
        lista.push({ emri: r.emri ?? "", sasia: Number(r.sasia ?? 1), cmimi: Number(r.cmimi ?? 0) });
        artikujtSipasPorosise.set(r.order_id, lista);
      }
    }

    return (rreshtat as OrderRow[]).map((r) => hartaPorosise(r, artikujtSipasPorosise.get(r.id) ?? []));
  }

  const porosiaAktive = porosite.find((p) => p.statusi !== "derguar") ?? null;

  return (
    <PorositeContext.Provider
      value={{ porosite, porosiaAktive, dukeLexuar, rifresko, shtoPorosi, ndryshoStatusin, lexoPorositeRestorantit }}
    >
      {children}
    </PorositeContext.Provider>
  );
}

export function usePorosite() {
  const context = useContext(PorositeContext);
  if (!context) {
    throw new Error("usePorosite must be used within PorositeProvider");
  }
  return context;
}
