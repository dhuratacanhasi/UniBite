import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "expo-router";

import { useGjuha } from "@/i18n/GjuhaContext";
import { supabase } from "@/lib/supabase";

type RestorantRresht = {
  id: string;
  name: string;
  name_sq: string | null;
  category: string | null;
  city: string | null;
  is_active: boolean | null;
  pronari_id: string | null;
  created_at: string | null;
};

export default function AdminRestorantet() {
  const { t } = useGjuha();
  const [lista, setLista] = useState<RestorantRresht[]>([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [dukeNdryshuar, setDukeNdryshuar] = useState<string | null>(null);
  const [gabim, setGabim] = useState<string | null>(null);

  const ngarko = useCallback(async () => {
    setDukeNgarkuar(true);
    setGabim(null);
    const { data, error } = await supabase
      .from("restaurants")
      .select("id, name, name_sq, category, city, is_active, pronari_id, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      setGabim(error.message);
      setLista([]);
    } else {
      setLista((data as RestorantRresht[]) ?? []);
    }
    setDukeNgarkuar(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void ngarko();
    }, [ngarko])
  );

  function ndryshoGjendjen(r: RestorantRresht) {
    const doBehetAktiv = r.is_active === false;
    const emri = r.name_sq || r.name;

    Alert.alert(
      t(doBehetAktiv ? "Aktivizo restorantin" : "Çaktivizo restorantin"),
      t(
        doBehetAktiv
          ? 'Aktivizo "{emri}"? Klientët do të mund të porosisin përsëri.'
          : 'Çaktivizo "{emri}"? Klientët nuk do të mund ta shohin as të porosisin.',
        { emri }
      ),
      [
        { text: t("Anulo"), style: "cancel" },
        {
          text: t(doBehetAktiv ? "Aktivizo" : "Çaktivizo"),
          style: doBehetAktiv ? "default" : "destructive",
          onPress: async () => {
            setDukeNdryshuar(r.id);
            try {
              const { error } = await supabase
                .from("restaurants")
                .update({ is_active: doBehetAktiv })
                .eq("id", r.id);

              if (error) {
                Alert.alert(
                  t("Nuk u ndryshua"),
                  `${error.message}${t("\n\nEkzekuto supabase/admin-rls.sql në Supabase → SQL Editor.")}`
                );
                return;
              }

              setLista((teGjitha) =>
                teGjitha.map((x) => (x.id === r.id ? { ...x, is_active: doBehetAktiv } : x))
              );
            } catch (e) {
              Alert.alert(t("Gabim"), (e as Error).message);
            } finally {
              setDukeNdryshuar(null);
            }
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={dukeNgarkuar} onRefresh={ngarko} tintColor="#7C3AED" />}
    >
      <Text style={styles.title}>{t("Restorantet")}</Text>
      <Text style={styles.subtitle}>{t("Restorantet e regjistruara në platformë.")}</Text>

      {gabim ? (
        <View style={styles.card}>
          <Text style={styles.gabimTitull}>{t("Nuk u morën të dhënat")}</Text>
          <Text style={styles.gabimTekst}>
            {t("Kontrollo lidhjen dhe politikat e Supabase.")}
          </Text>
          <Text style={styles.gabimDetaj}>{gabim}</Text>
        </View>
      ) : null}

      {!dukeNgarkuar && !gabim && lista.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.bosh}>{t("Nuk ka restorante për të shfaqur.")}</Text>
        </View>
      ) : null}

      {lista.map((r) => (
        <View key={r.id} style={styles.card}>
          <View style={styles.rresht}>
            <Text style={styles.emri} numberOfLines={1}>{r.name_sq || r.name}</Text>
            <View style={[styles.badge, r.is_active === false ? styles.badgeJo : styles.badgeAktiv]}>
              <Text style={styles.badgeTekst}>{r.is_active === false ? t("Jo aktiv") : t("Aktiv")}</Text>
            </View>
          </View>
          <Text style={styles.meta}>{[r.category, r.city].filter(Boolean).join(" • ") || "—"}</Text>
          <Text style={styles.meta}>
            {t("Pronari")}: {r.pronari_id ? t("Përdorues") : t("Katalog")}
          </Text>

          <TouchableOpacity
            style={[styles.butoni, r.is_active === false ? styles.butoniAktivizo : styles.butoniCaktivizo]}
            onPress={() => ndryshoGjendjen(r)}
            disabled={dukeNdryshuar === r.id}
            accessibilityRole="button"
          >
            <Text style={styles.butoniTeksti}>
              {dukeNdryshuar === r.id
                ? t("Po ruhet...")
                : r.is_active === false
                  ? t("Aktivizo")
                  : t("Çaktivizo")}
            </Text>
          </TouchableOpacity>
        </View>
      ))}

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
  emri: { flex: 1, fontSize: 15, fontWeight: "700", color: "#2E1065" },
  meta: { fontSize: 12, color: "#6B7280" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeAktiv: { backgroundColor: "#DCFCE7" },
  badgeJo: { backgroundColor: "#FEE2E2" },
  badgeTekst: { fontSize: 11, fontWeight: "700", color: "#374151" },
  butoni: { marginTop: 6, paddingVertical: 8, borderRadius: 10, alignItems: "center" },
  butoniAktivizo: { backgroundColor: "#DCFCE7" },
  butoniCaktivizo: { backgroundColor: "#FEE2E2" },
  butoniTeksti: { fontSize: 12, fontWeight: "700", color: "#374151" },
  bosh: { fontSize: 14, color: "#6B7280", textAlign: "center" },
  gabimTitull: { fontSize: 15, fontWeight: "700", color: "#991B1B" },
  gabimTekst: { fontSize: 13, color: "#4B5563", lineHeight: 19 },
  gabimDetaj: { fontSize: 12, color: "#9CA3AF", marginTop: 4 },
});
