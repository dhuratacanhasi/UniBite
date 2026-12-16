import { Pressable, StyleSheet, Text, View } from "react-native";
import { useModaliteti, useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";

// Zgjedhësi i temës në navbar, me të dy modalitetet gjithmonë të dukshme.
export function ButoniTema() {
  const { modaliteti, modalitetiAktiv, caktoModalitetin } = useModaliteti();
  const tema = useTema();
  const { t } = useGjuha();
  const opsionet = [
    { id: "light" as const, ikona: "☼", etiketa: t("Light"), ngjyra: "#F5B700" },
    { id: "dark" as const, ikona: "☾", etiketa: t("Dark"), ngjyra: "#F5F3FF" },
    { id: "system" as const, ikona: "◐", etiketa: t("Sipas pajisjes"), ngjyra: "#F5F3FF" },
  ];

  return (
    <View
      style={[
        styles.kapsula,
        {
          backgroundColor: modalitetiAktiv === "light" ? "#F3E8FF" : "rgba(255,255,255,0.14)",
          borderColor: modalitetiAktiv === "light" ? "#DDD6FE" : "rgba(255,255,255,0.55)",
        },
      ]}
      accessibilityRole="toolbar"
    >
      {opsionet.map((opsioni) => {
        const aktiv = modaliteti === opsioni.id;
        return (
          <Pressable
            key={opsioni.id}
            onPress={() => caktoModalitetin(opsioni.id)}
            accessibilityRole="button"
            accessibilityLabel={opsioni.etiketa}
            accessibilityState={{ selected: aktiv }}
            hitSlop={5}
            style={[styles.opsioni, aktiv && { backgroundColor: modalitetiAktiv === "light" ? "#7C3AED" : "#FFFFFF" }]}
          >
            <Text
              style={[
                styles.ikona,
                {
                  color: aktiv
                      ? modalitetiAktiv === "light"
                      ? "#FFFFFF"
                      : "#5B21B6"
                    : modalitetiAktiv === "light"
                      ? tema.tekstDytësor
                      : opsioni.ngjyra,
                },
              ]}
            >
              {opsioni.ikona}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  kapsula: {
    flexDirection: "row",
    alignItems: "center",
    width: 78,
    height: 32,
    padding: 3,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.65)",
  },
  opsioni: {
    flex: 1,
    height: 24,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  opsioniAktiv: { backgroundColor: "#FFFFFF" },
  ikona: { fontSize: 16, lineHeight: 20 },
});
