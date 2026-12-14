import { Href, router } from "expo-router";
import { Image, ImageSourcePropType, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useGjuha } from "@/i18n/GjuhaContext";
import { useSesioni } from "@/lib/sesioni";

type Opsioni = {
  ikona: ImageSourcePropType;
  titulli: string;
  pershkrimi: string;
  rruga: Href;
};

export default function AdminDashboard() {
  const { perdoruesi } = useSesioni();
  const { t } = useGjuha();

  const opsionet: Opsioni[] = [
    {
      ikona: require("../../../assets/images/admin-group.png"),
      titulli: t("Përdoruesit"),
      pershkrimi: t("Shiko llogaritë dhe rolet e përdoruesve."),
      rruga: "/admin/perdoruesit" as Href,
    },
    {
      ikona: require("../../../assets/images/admin-restaurant.png"),
      titulli: t("Restorantet"),
      pershkrimi: t("Shiko restorantet e regjistruara në platformë."),
      rruga: "/admin/restorantet" as Href,
    },
    {
      ikona: require("../../../assets/images/admin-orders.png"),
      titulli: t("Porositë"),
      pershkrimi: t("Shiko porositë e bëra në platformë."),
      rruga: "/admin/porosite" as Href,
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{t("Paneli i Administratorit")}</Text>
      <Text style={styles.subtitle}>
        {t("Mirë se erdhe")}, {perdoruesi?.full_name || perdoruesi?.email}
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t("Menaxhimi i platformës")}</Text>
        <Text style={styles.cardText}>
          {t("Zgjidh një seksion më poshtë për të parë të dhënat e platformës.")}
        </Text>
      </View>

      <View style={styles.lista}>
        {opsionet.map((o) => (
          <TouchableOpacity
            key={o.rruga as string}
            style={styles.opsion}
            activeOpacity={0.85}
            onPress={() => router.push(o.rruga)}
          >
            <View style={styles.opsionIkona}>
              <Image source={o.ikona} style={styles.opsionIkonaFoto} resizeMode="contain" />
            </View>
            <View style={styles.opsionTrupi}>
              <Text style={styles.opsionTitulli}>{o.titulli}</Text>
              <Text style={styles.opsionPershkrimi}>{o.pershkrimi}</Text>
            </View>
            <Text style={styles.shigjeta}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.shenim}>
        {t("Shënim: ndryshimi i roleve bëhet te 'Përdoruesit'. Fshirja e llogarive bëhet vetëm në Supabase Dashboard.")}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F4FF" },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: "800", color: "#2E1065" },
  subtitle: { fontSize: 15, color: "#5B21B6" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#DDD6FE",
    gap: 8,
  },
  cardTitle: { fontSize: 18, fontWeight: "700", color: "#2E1065" },
  cardText: { fontSize: 14, color: "#4C1D95", lineHeight: 20 },
  lista: { gap: 12, marginTop: 4 },
  opsion: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#DDD6FE",
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  opsionIkona: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  opsionIkonaFoto: { width: 24, height: 24, tintColor: "#7C3AED" },
  opsionTrupi: { flex: 1, gap: 3 },
  opsionTitulli: { fontSize: 16, fontWeight: "700", color: "#2E1065" },
  opsionPershkrimi: { fontSize: 13, color: "#6B7280", lineHeight: 18 },
  shigjeta: { fontSize: 26, color: "#7C3AED", fontWeight: "300" },
  shenim: { fontSize: 12, color: "#6B7280", lineHeight: 18, marginTop: 6, textAlign: "center" },
});
