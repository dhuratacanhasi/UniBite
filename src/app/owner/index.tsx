import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

import { Ikona } from "@/components/Ikona";
import { MenaxhimiMenus } from "@/components/MenaxhimiMenus";
import { PeriudhaModal } from "@/components/PeriudhaModal";
import { useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { periudhaJoaktive } from "@/lib/datat";
import { ngarkoFotoRestoranti, zgjidhFoto } from "@/lib/foto";
import { useSesioni } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";
import type { Restaurant } from "@/types";

// Paneli i pronarit: restorantet e tij, porositë, periudha joaktive dhe menuja.
export default function OwnerDashboard() {
  const { perdoruesi } = useSesioni();
  const tema = useTema();
  const { t } = useGjuha();
  const [restorantet, setRestorantet] = useState<Restaurant[]>([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [periudhaPer, setPeriudhaPer] = useState<Restaurant | null>(null);
  const [menuPer, setMenuPer] = useState<Restaurant | null>(null);
  const [dukeNgarkuarFoto, setDukeNgarkuarFoto] = useState<string | null>(null);
  const [gabim, setGabim] = useState(false);

  const ngarko = useCallback(async () => {
    if (!perdoruesi) return;
    setDukeNgarkuar(true);
    setGabim(false);
    try {
      const { data, error } = await supabase
        .from("restaurants")
        .select("*")
        .eq("pronari_id", perdoruesi.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setRestorantet((data as Restaurant[]) ?? []);
    } catch {
      setGabim(true);
    } finally {
      setDukeNgarkuar(false);
    }
  }, [perdoruesi]);

  useFocusEffect(
    useCallback(() => {
      void ngarko();
    }, [ngarko])
  );

  async function ndryshoFoton(r: Restaurant) {
    const uri = await zgjidhFoto();
    if (!uri) return;

    setDukeNgarkuarFoto(r.id);
    try {
      const url = await ngarkoFotoRestoranti(r.id, uri);
      const { error } = await supabase
        .from("restaurants")
        .update({ image_url: url })
        .eq("id", r.id);
      if (error) {
        Alert.alert(t("Nuk u ndryshua fotografia"), error.message);
        return;
      }
      setRestorantet((lista) =>
        lista.map((x) => (x.id === r.id ? { ...x, image_url: url } : x))
      );
      Alert.alert(t("Sukses"), t("Fotografia e restorantit u ndryshua."));
    } catch (e) {
      Alert.alert(t("Nuk u ngarkua fotografia"), (e as Error).message);
    } finally {
      setDukeNgarkuarFoto(null);
    }
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: tema.sfond }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={dukeNgarkuar} onRefresh={ngarko} tintColor={tema.kryesor} />}
    >
      <LinearGradient colors={["#7C3AED", "#4C1D95"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroText}>
            <Text style={styles.heroLabel}>{t("Paneli i Pronarit")}</Text>
            <Text style={styles.title}>{t("Mirë se erdhe")}</Text>
            <Text style={styles.subtitle} numberOfLines={2}>{perdoruesi?.full_name || perdoruesi?.email}</Text>
          </View>
          <View style={styles.heroIcon}>
            <Ikona lloji="restoranti" velicina={30} boja="#FFFFFF" />
          </View>
        </View>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{restorantet.length}</Text>
            <Text style={styles.statLabel}>{t("Restorantet e mia")}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{restorantet.filter((r) => r.is_active !== false).length}</Text>
            <Text style={styles.statLabel}>{t("Aktiv")}</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: tema.tekst }]}>{t("Restorantet e mia")}</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: tema.kryesorSfond }]}
          onPress={() => router.push("/add-restaurant")}
          accessibilityRole="button"
        >
          <Text style={[styles.addText, { color: tema.tekstDytësor }]}>{t("+ Shto")}</Text>
        </TouchableOpacity>
      </View>

      {gabim ? (
        <View style={[styles.karta, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
          <Text style={[styles.bosh, { color: tema.tekst }]}>{t("Nuk u morën të dhënat")}</Text>
          <TouchableOpacity style={[styles.butonKryesor, { backgroundColor: "#6D28D9" }]} onPress={ngarko}>
            <Text style={styles.butonTeksti}>{t("Provo përsëri")}</Text>
          </TouchableOpacity>
        </View>
      ) : dukeNgarkuar ? (
        <ActivityIndicator color={tema.kryesor} style={{ marginVertical: 20 }} />
      ) : restorantet.length === 0 ? (
        <View style={[styles.karta, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
          <Text style={[styles.bosh, { color: tema.tekstDytësor }]}>
            {t("Nuk keni ende restorant. Shtoni të parin.")}
          </Text>
          <TouchableOpacity
            style={[styles.butonKryesor, { backgroundColor: tema.kryesor }]}
            onPress={() => router.push("/add-restaurant")}
          >
            <Text style={styles.butonTeksti}>{t("Shto restorant")}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        restorantet.map((r) => {
          const joaktiv = r.is_active === false;
          const periudha = periudhaJoaktive(r.joaktiv_nga, r.joaktiv_deri);

          return (
            <View key={r.id} style={[styles.restaurantCard, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
              <View style={styles.cover}>
                {r.image_url ? (
                  <Image source={{ uri: r.image_url }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                ) : (
                  <Ikona lloji="restoranti" velicina={48} boja="#DDD6FE" />
                )}
                <View style={[styles.coverBadge, joaktiv ? styles.badgeJo : styles.badgeAktiv]}>
                  <Text style={styles.badgeTekst}>{joaktiv ? t("Jo aktiv") : t("Aktiv")}</Text>
                </View>
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.emri, { color: tema.tekst }]} numberOfLines={1}>
                  {r.name_sq || r.name}
                </Text>
                <Text style={[styles.meta, { color: tema.tekstDytësor }]}>
                  {[r.category, r.city].filter(Boolean).join(" · ") || t("Pa kategori")}
                </Text>

              {joaktiv && periudha ? (
                <Text style={[styles.periudhaTeksti, { color: tema.kryesor }]}>
                  {t("Joaktiv: {periudha}", { periudha })}
                </Text>
              ) : null}

              <View style={styles.veprimet}>
                <TouchableOpacity
                  style={[styles.butonVogel, { backgroundColor: tema.kryesorSfond }]}
                  onPress={() => router.push(`/porosite-restorantit/${r.id}`)}
                  accessibilityRole="button"
                >
                  <Text style={[styles.actionIcon, { color: tema.tekstDytësor }]}>▤</Text>
                  <Text style={[styles.butonVogelTeksti, { color: tema.kryesor }]}>{t("Porositë")}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.butonVogel, { backgroundColor: tema.kryesorSfond }]}
                  onPress={() => setPeriudhaPer(r)}
                  accessibilityRole="button"
                >
                  <Text style={[styles.actionIcon, { color: tema.tekstDytësor }]}>◷</Text>
                  <Text style={[styles.butonVogelTeksti, { color: tema.kryesor }]}>{t("Periudha")}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.butonVogel, { backgroundColor: tema.kryesorSfond }]}
                  onPress={() => setMenuPer(r)}
                  accessibilityRole="button"
                >
                  <Text style={[styles.actionIcon, { color: tema.tekstDytësor }]}>≡</Text>
                  <Text style={[styles.butonVogelTeksti, { color: tema.kryesor }]}>{t("Menuja")}</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.butonFoto, { backgroundColor: tema.kryesorSfond }]}
                onPress={() => void ndryshoFoton(r)}
                disabled={dukeNgarkuarFoto === r.id}
                accessibilityRole="button"
              >
                {dukeNgarkuarFoto === r.id ? (
                  <ActivityIndicator size="small" color={tema.kryesor} />
                ) : (
                  <Text style={[styles.butonVogelTeksti, { color: tema.kryesor }]}>
                    📷 {t("Ndrysho foton e restorantit")}
                  </Text>
                )}
              </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}

      <PeriudhaModal
        restaurant={periudhaPer}
        onClose={() => setPeriudhaPer(null)}
        onSaved={(r) => setRestorantet((lista) => lista.map((x) => (x.id === r.id ? r : x)))}
      />
      <MenaxhimiMenus restaurant={menuPer} onClose={() => setMenuPer(null)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  hero: { borderRadius: 24, padding: 20, gap: 18 },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  heroText: { flex: 1, gap: 3 },
  heroLabel: { color: "#E9D5FF", fontSize: 12, fontWeight: "700", letterSpacing: 0.6 },
  heroIcon: { width: 60, height: 60, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" },
  title: { color: "#FFFFFF", fontSize: 30, fontWeight: "800" },
  subtitle: { color: "#F3E8FF", fontSize: 15 },
  stats: { flexDirection: "row", gap: 10 },
  stat: { flex: 1, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 16, padding: 12, gap: 2 },
  statNumber: { color: "#FFFFFF", fontSize: 24, fontWeight: "800" },
  statLabel: { color: "#F3E8FF", fontSize: 12, fontWeight: "600" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 4 },
  sectionTitle: { fontSize: 22, fontWeight: "800", flex: 1 },
  addButton: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10 },
  addText: { fontSize: 14, fontWeight: "800" },
  restaurantCard: { borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  cover: { height: 136, backgroundColor: "#5B21B6", alignItems: "center", justifyContent: "center" },
  coverBadge: { position: "absolute", top: 10, right: 10, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  cardContent: { padding: 16, gap: 8 },
  actionIcon: { fontSize: 21, lineHeight: 24, fontWeight: "700" },
  karta: { borderRadius: 16, padding: 18, borderWidth: 1, gap: 8 },
  kartaTitulli: { fontSize: 18, fontWeight: "700" },
  kartaTeksti: { fontSize: 13, lineHeight: 19 },
  rresht: { flexDirection: "row", alignItems: "center", gap: 10 },
  emri: { fontSize: 21, fontWeight: "800" },
  meta: { fontSize: 13 },
  periudhaTeksti: { fontSize: 12, fontWeight: "700" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeAktiv: { backgroundColor: "#DCFCE7" },
  badgeJo: { backgroundColor: "#FEE2E2" },
  badgeTekst: { fontSize: 11, fontWeight: "700", color: "#374151" },
  veprimet: { flexDirection: "row", gap: 8, marginTop: 6 },
  butonFoto: { paddingVertical: 10, borderRadius: 12, alignItems: "center", marginTop: 4 },
  butonVogel: { flex: 1, paddingVertical: 9, borderRadius: 12, alignItems: "center", gap: 2 },
  butonVogelTeksti: { fontSize: 12, fontWeight: "700" },
  butonKryesor: { paddingVertical: 12, borderRadius: 12, alignItems: "center", marginTop: 8 },
  butonTeksti: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  bosh: { fontSize: 13, textAlign: "center" },
});
