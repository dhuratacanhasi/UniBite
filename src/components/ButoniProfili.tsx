import { Pressable, StyleSheet, Text } from "react-native";
import { router } from "expo-router";

import { useGjuha } from "@/i18n/GjuhaContext";
import { useSesioni } from "@/lib/sesioni";
import { useModaliteti } from "@/context/TemaContext";

// Rrethi me inicialin e llogarisë në krye të listës; hap profilin.
export function ButoniProfili() {
  const { perdoruesi } = useSesioni();
  const { t } = useGjuha();
  const { modalitetiAktiv } = useModaliteti();
  const iniciali = (perdoruesi?.email ?? "?").charAt(0).toUpperCase();

  return (
    <Pressable
      onPress={() => router.push("/profili")}
      accessibilityRole="button"
      accessibilityLabel={t("Profili im")}
      hitSlop={8}
      style={[styles.rrethi, modalitetiAktiv === "light" && styles.rrethiLight]}
    >
      <Text style={[styles.teksti, modalitetiAktiv === "light" && styles.tekstiLight]}>{iniciali}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rrethi: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  rrethiLight: {
    backgroundColor: "#F3E8FF",
    borderColor: "#C4B5FD",
  },
  teksti: { color: "#ffffff", fontWeight: "800", fontSize: 14 },
  tekstiLight: { color: "#5B21B6" },
});
