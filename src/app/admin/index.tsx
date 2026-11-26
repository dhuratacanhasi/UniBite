import { StyleSheet, Text, View } from "react-native";

import { useGjuha } from "@/i18n/GjuhaContext";
import { useSesioni } from "@/lib/sesioni";

export default function AdminDashboard() {
  const { perdoruesi } = useSesioni();
  const { t } = useGjuha();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("Paneli i Administratorit")}</Text>
      <Text style={styles.subtitle}>
        {t("Mirë se erdhe")}, {perdoruesi?.full_name || perdoruesi?.email}
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t("Menaxhimi i platformës")}</Text>
        <Text style={styles.cardText}>
          {t("Këtu do të menaxhosh përdoruesit, restorantet dhe porositë. (Strukturë bazë)")}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F6F4FF", gap: 14 },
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
});
