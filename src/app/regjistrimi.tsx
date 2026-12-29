import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Image,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SymbolView } from "expo-symbols";
import { router } from "expo-router";

import { ButoniGjuhes } from "@/components/ButoniGjuhes";
import { ButoniTema } from "@/components/ButoniTema";
import { useModaliteti, useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { RREGULLAT_FJALEKALIMIT, validoFjalekalimin } from "@/lib/fjalekalimi";
import { krijoLlogari } from "@/lib/sesioni";
import type { University } from "@/types";

const UNIVERSITETET: { id: University; emer: string; domeni: string }[] = [
  { id: "umib", emer: 'Universiteti "Isa Boletini" – Mitrovicë', domeni: "@umib.net" },
  { id: "ibcmitrovica", emer: "IBCM – Mitrovicë", domeni: "@ibcmitrovica.eu" },
];

export default function Regjistrimi() {
  const { t } = useGjuha();
  const tema = useTema();
  const { modalitetiAktiv } = useModaliteti();
  const [universiteti, setUniversiteti] = useState<University | null>(null);
  const [email, setEmail] = useState("");
  const [fjalekalimi, setFjalekalimi] = useState("");
  const [shfaqFjalekalimin, setShfaqFjalekalimin] = useState(false);
  const [mesazhi, setMesazhi] = useState<{ tekst: string; gabim: boolean } | null>(null);
  const [duke, setDuke] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const contentRef = useRef<ComponentRef<typeof View>>(null);
  const emailRef = useRef<ComponentRef<typeof View>>(null);
  const passwordRef = useRef<ComponentRef<typeof View>>(null);
  const activeField = useRef<"email" | "password" | null>(null);
  const viewportHeight = useRef(0);
  const scrollOffset = useRef(0);
  const keyboardOpen = useRef(false);
  const frame = useRef<number | null>(null);

  const revealField = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const field = activeField.current === "email" ? emailRef.current
        : activeField.current === "password" ? passwordRef.current : null;
      if (!field || !contentRef.current || !keyboardOpen.current || !viewportHeight.current) return;
      field.measureLayout(contentRef.current, (_x, y, _width, height) => {
        if (!keyboardOpen.current) return;
        const top = scrollOffset.current;
        const bottom = top + viewportHeight.current;
        if (y + height + 20 > bottom) {
          scrollRef.current?.scrollTo({ y: Math.max(0, y + height + 20 - viewportHeight.current), animated: true });
        } else if (y - 20 < top) {
          scrollRef.current?.scrollTo({ y: Math.max(0, y - 20), animated: true });
        }
      });
    });
  }, []);

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => { keyboardOpen.current = true; revealField(); });
    const hide = Keyboard.addListener("keyboardDidHide", () => {
      keyboardOpen.current = false;
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
    return () => {
      show.remove();
      hide.remove();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [revealField]);

  async function regjistrohu() {
    if (!universiteti) {
      setMesazhi({ tekst: t("Zgjidh universitetin."), gabim: true });
      return;
    }
    if (!email.trim() || !fjalekalimi) {
      setMesazhi({ tekst: t("Shkruani email-in dhe fjalëkalimin."), gabim: true });
      return;
    }
    const gabimPass = validoFjalekalimin(fjalekalimi);
    if (gabimPass) {
      setMesazhi({
        tekst: t("Fjalëkalimi nuk plotëson kërkesën: {rregulli}.", {
          rregulli: t(gabimPass),
        }),
        gabim: true,
      });
      return;
    }

    setDuke(true);
    setMesazhi(null);
    try {
      const rezultati = await krijoLlogari(email.trim(), fjalekalimi, universiteti);
      if (rezultati === "konfirmo") {
        setMesazhi({
          tekst: t("Llogaria u krijua. Hapni email-in, konfirmojeni, pastaj hyni."),
          gabim: false,
        });
      }
    } catch (e) {
      setMesazhi({ tekst: (e as Error).message, gabim: true });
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

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.permbajtja}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          onLayout={(event) => {
            viewportHeight.current = event.nativeEvent.layout.height;
            if (keyboardOpen.current) revealField();
          }}
          onScroll={(event) => { scrollOffset.current = event.nativeEvent.contentOffset.y; }}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          <View ref={contentRef} collapsable={false} style={styles.content}>
          <View style={styles.marka}>
            <Image
              source={require("../../assets/images/unibite-logo.png")}
              style={[styles.logoPlote, modalitetiAktiv === "light" && { tintColor: "#FFFFFF" }]}
              resizeMode="contain"
              accessibilityLabel="UniBite"
            />
          </View>

          <View style={[styles.karta, { backgroundColor: tema.kart, shadowColor: tema.tekst }]}>
            <Text style={[styles.kartaTitulli, { color: tema.tekst }]}>{t("Krijo llogari")}</Text>
            <Text style={[styles.nentitulli, { color: tema.tekstDytësor }]}>
              {t("Regjistrohu me email-in e universitetit.")}
            </Text>

            <Text style={[styles.label, { color: tema.tekst }]}>{t("Universiteti *")}</Text>
            <View style={styles.universitetet}>
              {UNIVERSITETET.map((opsioni) => {
                const zgjedhur = universiteti === opsioni.id;
                return (
                  <Pressable
                    key={opsioni.id}
                    style={[
                      styles.uniOpsion,
                      { borderColor: tema.kufi, backgroundColor: tema.sfond },
                      zgjedhur && {
                        borderColor: tema.kryesor,
                        backgroundColor: tema.kryesorSfond,
                      },
                    ]}
                    onPress={() => setUniversiteti(opsioni.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: zgjedhur }}
                  >
                    <Text style={[styles.uniEmri, { color: zgjedhur ? tema.kryesor : tema.tekst }]}>
                      {t(opsioni.emer)}
                    </Text>
                    <Text style={[styles.uniDomeni, { color: tema.tekstDytësor }]}>
                      {opsioni.domeni}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View ref={emailRef} collapsable={false}>
            <TextInput
              style={[styles.fusha, { borderColor: tema.kufi, backgroundColor: tema.sfond, color: tema.tekst }]}
              placeholder={t("Email-i")}
              placeholderTextColor={tema.tekstDytësor}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              onFocus={() => { activeField.current = "email"; revealField(); }}
            />
            </View>
            <View ref={passwordRef} collapsable={false} style={[styles.passwordField, { borderColor: tema.kufi, backgroundColor: tema.sfond }]}>
            <TextInput
              style={[styles.passwordInput, { color: tema.tekst }]}
              placeholder={t("Fjalëkalimi")}
              placeholderTextColor={tema.tekstDytësor}
              value={fjalekalimi}
              onChangeText={setFjalekalimi}
              secureTextEntry={!shfaqFjalekalimin}
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect={false}
              onFocus={() => { activeField.current = "password"; revealField(); }}
            />
            <Pressable
              onPress={() => setShfaqFjalekalimin((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={t(shfaqFjalekalimin ? "Fshih fjalëkalimin" : "Shfaq fjalëkalimin")}
              accessibilityState={{ selected: shfaqFjalekalimin }}
              hitSlop={4}
              style={styles.eyeButton}
            >
              <SymbolView
                name={{ ios: shfaqFjalekalimin ? "eye.slash" : "eye", android: shfaqFjalekalimin ? "visibility_off" : "visibility", web: shfaqFjalekalimin ? "visibility_off" : "visibility" }}
                size={22}
                tintColor={tema.tekstDytësor}
                accessible={false}
              />
            </Pressable>
            </View>

            <View style={styles.rregullat}>
              <Text style={[styles.rregullatTitulli, { color: tema.tekstDytësor }]}>
                {t("Fjalëkalimi duhet të përmbajë:")}
              </Text>
              {RREGULLAT_FJALEKALIMIT.map((rregulli) => {
                const plotesuar = rregulli.test(fjalekalimi);
                return (
                  <Text
                    key={rregulli.id}
                    style={[styles.rregulli, { color: plotesuar ? "#15803D" : tema.tekstDytësor }]}
                  >
                    {plotesuar ? "✓ " : "○ "}
                    {t(rregulli.tekst)}
                  </Text>
                );
              })}
            </View>

            {mesazhi ? (
              <Text style={mesazhi.gabim ? styles.gabimi : { color: tema.tekstDytësor }}>
                {mesazhi.tekst}
              </Text>
            ) : null}

            <Pressable
              style={[styles.buton, { backgroundColor: tema.kryesor }, duke && styles.duke]}
              onPress={regjistrohu}
              disabled={duke}
              accessibilityRole="button"
            >
              <Text style={[styles.butonTeksti, modalitetiAktiv === "dark" && { color: "#2E1065" }]}>
                {duke ? t("Prisni…") : t("Krijo llogari")}
              </Text>
            </Pressable>

            <View style={styles.lidhjaRreshti}>
              <Text style={{ color: tema.tekstDytësor }}>{t("Ke llogari?")}</Text>
              <Pressable onPress={() => router.replace("/hyrja")} accessibilityRole="link">
                <Text style={[styles.lidhja, { color: tema.kryesor }]}>{t("Hyr")}</Text>
              </Pressable>
            </View>
          </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  ekrani: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", gap: 26 },
  passwordField: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 14 },
  passwordInput: { flex: 1, padding: 14, fontSize: 16 },
  eyeButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center", marginRight: 4 },
  gjuha: {
    position: "absolute",
    top: 54,
    right: 18,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  permbajtja: { flexGrow: 1, padding: 22, paddingTop: 70, paddingBottom: 40 },
  marka: { alignItems: "center", gap: 8 },
  logoPlote: {
    width: 230,
    height: 214,
  },
  karta: {
    borderRadius: 26,
    padding: 22,
    gap: 12,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
  },
  kartaTitulli: { fontSize: 22, fontWeight: "800" },
  nentitulli: { fontSize: 14, marginTop: -8, marginBottom: 2 },
  label: { fontSize: 14, fontWeight: "700", marginBottom: -4 },
  universitetet: { gap: 8 },
  uniOpsion: { borderWidth: 1, borderRadius: 14, padding: 12 },
  uniEmri: { fontSize: 14, fontWeight: "700" },
  uniDomeni: { fontSize: 12, marginTop: 2 },
  fusha: { padding: 14, fontSize: 16, borderRadius: 14, borderWidth: 1 },
  gabimi: { color: "#B3261E", fontSize: 14 },
  buton: { marginTop: 4, padding: 15, borderRadius: 14, alignItems: "center" },
  butonTeksti: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  lidhjaRreshti: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5 },
  lidhja: { fontSize: 14, fontWeight: "800" },
  rregullat: { gap: 3, marginTop: -4 },
  rregullatTitulli: { fontSize: 12, fontWeight: "700", marginBottom: 2 },
  rregulli: { fontSize: 12 },
  duke: { opacity: 0.6 },
});
