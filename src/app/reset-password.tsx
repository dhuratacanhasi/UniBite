import { useCallback, useEffect, useState } from "react";
import {
  Alert,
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
import * as Linking from "expo-linking";
import { useURL } from "expo-linking";

import { ButoniGjuhes } from "@/components/ButoniGjuhes";
import { ButoniTema } from "@/components/ButoniTema";
import { useModaliteti, useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { RREGULLAT_FJALEKALIMIT, validoFjalekalimin } from "@/lib/fjalekalimi";
import { dil, perditesoFjalekalimin } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";

function nxoTokenet(lidhja: string): { access_token: string; refresh_token: string } | null {
  const pjesa = lidhja.includes("#") ? lidhja.split("#")[1] : lidhja.split("?")[1];
  if (!pjesa) return null;
  const parametrat = new URLSearchParams(pjesa);
  const access_token = parametrat.get("access_token");
  const refresh_token = parametrat.get("refresh_token");
  return access_token && refresh_token ? { access_token, refresh_token } : null;
}

// Ekrani ku përdoruesi vendos fjalëkalimin e ri pasi ka hapur lidhjen "Forgot password?".
export default function ResetPassword() {
  const { t } = useGjuha();
  const tema = useTema();
  const { modalitetiAktiv } = useModaliteti();
  const url = useURL();
  const [fjalekalimi, setFjalekalimi] = useState("");
  const [konfirmimi, setKonfirmimi] = useState("");
  const [shfaq, setShfaq] = useState(false);
  const [sesioniGati, setSesioniGati] = useState(false);
  const [mesazhi, setMesazhi] = useState<{ tekst: string; gabim: boolean } | null>(null);
  const [duke, setDuke] = useState(false);

  const trajtoLidhjen = useCallback(async (lidhja: string | null) => {
    if (!lidhja) return;
    const tokenet = nxoTokenet(lidhja);
    if (!tokenet) return;
    const { error } = await supabase.auth.setSession(tokenet);
    if (!error) setSesioniGati(true);
  }, []);

  useEffect(() => {
    let aktiv = true;
    void (async () => {
      const fillestar = await Linking.getInitialURL();
      if (aktiv) await trajtoLidhjen(fillestar);
      const { data } = await supabase.auth.getSession();
      if (aktiv && data.session) setSesioniGati(true);
    })();
    const abonimi = Linking.addEventListener("url", ({ url: lidhja }) => {
      void trajtoLidhjen(lidhja);
    });
    return () => {
      aktiv = false;
      abonimi.remove();
    };
  }, [trajtoLidhjen]);

  useEffect(() => {
    void trajtoLidhjen(url);
  }, [url, trajtoLidhjen]);

  async function ruaj() {
    const gabimPass = validoFjalekalimin(fjalekalimi);
    if (gabimPass) {
      setMesazhi({
        tekst: t("Fjalëkalimi nuk plotëson kërkesën: {rregulli}.", { rregulli: t(gabimPass) }),
        gabim: true,
      });
      return;
    }
    if (fjalekalimi !== konfirmimi) {
      setMesazhi({ tekst: t("Fjalëkalimet nuk përputhen."), gabim: true });
      return;
    }
    setDuke(true);
    setMesazhi(null);
    try {
      await perditesoFjalekalimin(fjalekalimi);
      await dil();
      Alert.alert(t("Sukses"), t("Fjalëkalimi u ndryshua. Hyni me fjalëkalimin e ri."), [
        { text: "OK", onPress: () => router.replace("/hyrja" as Href) },
      ]);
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
            <Text style={[styles.titulli, { color: tema.tekst }]}>{t("Fjalëkalim i ri")}</Text>
            {!sesioniGati ? (
              <Text style={[styles.nentitulli, { color: tema.tekstDytësor }]}>
                {t("Hapni lidhjen e dërguar në email për të vendosur fjalëkalimin e ri.")}
              </Text>
            ) : null}

            <TextInput
              style={[styles.fusha, { borderColor: tema.kufi, backgroundColor: tema.sfond, color: tema.tekst }]}
              placeholder={t("Fjalëkalimi i ri")}
              placeholderTextColor={tema.tekstDytësor}
              value={fjalekalimi}
              onChangeText={setFjalekalimi}
              secureTextEntry={!shfaq}
              autoComplete="new-password"
            />
            <TextInput
              style={[styles.fusha, { borderColor: tema.kufi, backgroundColor: tema.sfond, color: tema.tekst }]}
              placeholder={t("Përsërit fjalëkalimin")}
              placeholderTextColor={tema.tekstDytësor}
              value={konfirmimi}
              onChangeText={setKonfirmimi}
              secureTextEntry={!shfaq}
              autoComplete="new-password"
            />
            <Pressable onPress={() => setShfaq((v) => !v)} accessibilityRole="button">
              <Text style={[styles.lidhja, { color: tema.kryesor }]}>
                {t(shfaq ? "Fshih fjalëkalimin" : "Shfaq fjalëkalimin")}
              </Text>
            </Pressable>

            <View style={styles.rregullat}>
              {RREGULLAT_FJALEKALIMIT.map((rregulli) => {
                const plotesuar = rregulli.test(fjalekalimi);
                return (
                  <Text key={rregulli.id} style={[styles.rregulli, { color: plotesuar ? "#15803D" : tema.tekstDytësor }]}>
                    {plotesuar ? "✓ " : "○ "}
                    {t(rregulli.tekst)}
                  </Text>
                );
              })}
            </View>

            {mesazhi ? (
              <Text style={mesazhi.gabim ? styles.gabimi : [styles.info, { color: tema.kryesor }]}>
                {mesazhi.tekst}
              </Text>
            ) : null}

            <Pressable
              style={[styles.buton, { backgroundColor: tema.kryesor }, duke && styles.duke]}
              onPress={() => void ruaj()}
              disabled={duke}
              accessibilityRole="button"
            >
              <Text style={[styles.butonTeksti, modalitetiAktiv === "dark" && { color: "#2E1065" }]}>
                {duke ? t("Prisni…") : t("Ruaj fjalëkalimin")}
              </Text>
            </Pressable>

            <Pressable onPress={() => router.replace("/hyrja" as Href)} accessibilityRole="link">
              <Text style={[styles.lidhja, { color: tema.kryesor, textAlign: "center" }]}>
                {t("Kthehu te hyrja")}
              </Text>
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
  karta: { borderRadius: 26, padding: 22, gap: 10 },
  titulli: { fontSize: 22, fontWeight: "800" },
  nentitulli: { fontSize: 14 },
  fusha: { padding: 14, fontSize: 16, borderRadius: 14, borderWidth: 1 },
  rregullat: { gap: 3 },
  rregulli: { fontSize: 12 },
  gabimi: { color: "#B3261E", fontSize: 14 },
  info: { fontSize: 14 },
  buton: { padding: 15, borderRadius: 14, alignItems: "center", marginTop: 4 },
  butonTeksti: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  lidhja: { fontSize: 14, fontWeight: "700" },
  duke: { opacity: 0.6 },
});
