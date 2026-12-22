import { useCallback, useState } from "react";
import { Href, router, useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ActivityIndicator, Image, ImageSourcePropType, RefreshControl, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from "react-native";

import { useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { useSesioni } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";

type AdminSection = {
  icon: ImageSourcePropType;
  title: string;
  description: string;
  route: Href;
  color: string;
};

const sections: AdminSection[] = [
  { icon: require("../../../assets/images/admin-group.png"), title: "Përdoruesit", description: "Shiko llogaritë dhe rolet e përdoruesve.", route: "/admin/perdoruesit", color: "#7C3AED" },
  { icon: require("../../../assets/images/admin-restaurant.png"), title: "Restorantet", description: "Shiko restorantet e regjistruara në platformë.", route: "/admin/restorantet", color: "#0F766E" },
  { icon: require("../../../assets/images/admin-orders.png"), title: "Porositë", description: "Shiko porositë e bëra në platformë.", route: "/admin/porosite", color: "#B45309" },
];

export default function AdminDashboard() {
  const { perdoruesi } = useSesioni();
  const { t } = useGjuha();
  const tema = useTema();
  const [counts, setCounts] = useState<(number | null)[]>([null, null, null]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const results = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("restaurants").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }),
      ]);
      setCounts(results.map((result) => result.error ? null : result.count));
      setError(results.some((result) => !!result.error));
    } catch {
      setCounts([null, null, null]);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void loadSummary(); }, [loadSummary]));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tema.sfond }}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadSummary} tintColor={tema.kryesor} />}
    >
      <LinearGradient colors={["#6D28D9", "#31205C"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroMark}><Text style={styles.heroMarkText}>A</Text></View>
        <Text style={styles.heroLabel}>{t("Paneli i Administratorit")}</Text>
        <Text style={styles.heroTitle}>{t("Mirë se erdhe")}</Text>
        <Text style={styles.heroName} numberOfLines={2}>{perdoruesi?.full_name || perdoruesi?.email}</Text>
      </LinearGradient>

      <View style={styles.summary}>
        {sections.map((section, index) => (
          <TouchableOpacity
            key={String(section.route)}
            style={[styles.stat, { backgroundColor: tema.kart, borderColor: tema.kufi }]}
            onPress={() => router.push(section.route)}
            accessibilityRole="button"
          >
            <View style={[styles.statIcon, { backgroundColor: section.color }]}>
              <Image source={section.icon} style={styles.icon} resizeMode="contain" />
            </View>
            {loading && counts[index] === null ? (
              <ActivityIndicator size="small" color={tema.kryesor} />
            ) : (
              <Text style={[styles.count, { color: tema.tekst }]}>{counts[index] ?? "—"}</Text>
            )}
            <Text style={[styles.statLabel, { color: tema.tekstDytësor }]}>{t(section.title)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && (
        <View style={[styles.notice, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
          <Text style={{ color: tema.tekst }}>{t("Nuk u morën të dhënat")}</Text>
          <TouchableOpacity onPress={loadSummary} accessibilityRole="button">
            <Text style={{ color: tema.tekstDytësor, fontWeight: "700" }}>{t("Provo përsëri")}</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tema.tekst }]}>{t("Menaxhimi i platformës")}</Text>
        <Text style={[styles.description, { color: tema.tekstDytësor }]}>
          {t("Zgjidh një seksion më poshtë për të parë të dhënat e platformës.")}
        </Text>
        {sections.map((section) => (
          <TouchableOpacity
            key={String(section.route)}
            style={[styles.card, { backgroundColor: tema.kart, borderColor: tema.kufi }]}
            onPress={() => router.push(section.route)}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <View style={[styles.accent, { backgroundColor: section.color }]} />
            <View style={[styles.cardIcon, { backgroundColor: section.color }]}>
              <Image source={section.icon} style={styles.icon} resizeMode="contain" />
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: tema.tekst }]}>{t(section.title)}</Text>
              <Text style={[styles.description, { color: tema.tekstDytësor }]}>{t(section.description)}</Text>
            </View>
            <Text style={[styles.arrow, { color: tema.kryesor }]}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  hero: { borderRadius: 24, padding: 22, gap: 4, overflow: "hidden" },
  heroMark: { position: "absolute", right: 18, top: 18, width: 52, height: 52, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" },
  heroMarkText: { color: "#FFFFFF", fontSize: 26, fontWeight: "800" },
  heroLabel: { color: "#E9D5FF", fontSize: 12, fontWeight: "700", paddingRight: 52 },
  heroTitle: { color: "#FFFFFF", fontSize: 30, fontWeight: "800", paddingRight: 52 },
  heroName: { color: "#F3E8FF", fontSize: 15, paddingRight: 52 },
  summary: { flexDirection: "row", gap: 8 },
  stat: { flex: 1, borderWidth: 1, borderRadius: 18, padding: 12, gap: 5, alignItems: "center" },
  statIcon: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  icon: { width: 24, height: 24, tintColor: "#FFFFFF" },
  count: { fontSize: 24, fontWeight: "800" },
  statLabel: { fontSize: 12, fontWeight: "600", textAlign: "center" },
  notice: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 8 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 22, fontWeight: "800" },
  description: { fontSize: 13, lineHeight: 19 },
  card: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderRadius: 18, padding: 14, overflow: "hidden" },
  accent: { position: "absolute", left: 0, top: 12, bottom: 12, width: 4, borderRadius: 4 },
  cardIcon: { width: 46, height: 46, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  cardBody: { flex: 1, gap: 3 },
  cardTitle: { fontSize: 17, fontWeight: "800" },
  arrow: { fontSize: 27, fontWeight: "300" },
});
