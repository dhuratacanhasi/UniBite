import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "expo-router";

import { useGjuha } from "@/i18n/GjuhaContext";
import { useSesioni } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";
import type { Profile, UserRole } from "@/types";

const ROLE_LABELS: Record<string, string> = {
  student: "Student",
  restaurant_owner: "Pronar restoranti",
  admin: "Admin",
};

const ROLE_OPTIONS: UserRole[] = ["student", "restaurant_owner", "admin"];

export default function AdminPerdoruesit() {
  const { t } = useGjuha();
  const { perdoruesi } = useSesioni();
  const [lista, setLista] = useState<Profile[]>([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [dukeNdryshuar, setDukeNdryshuar] = useState<string | null>(null);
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

  async function ndryshoRolin(p: Profile, roli: UserRole) {
    if (p.role === roli) return;

    if (p.id === perdoruesi?.id) {
      Alert.alert(t("Nuk lejohet"), t("Nuk mund ta ndryshosh rolin tënd nga paneli i adminit."));
      return;
    }

    const emri = p.full_name || p.email;
    Alert.alert(
      t("Ndrysho rolin"),
      t('Cakto "{emri}" si {roli}?', { emri, roli: t(ROLE_LABELS[roli]) }),
      [
        { text: t("Anulo"), style: "cancel" },
        {
          text: t("Ndrysho"),
          onPress: async () => {
            setDukeNdryshuar(p.id);
            try {
              const { error } = await supabase
                .from("profiles")
                .update({ role: roli })
                .eq("id", p.id);

              if (error) {
                Alert.alert(t("Nuk u ndryshua"), error.message);
                return;
              }

              setLista((teGjitha) =>
                teGjitha.map((x) => (x.id === p.id ? { ...x, role: roli } : x))
              );
              Alert.alert(t("Sukses"), t("Roli u ndryshua me sukses."));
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

          <View style={styles.roliRresht}>
            {ROLE_OPTIONS.map((roli) => {
              const aktual = p.role === roli;
              const vetja = p.id === perdoruesi?.id;
              return (
                <TouchableOpacity
                  key={roli}
                  style={[styles.roliButon, aktual && styles.roliButonAktual]}
                  onPress={() => ndryshoRolin(p, roli)}
                  disabled={aktual || vetja || dukeNdryshuar === p.id}
                  accessibilityRole="button"
                  accessibilityLabel={t("Cakto si {roli}", { roli: t(ROLE_LABELS[roli]) })}
                >
                  <Text style={[styles.roliTekst, aktual && styles.roliTekstAktual]}>
                    {t(ROLE_LABELS[roli])}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {p.id === perdoruesi?.id ? (
            <Text style={styles.vetja}>{t("Llogaria jote — roli nuk mund të ndryshohet këtu")}</Text>
          ) : null}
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
  roliRresht: { flexDirection: "row", gap: 6, marginTop: 4 },
  roliButon: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DDD6FE",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  roliButonAktual: { backgroundColor: "#7C3AED", borderColor: "#7C3AED" },
  roliTekst: { fontSize: 11, fontWeight: "700", color: "#6B21A8" },
  roliTekstAktual: { color: "#FFFFFF" },
  vetja: { fontSize: 11, color: "#9CA3AF", fontStyle: "italic", marginTop: 2 },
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
