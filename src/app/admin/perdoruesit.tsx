import { useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";

import { useGjuha } from "@/i18n/GjuhaContext";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types";

const ROLE_LABELS: Record<string, string> = {
  student: "Student",
  restaurant_owner: "Pronar restoranti",
  admin: "Admin",
};

export default function AdminPerdoruesit() {
  const { t } = useGjuha();
  const [lista, setLista] = useState<Profile[]>([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [gabim, setGabim] = useState<string | null>(null);

  const ngarko = useCallback(async () => {
    setDukeNgarkuar(true);
    setGabim(null);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email, role, university, full_name, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      setGabim(error.message);
      setLista([]);
    } else {
      setLista((data as Profile[]) ?? []);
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
      <Text style={styles.title}>{t("Përdoruesit")}</Text>
      <Text style={styles.subtitle}>{t("Lista e llogarive të regjistruara.")}</Text>

      {gabim ? (
        <View style={styles.card}>
          <Text style={styles.gabimTitull}>{t("Nuk u morën të dhënat")}</Text>
          <Text style={styles.gabimTekst}>
            {t("Kontrollo që je kyçur si admin dhe që politikat e Supabase janë ekzekutuar.")}
          </Text>
          <Text style={styles.gabimDetaj}>{gabim}</Text>
        </View>
      ) : null}

      {!dukeNgarkuar && !gabim && lista.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.bosh}>{t("Nuk ka përdorues për të shfaqur.")}</Text>
        </View>
      ) : null}

      {lista.map((p) => (
        <View key={p.id} style={styles.card}>
          <View style={styles.rresht}>
            <Text style={styles.emri} numberOfLines={1}>
              {p.full_name || p.email}
            </Text>
            <View style={[styles.badge, p.role === "admin" ? styles.badgeAdmin : p.role === "restaurant_owner" ? styles.badgeOwner : styles.badgeStudent]}>
              <Text style={styles.badgeTekst}>{t(ROLE_LABELS[p.role] ?? p.role)}</Text>
            </View>
          </View>
          <Text style={styles.email}>{p.email}</Text>
          <Text style={styles.meta}>
            {t("Universiteti")}: {p.university ? p.university.toUpperCase() : "—"}
          </Text>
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
  email: { fontSize: 13, color: "#4B5563" },
  meta: { fontSize: 12, color: "#6B7280" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeAdmin: { backgroundColor: "#FEE2E2" },
  badgeOwner: { backgroundColor: "#FEF3C7" },
  badgeStudent: { backgroundColor: "#DCFCE7" },
  badgeTekst: { fontSize: 11, fontWeight: "700", color: "#374151" },
  bosh: { fontSize: 14, color: "#6B7280", textAlign: "center" },
  gabimTitull: { fontSize: 15, fontWeight: "700", color: "#991B1B" },
  gabimTekst: { fontSize: 13, color: "#4B5563", lineHeight: 19 },
  gabimDetaj: { fontSize: 12, color: "#9CA3AF", marginTop: 4 },
});
