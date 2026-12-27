import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Image,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Href, router } from "expo-router";

import { ButoniGjuhes } from "@/components/ButoniGjuhes";
import { ButoniTema } from "@/components/ButoniTema";
import { useTema, useModaliteti } from "@/context/TemaContext";
import { useVizitori } from "@/context/VizitoriContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { hyr } from "@/lib/sesioni";

// Ekrani i hyrjes. Pas hyrjes nuk ka router.push: roja në _layout.tsx e çon vetë te lista.
export default function Hyrja() {
  const { hyjSiVizitor } = useVizitori();
  const { t } = useGjuha();
  const tema = useTema();
  const { modalitetiAktiv } = useModaliteti();
  const [email, setEmail] = useState("");
  const [fjalekalimi, setFjalekalimi] = useState("");
  const [mesazhi, setMesazhi] = useState<{ tekst: string; gabim: boolean } | null>(null);
  const [duke, setDuke] = useState(false);

  // #region veprimi
  async function vepro() {
    if (!email.trim() || !fjalekalimi)
      return setMesazhi({ tekst: t("Shkruani email-in dhe fjalëkalimin."), gabim: true });

    setDuke(true);
    setMesazhi(null);
    try {
      await hyr(email.trim(), fjalekalimi);
    } catch (e) {
      setMesazhi({ tekst: (e as Error).message, gabim: true });
    } finally {
      setDuke(false);
    }
  }
  // #endregion

  return (
    <LinearGradient
      colors={
        modalitetiAktiv === "dark"
          ? ["#15121D", "#211C2B", "#35245A"]
          : ["#4C1D95", "#7C3AED", "#A78BFA"]
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.ekrani}
    >
      <View pointerEvents="none" style={[styles.rrethi, styles.rrethiNje]} />
      <View pointerEvents="none" style={[styles.rrethi, styles.rrethiDy]} />

      <View style={styles.gjuha}>
        <ButoniTema />
        <ButoniGjuhes />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.permutja}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.marka}>
            <Image
              source={require("../../assets/images/unibite-logo.png")}
              style={[styles.logoPlote, modalitetiAktiv === "light" && { tintColor: "#FFFFFF" }]}
              resizeMode="contain"
              accessibilityLabel="UniBite"
            />
            <Text style={styles.nentitulli}>{t("Ushqimi i kampusit, një porosi larg.")}</Text>
          </View>

          <View style={[styles.karta, { backgroundColor: tema.kart, shadowColor: tema.tekst }]}>
            <Text style={[styles.kartaTitulli, { color: tema.tekst }]}>{t("Mirë se vini")}</Text>
            <Text style={[styles.kartaNentitulli, { color: tema.tekstDytësor }]}>
              {t("Hyni me email-in dhe fjalëkalimin.")}
            </Text>

            <TextInput
              style={[
                styles.fusha,
                { borderColor: tema.kufi, backgroundColor: tema.sfond, color: tema.tekst },
              ]}
              placeholder={t("Email-i")}
              placeholderTextColor={tema.tekstDytësor}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
            />
            <TextInput
              style={[
                styles.fusha,
                { borderColor: tema.kufi, backgroundColor: tema.sfond, color: tema.tekst },
              ]}
              placeholder={t("Fjalëkalimi")}
              placeholderTextColor={tema.tekstDytësor}
              value={fjalekalimi}
              onChangeText={setFjalekalimi}
              secureTextEntry
              autoComplete="password"
            />

            {mesazhi ? (
              <Text
                style={
                  mesazhi.gabim ? styles.gabimi : [styles.info, { color: tema.tekstDytësor }]
                }
              >
                {mesazhi.tekst}
              </Text>
            ) : null}

            <Pressable
              onPress={() => router.push("/forgot-password" as Href)}
              accessibilityRole="link"
              style={styles.forgotRreshti}
            >
              <Text style={[styles.forgotTekst, { color: tema.kryesor }]}>
                {t("Harrove fjalëkalimin?")}
              </Text>
            </Pressable>

            <Pressable
              style={[styles.butoni, { backgroundColor: tema.kryesor }, duke && styles.duke]}
              onPress={vepro}
              disabled={duke}
              accessibilityRole="button"
            >
              <Text style={[styles.butoniTekst, modalitetiAktiv === "dark" && { color: "#2E1065" }]}>
                {duke ? t("Prisni…") : t("Hyr")}
              </Text>
            </Pressable>

            <View style={styles.lidhjaRreshti}>
              <Text style={{ color: tema.tekstDytësor }}>{t("Nuk ke llogari?")}</Text>
              <Pressable onPress={() => router.push("/regjistrimi" as Href)} accessibilityRole="link">
                <Text style={[styles.lidhja, { color: tema.kryesor }]}>{t("Krijo llogari")}</Text>
              </Pressable>
            </View>

            <View style={styles.ndaresi}>
              <View style={styles.vija} />
              <Text style={[styles.ose, { color: tema.tekstDytësor }]}>{t("ose")}</Text>
              <View style={styles.vija} />
            </View>

            <Pressable
              style={[styles.vizitor, { backgroundColor: tema.kryesorSfond }, duke && styles.duke]}
              onPress={hyjSiVizitor}
              disabled={duke}
              accessibilityRole="button"
            >
              <Text style={[styles.vizitorTekst, { color: tema.kryesor }]}>{t("Vazhdo si vizitor")}</Text>
            </Pressable>
            <Text style={[styles.vizitorShpjegim, { color: tema.tekstDytësor }]}>
              {t("Shfletoni restorantet pa llogari. Për të porositur, do t'ju kërkohet të hyni.")}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  ekrani: { flex: 1 },
  flex: { flex: 1 },
  gjuha: { position: "absolute", top: 54, right: 18, zIndex: 10, flexDirection: "row", alignItems: "center", gap: 8 },
  rrethi: { position: "absolute", borderRadius: 999, backgroundColor: "#ffffff" },
  rrethiNje: { width: 260, height: 260, top: -80, right: -70, opacity: 0.1 },
  rrethiDy: { width: 180, height: 180, bottom: 40, left: -60, opacity: 0.08 },
  permutja: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 22,
    paddingTop: 70,
    paddingBottom: 40,
    gap: 26,
  },
  marka: { alignItems: "center", gap: 8 },
  logoPlote: {
    width: 230,
    height: 214,
  },
  nentitulli: { fontSize: 15, color: "#EDE9FE" },
  karta: {
    backgroundColor: "#ffffff",
    borderRadius: 26,
    padding: 22,
    gap: 12,
    shadowColor: "#2E1065",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
  },
  kartaTitulli: { fontSize: 22, fontWeight: "800", color: "#2E1065" },
  kartaNentitulli: { fontSize: 14, color: "#6D28D9", marginBottom: 2 },
  fusha: {
    padding: 14,
    fontSize: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DDD6FE",
    backgroundColor: "#F6F4FF",
    color: "#2E1065",
  },
  gabimi: { color: "#b3261e", fontSize: 14 },
  info: { color: "#5B21B6", fontSize: 14 },
  butoni: { marginTop: 4, padding: 15, borderRadius: 14, backgroundColor: "#7C3AED", alignItems: "center" },
  butoniTekst: { color: "#ffffff", fontWeight: "700", fontSize: 16 },
  lidhjaRreshti: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5 },
  lidhja: { fontSize: 14, fontWeight: "800" },
  forgotRreshti: { alignSelf: "flex-end", marginTop: -4 },
  forgotTekst: { fontSize: 13, fontWeight: "700" },
  ndaresi: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 2 },
  vija: { flex: 1, height: 1, backgroundColor: "#DDD6FE" },
  ose: { color: "#8B7AB8", fontSize: 13 },
  vizitor: { padding: 14, borderRadius: 14, backgroundColor: "#EDE9FE", alignItems: "center" },
  vizitorTekst: { color: "#5B21B6", fontWeight: "700", fontSize: 16 },
  vizitorShpjegim: { color: "#6D28D9", fontSize: 12, textAlign: "center" },
  duke: { opacity: 0.6 },
});
