import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";

import { useVizitori } from "@/context/VizitoriContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { useModaliteti } from "@/context/TemaContext";
import { dil } from "@/lib/sesioni";

// Butoni “Dil” në krye të listës. Pas daljes roja në _layout.tsx e kthen aplikacionin te hyrja.
export function ButoniDil() {
  const [duke, setDuke] = useState(false);
  const { dilSiVizitor } = useVizitori();
  const { t } = useGjuha();
  const { modalitetiAktiv } = useModaliteti();

  async function dalja() {
    setDuke(true);
    try {
      await dil();
      dilSiVizitor();
    } catch (e) {
      setDuke(false);
      Alert.alert(t("Dalja nuk u krye"), (e as Error).message);
    }
  }

  return (
    <Pressable
      onPress={dalja}
      disabled={duke}
      accessibilityRole="button"
      accessibilityLabel={t("Dil")}
      hitSlop={8}
      style={styles.butoni}
    >
      <Text style={[styles.ikona, { color: modalitetiAktiv === "dark" ? "#F5F3FF" : "#5B21B6" }]}>
        {duke ? "…" : "↩"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  butoni: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  ikona: { fontWeight: "800", fontSize: 25, lineHeight: 29 },
});
