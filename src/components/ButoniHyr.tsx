import { Pressable, StyleSheet, Text } from "react-native";

import { useVizitori } from "@/context/VizitoriContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { useModaliteti } from "@/context/TemaContext";

// Butoni “Hyr” në krye të listës kur përdoruesi është vizitor.
export function ButoniHyr() {
  const { dilSiVizitor } = useVizitori();
  const { t } = useGjuha();
  const { modalitetiAktiv } = useModaliteti();

  return (
    <Pressable
      onPress={dilSiVizitor}
      accessibilityRole="button"
      accessibilityLabel={t("Hyr")}
      hitSlop={8}
      style={styles.butoni}
    >
      <Text style={[styles.ikona, { color: modalitetiAktiv === "dark" ? "#F5F3FF" : "#5B21B6" }]}>↪</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  butoni: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  ikona: { fontWeight: "800", fontSize: 25, lineHeight: 29 },
});
