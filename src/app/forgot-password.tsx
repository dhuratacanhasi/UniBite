import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Href, router } from "expo-router";

import { ButoniGjuhes } from "@/components/ButoniGjuhes";
import { ButoniTema } from "@/components/ButoniTema";
import { useModaliteti, useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { dergoEmailRikuperimi } from "@/lib/sesioni";

// Kërkesë për rikuperim të fjalëkalimit me email (Supabase Auth → unibite://reset-password).
export default function ForgotPassword() {
  const { t } = useGjuha();
  const tema = useTema();
  const { modalitetiAktiv } = useModaliteti();
  const [email, setEmail] = useState("");
  const [mesazhi, setMesazhi] = useState<{ tekst: string; gabim: boolean } | null>(null);
  const [duke, setDuke] = useState(false);

  async function dergo() {
    const e = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) {
      setMesazhi({ tekst: t("Shkruani një email të vlefshëm."), gabim: true });
      return;
    }
    setDuke(true);
    setMesazhi(null);
    try {
      await dergoEmailRikuperimi(e);
      setMesazhi({
        tekst: t(
          "Kemi dërguar një email për rikuperim. Hapni lidhjen nga email-i për të vendosur fjalëkalimin e ri."
        ),
        gabim: false,
      });
    } catch (err) {
      setMesazhi({ tekst: (err as Error).message, gabim: true });
    } finally {
      setDuke(false);
    }
  }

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
      <View style={styles.gjuha}>
        <ButoniTema />
        <ButoniGjuhes />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.permbajtja} keyboardShouldPersistTaps="handled">
          <View style={[styles.karta, { backgroundColor: tema.kart }]}>
            <Text style={[styles.titulli, { color: tema.tekst }]}>{t("Rikupero fjalëkalimin")}</Text>
            <Text style={[styles.nentitulli, { color: tema.tekstDytësor }]}>
              {t("Shkruani email-in e llogarisë dhe do t'ju dërgojmë një lidhje për ta ndryshuar.")}
            </Text>

            <TextInput
              style={[styles.fusha, { borderColor: tema.kufi, backgroundColor: tema.sfond, color: tema.tekst }]}
              placeholder={t("Email-i")}
              placeholderTextColor={tema.tekstDytësor}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
            />

            {mesazhi ? (
              <Text style={mesazhi.gabim ? styles.gabimi : [styles.info, { color: tema.kryesor }]}>
                {mesazhi.tekst}
              </Text>
            ) : null}

            <Pressable
              style={[styles.buton, { backgroundColor: tema.kryesor }, duke && styles.duke]}
              onPress={() => void dergo()}
              disabled={duke}
              accessibilityRole="button"
            >
              <Text style={[styles.butonTeksti, modalitetiAktiv === "dark" && { color: "#2E1065" }]}>
                {duke ? t("Prisni…") : t("Dërgo lidhjen")}
              </Text>
            </Pressable>

            <Pressable onPress={() => router.replace("/hyrja" as Href)} accessibilityRole="link">
              <Text style={[styles.lidhja, { color: tema.kryesor }]}>{t("Kthehu te hyrja")}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  ekrani: { flex: 1 },
  flex: { flex: 1 },
  gjuha: { position: "absolute", top: 54, right: 18, zIndex: 10, flexDirection: "row", gap: 8 },
  permbajtja: { flexGrow: 1, justifyContent: "center", padding: 22, paddingTop: 70, paddingBottom: 40 },
  karta: { borderRadius: 26, padding: 22, gap: 12 },
  titulli: { fontSize: 22, fontWeight: "800" },
  nentitulli: { fontSize: 14 },
  fusha: { padding: 14, fontSize: 16, borderRadius: 14, borderWidth: 1 },
  gabimi: { color: "#B3261E", fontSize: 14 },
  info: { fontSize: 14 },
  buton: { padding: 15, borderRadius: 14, alignItems: "center" },
  butonTeksti: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  lidhja: { fontSize: 14, fontWeight: "800", textAlign: "center", marginTop: 4 },
  duke: { opacity: 0.6 },
});
