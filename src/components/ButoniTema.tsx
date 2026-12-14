import { Pressable, StyleSheet, Text, View } from "react-native";
import { useModaliteti } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";

// Zgjedhësi i temës në navbar, me të dy modalitetet gjithmonë të dukshme.
export function ButoniTema() {
  const { modaliteti, caktoModalitetin } = useModaliteti();
  const { t } = useGjuha();
  const neDark = modaliteti === "dark";

  return (
    <View style={[styles.kapsula, neDark && styles.kapsulaDark]} accessibilityRole="toolbar">
      <Pressable
        onPress={() => caktoModalitetin("light")}
        accessibilityRole="button"
        accessibilityLabel={t("Light")}
        accessibilityState={{ selected: !neDark }}
        hitSlop={5}
        style={[styles.opsioni, !neDark && styles.opsioniAktivLight]}
      >
        <Text style={[styles.dielli, !neDark && styles.ikonaAktive]}>☼</Text>
      </Pressable>
      <Pressable
        onPress={() => caktoModalitetin("dark")}
        accessibilityRole="button"
        accessibilityLabel={t("Dark")}
        accessibilityState={{ selected: neDark }}
        hitSlop={5}
        style={[styles.opsioni, neDark && styles.opsioniAktivDark]}
      >
        <Text style={[styles.hena, neDark && styles.ikonaAktive]}>☾</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  kapsula: {
    flexDirection: "row",
    alignItems: "center",
    width: 78,
    height: 38,
    padding: 4,
    borderRadius: 22,
    backgroundColor: "#17212B",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
  },
  kapsulaDark: { backgroundColor: "#111A23" },
  opsioni: {
    flex: 1,
    height: 30,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  opsioniAktivLight: { backgroundColor: "#FFFFFF" },
  opsioniAktivDark: { backgroundColor: "#FFFFFF" },
  dielli: { color: "#F5B700", fontSize: 22, lineHeight: 25 },
  hena: { color: "#CBD5E1", fontSize: 21, lineHeight: 25 },
  ikonaAktive: { color: "#17212B" },
});
