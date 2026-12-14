import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";

import { MenaxhimiMenus } from "@/components/MenaxhimiMenus";
import { PeriudhaModal } from "@/components/PeriudhaModal";
import { useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { periudhaJoaktive } from "@/lib/datat";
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

  const ngarko = useCallback(async () => {
    if (!perdoruesi) return;
    setDukeNgarkuar(true);
    const { data } = await supabase
      .from("restaurants")
      .select("*")
      .eq("pronari_id", perdoruesi.id)
      .order("created_at", { ascending: false });
    setRestorantet((data as Restaurant[]) ?? []);
    setDukeNgarkuar(false);
  }, [perdoruesi]);

  useFocusEffect(
    useCallback(() => {
      void ngarko();
    }, [ngarko])
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: tema.sfond }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={dukeNgarkuar} onRefresh={ngarko} tintColor={tema.kryesor} />}
    >
      <Text style={[styles.title, { color: tema.tekst }]}>{t("Paneli i Pronarit")}</Text>
      <Text style={[styles.subtitle, { color: tema.kryesor }]}>
        {t("Mirë se erdhe")}, {perdoruesi?.full_name || perdoruesi?.email}
      </Text>

      <View style={[styles.karta, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
        <Text style={[styles.kartaTitulli, { color: tema.tekst }]}>{t("Restorantet e mia")}</Text>
        <Text style={[styles.kartaTeksti, { color: tema.tekstDytësor }]}>
          {t("Menaxho menunë, porositë dhe periudhën kur restoranti nuk është në punë.")}
        </Text>
      </View>

      {dukeNgarkuar ? (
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
            <View key={r.id} style={[styles.karta, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
              <View style={styles.rresht}>
                <Text style={[styles.emri, { color: tema.tekst }]} numberOfLines={1}>
                  {r.name_sq || r.name}
                </Text>
                <View style={[styles.badge, joaktiv ? styles.badgeJo : styles.badgeAktiv]}>
                  <Text style={styles.badgeTekst}>{joaktiv ? t("Jo aktiv") : t("Aktiv")}</Text>
                </View>
              </View>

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
                >
                  <Text style={[styles.butonVogelTeksti, { color: tema.kryesor }]}>{t("Porositë")}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.butonVogel, { backgroundColor: tema.kryesorSfond }]}
                  onPress={() => setPeriudhaPer(r)}
                >
                  <Text style={[styles.butonVogelTeksti, { color: tema.kryesor }]}>{t("Periudha")}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.butonVogel, { backgroundColor: tema.kryesorSfond }]}
                  onPress={() => setMenuPer(r)}
                >
                  <Text style={[styles.butonVogelTeksti, { color: tema.kryesor }]}>{t("Menuja")}</Text>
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
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: "800" },
  subtitle: { fontSize: 15 },
  karta: { borderRadius: 16, padding: 18, borderWidth: 1, gap: 8 },
  kartaTitulli: { fontSize: 18, fontWeight: "700" },
  kartaTeksti: { fontSize: 13, lineHeight: 19 },
  rresht: { flexDirection: "row", alignItems: "center", gap: 10 },
  emri: { flex: 1, fontSize: 16, fontWeight: "700" },
  meta: { fontSize: 12 },
  periudhaTeksti: { fontSize: 12, fontWeight: "700" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeAktiv: { backgroundColor: "#DCFCE7" },
  badgeJo: { backgroundColor: "#FEE2E2" },
  badgeTekst: { fontSize: 11, fontWeight: "700", color: "#374151" },
  veprimet: { flexDirection: "row", gap: 8, marginTop: 6 },
  butonVogel: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  butonVogelTeksti: { fontSize: 12, fontWeight: "700" },
  butonKryesor: { paddingVertical: 12, borderRadius: 12, alignItems: "center", marginTop: 8 },
  butonTeksti: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  bosh: { fontSize: 13, textAlign: "center" },
});
