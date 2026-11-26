import { Pressable, StyleSheet, Text, View } from "react-native";

import { useGjuha } from "@/i18n/GjuhaContext";
import { dil, useSesioni } from "@/lib/sesioni";
import { useVizitori } from "@/context/VizitoriContext";

export default function GabimProfili() {
  const { gabimProfili } = useSesioni();
  const { t } = useGjuha();
  const { dilSiVizitor } = useVizitori();

  async function dilNgaLlogaria() {
    try {
      await dil();
      dilSiVizitor();
    } catch {
      // Nëse dalja dështon, përdoruesi mund të provojë përsëri.
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("Gabim")}</Text>
      <Text style={styles.text}>
        {gabimProfili || t("Profili nuk mund të lexohej. Kontrollo lidhjen ose kontakto administratorin.")}
      </Text>
      <Pressable style={styles.button} onPress={dilNgaLlogaria} accessibilityRole="button">
        <Text style={styles.buttonText}>{t("Dil")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F6F4FF",
    gap: 12,
  },
  title: { fontSize: 24, fontWeight: "800", color: "#2E1065" },
  text: { fontSize: 15, color: "#4C1D95", textAlign: "center", lineHeight: 22 },
  button: {
    marginTop: 8,
    backgroundColor: "#7C3AED",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
});
