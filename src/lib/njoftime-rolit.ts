import { useEffect } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

import { HAPAT, usePorosite } from "@/context/PorositeContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { useSesioni } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";
import {
  anuloNjoftimetPorosise,
  kerkoLejenNjoftimeve,
  njoftoNdryshimStatusi,
  njoftoPorosiTeRe,
} from "@/lib/njoftimet";

// Njoftimet varen nga roli i llogarisë së kyçur:
// - restaurant_owner / admin → "Porosi e re" kur klienti krijon porosi te restoranti i tij;
// - student → "Përditësim i porosisë" kur pronari ndryshon statusin e porosisë së tij.
// Kërkon që tabela public.orders të jetë në Realtime publication (supabase/realtime-orders.sql).
export function NjoftimeSipasRolit() {
  const { perdoruesi } = useSesioni();
  const { rifresko } = usePorosite();
  const { t } = useGjuha();
  const perdoruesId = perdoruesi?.id ?? null;
  const roli = perdoruesi?.role ?? null;

  useEffect(() => {
    if (!perdoruesId || !roli) return;

    let aktiv = true;
    const kanalet: RealtimeChannel[] = [];

    void (async () => {
      try {
        const lejuar = await kerkoLejenNjoftimeve();
        if (!aktiv || !lejuar) return;

        if (roli === "restaurant_owner" || roli === "admin") {
          const { data: restorantet, error } = await supabase
            .from("restaurants")
            .select("id, name_sq, name")
            .eq("pronari_id", perdoruesId);
          if (error || !aktiv) return;

          for (const r of restorantet ?? []) {
            if (!r.id) continue;
            const emri = (r.name_sq as string | null) || (r.name as string | null) || "UniBite";
            const kanal = supabase
              .channel(`porosi-te-re-${r.id}`)
              .on(
                "postgres_changes",
                {
                  event: "INSERT",
                  schema: "public",
                  table: "orders",
                  filter: `restaurant_id=eq.${r.id}`,
                },
                (payload) => {
                  const rreshti = payload.new as { kodi?: string };
                  void njoftoPorosiTeRe(rreshti.kodi ?? "", emri).catch(() => {});
                }
              )
              .subscribe();
            kanalet.push(kanal);
          }
        } else if (roli === "student") {
          const kanal = supabase
            .channel(`statusi-porosise-${perdoruesId}`)
            .on(
              "postgres_changes",
              {
                event: "UPDATE",
                schema: "public",
                table: "orders",
                filter: `user_id=eq.${perdoruesId}`,
              },
              (payload) => {
                const eRe = payload.new as { id?: string; kodi?: string; status?: string };
                const eVjetere = payload.old as { status?: string };
                void rifresko().catch(() => {});
                if (eRe.status && eRe.status !== eVjetere.status) {
                  const hap = HAPAT.find((h) => h.id === eRe.status);
                  if (eRe.id) void anuloNjoftimetPorosise(eRe.id).catch(() => {});
                  void njoftoNdryshimStatusi(eRe.kodi ?? "", t(hap ? hap.etiketa : eRe.status)).catch(() => {});
                }
              }
            )
            .subscribe();
          kanalet.push(kanal);
        }
      } catch {
        // Pa internet / pa leje njoftimesh: app-i vazhdon normalisht.
      }
    })();

    return () => {
      aktiv = false;
      kanalet.forEach((kanal) => {
        void supabase.removeChannel(kanal);
      });
    };
  }, [perdoruesId, roli, rifresko, t]);

  return null;
}
