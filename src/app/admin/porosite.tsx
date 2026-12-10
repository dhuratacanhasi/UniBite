import { useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";

import { HAPAT, Porosi, StatusiPorosise, indeksiStatusit } from "@/context/PorositeContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { supabase } from "@/lib/supabase";

type OrderRow = {
  id: string;
  kodi: string;
  restaurant_name: string | null;
  status: StatusiPorosise | null;
  total: number | null;
  zbritja: number | null;
  totali_fundit: number | null;
  qyteti: string | null;
  adresa: string | null;
  telefoni: string | null;
  created_at: string | null;
};

function harta(r: OrderRow): Porosi {
  return {
    id: r.id,
    kodi: r.kodi,
    restorantId: "",
    restoranti: r.restaurant_name ?? "",
    statusi: (r.status as StatusiPorosise) ?? "konfirmuar",
    artikuj: [],
    totali: Number(r.total ?? 0),
    zbritja: Number(r.zbritja ?? 0),
    totaliFundit: Number(r.totali_fundit ?? 0),
    qyteti: r.qyteti ?? "",
    adresa: r.adresa ?? "",
    telefoni: r.telefoni ?? "",
    pagesa: "",
    shenime: "",
    krijuar: r.created_at ?? new Date().toISOString(),
  };
}

export default function AdminPorosite() {
  const { t, gjuha } = useGjuha();
  const [lista, setLista] = useState<Porosi[]>([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [gabim, setGabim] = useState<string | null>(null);

  const ngarko = useCallback(async () => {
    setDukeNgarkuar(true);
    setGabim(null);
    const { data, error } = await supabase
      .from("orders")
      .select("id, kodi, restaurant_name, status, total, zbritja, totali_fundit, qyteti, adresa, telefoni, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      setGabim(error.message);
      setLista([]);
    } else {
      setLista(((data ?? []) as OrderRow[]).map(harta));
    }
    setDukeNgarkuar(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void ngarko();
    }, [ngarko])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={dukeNgarkuar} onRefresh={ngarko} tintColor="#7C3AED" />}
    >
      <Text style={styles.title}>{t("Porositë")}</Text>
      <Text style={styles.subtitle}>{t("Porositë e fundit në platformë.")}</Text>

      {gabim ? (
        <View style={styles.card}>
          <Text style={styles.gabimTitull}>{t("Nuk u morën të dhënat")}</Text>
          <Text style={styles.gabimTekst}>
            {t("Për të parë të gjitha porositë si admin, shto politikën admin në Supabase (shiko supabase/admin-rls.sql).")}
          </Text>
          <Text style={styles.gabimDetaj}>{gabim}</Text>
        </View>
      ) : null}

      {!dukeNgarkuar && !gabim && lista.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.bosh}>{t("Nuk ka porosi për të shfaqur.")}</Text>
        </View>
      ) : null}

      {lista.map((p) => {
        const indeksi = indeksiStatusit(p.statusi);
        return (
          <View key={p.id} style={styles.card}>
            <View style={styles.rresht}>
              <Text style={styles.kodi}>{p.kodi}</Text>
              <Text style={styles.cmimi}>€{p.totaliFundit.toFixed(2)}</Text>
            </View>
            <Text style={styles.emri}>{p.restoranti || t("Porosi UniBite")}</Text>
            <Text style={styles.meta}>{t(HAPAT[indeksi].etiketa)} • {new Date(p.krijuar).toLocaleString(gjuha === "en" ? "en-GB" : "sq-AL")}</Text>
            <Text style={styles.meta}>{p.adresa}, {p.qyteti} • {p.telefoni}</Text>
          </View>
        );
      })}

      {dukeNgarkuar && lista.length === 0 ? <ActivityIndicator color="#7C3AED" style={{ marginTop: 20 }} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F4FF" },
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "800", color: "#2E1065" },
  subtitle: { fontSize: 14, color: "#5B21B6", marginBottom: 4 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#DDD6FE", gap: 6 },
  rresht: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },
  kodi: { fontSize: 15, fontWeight: "800", color: "#2E1065" },
  cmimi: { fontSize: 15, fontWeight: "800", color: "#7C3AED" },
  emri: { fontSize: 14, fontWeight: "600", color: "#374151" },
  meta: { fontSize: 12, color: "#6B7280" },
  bosh: { fontSize: 14, color: "#6B7280", textAlign: "center" },
  gabimTitull: { fontSize: 15, fontWeight: "700", color: "#991B1B" },
  gabimTekst: { fontSize: 13, color: "#4B5563", lineHeight: 19 },
  gabimDetaj: { fontSize: 12, color: "#9CA3AF", marginTop: 4 },
});
