import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { ZgjedhesiGjuhes } from "@/components/ButoniGjuhes";
import { Ikona } from "@/components/Ikona";
import { PRAGU_KUPONIT, useBesnikeria } from "@/context/BesnikeriaContext";
import { useCart } from "@/context/CartContext";
import { useLokacioni } from "@/context/LokacioniContext";
import { useTema } from "@/context/TemaContext";
import { useVizitori } from "@/context/VizitoriContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { plotesoRestorantin } from "@/lib/katalogu";
import { gjendjaBoshRestorantet } from "@/lib/gjendja";
import { PeriudhaModal } from "@/components/PeriudhaModal";
import { dil, useSesioni } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";
import { Restaurant } from "@/types";

export default function Profili() {
  const { perdoruesi } = useSesioni();
  const { eshteVizitor, dilSiVizitor } = useVizitori();
  const { itemCount } = useCart();
  const { porosite, progresi, kuponat } = useBesnikeria();
  const { qytetiLlogarise } = useLokacioni();
  const tema = useTema();
  const { t } = useGjuha();
  const [restorantet, setRestorantet] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [dukeDale, setDukeDale] = useState(false);
  const [dukeFshire, setDukeFshire] = useState<string | null>(null);
  const [menaxhoRestorantin, setMenaxhoRestorantin] = useState<Restaurant | null>(null);

  const iniciali = (perdoruesi?.email ?? "?").charAt(0).toUpperCase();
  const mundTeShoheRestorantet = perdoruesi?.role === "restaurant_owner" || perdoruesi?.role === "admin";

  useFocusEffect(
    useCallback(() => {
      let aktiv = true;

      async function lexoRestorantet() {
        if (!perdoruesi || (perdoruesi.role !== "restaurant_owner" && perdoruesi.role !== "admin")) {
          setRestorantet([]);
          setLoading(false);
          return;
        }

        setLoading(true);
        const { data } = await supabase
          .from("restaurants")
          .select("*")
          .eq("pronari_id", perdoruesi.id)
          .order("created_at", { ascending: false });

        if (aktiv) {
          setRestorantet((data || []).map(plotesoRestorantin));
          setLoading(false);
        }
      }

      lexoRestorantet();
      return () => {
        aktiv = false;
      };
    }, [perdoruesi])
  );

  async function dale() {
    Alert.alert(t("Dil nga llogaria"), t("A jeni i sigurt qÃ« dÃ«shironi tÃ« dilni?"), [
      { text: t("Anulo"), style: "cancel" },
      {
        text: t("Dil"),
        style: "destructive",
        onPress: async () => {
          setDukeDale(true);
          try {
            await dil();
            dilSiVizitor();
          } catch (e) {
            setDukeDale(false);
            Alert.alert(t("Dalja nuk u krye"), (e as Error).message);
          }
        },
      },
    ]);
  }

  function fshiRestorantin(r: Restaurant) {
    if (!perdoruesi) return;
    const emri = r.name_sq || r.name;

    Alert.alert(
      t("Fshi restorantin"),
      t('A jeni i sigurt qÃ« dÃ«shironi tÃ« fshini "{emri}"? Ky veprim nuk kthehet.', { emri }),
      [
        { text: t("Anulo"), style: "cancel" },
        {
          text: t("Fshi"),
          style: "destructive",
          onPress: async () => {
            setDukeFshire(r.id);
            try {
              // FshijmÃ« mÃ« parÃ« artikujt e menusÃ«, pastaj restorantin.
              await supabase.from("menu_items").delete().eq("restaurant_id", r.id);
              const { error } = await supabase
                .from("restaurants")
                .delete()
                .eq("id", r.id)
                .eq("pronari_id", perdoruesi.id);

              if (error) {
                Alert.alert(
                  t("Nuk u fshi"),
                  `${error.message}${t("\n\nPÃ«r tÃ« lejuar fshirjen, ekzekuto skedarin supabase/j6-fshirja.sql nÃ« Supabase â†’ SQL Editor.")}`
                );
                return;
              }

              setRestorantet((lista) => lista.filter((x) => x.id !== r.id));
            } catch (e) {
              Alert.alert(t("Gabim"), (e as Error).message);
            } finally {
              setDukeFshire(null);
            }
          },
        },
      ]
    );
  }

  function hapPeriudhen(r: Restaurant) {
    setMenaxhoRestorantin(r);
  }

  // Vizitori nuk ka llogari: i ofrojmÃ« hyrjen.
  if (!perdoruesi) {
    return (
      <View style={[styles.qendra, { backgroundColor: tema.sfond }]}>
        <Text style={styles.figura}>ðŸ‘¤</Text>
        <Text style={[styles.paLLogariTitulli, { color: tema.tekst }]}>{t("Nuk jeni i kyÃ§ur")}</Text>
        <Text style={[styles.paLLogariTeksti, { color: tema.tekstDytÃ«sor }]}>
          {t("Hyni ose krijoni llogari pÃ«r tÃ« parÃ« profilin dhe restorantet tuaja.")}
        </Text>
        <TouchableOpacity style={[styles.butoni, { backgroundColor: tema.kryesor }]} onPress={dilSiVizitor}>
          <Text style={styles.butoniTeksti}>{t("Hyr / Krijo llogari")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const boshRestorantet = gjendjaBoshRestorantet();

  return (
    <ScrollView
      style={{ backgroundColor: tema.sfond }}
      contentContainerStyle={styles.percaktimi}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={["#7C3AED", "#5B21B6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.koka}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarTeksti}>{iniciali}</Text>
        </View>
        <Text style={styles.email}>{perdoruesi.email}</Text>
        <Text style={styles.anetari}>{t("AnÃ«tar i UniBite")}</Text>
        {eshteVizitor ? <Text style={styles.vizitorShenim}>{t("Po shfletoni si vizitor")}</Text> : null}
      </LinearGradient>

      <View style={styles.statistika}>
        <View style={[styles.statistikaKarta, { backgroundColor: tema.kart }]}>
          <Ikona lloji="shporta" velicina={22} boja={tema.kryesor} />
          <Text style={[styles.statistikaVlera, { color: tema.kryesor }]}>{itemCount}</Text>
          <Text style={[styles.statistikaEmri, { color: tema.tekstDytÃ«sor }]}>{t("nÃ« shportÃ«")}</Text>
        </View>
        <View style={[styles.statistikaKarta, { backgroundColor: tema.kart }]}>
          <Ikona lloji="restoranti" velicina={22} boja={tema.kryesor} />
          <Text style={[styles.statistikaVlera, { color: tema.kryesor }]}>{restorantet.length}</Text>
          <Text style={[styles.statistikaEmri, { color: tema.tekstDytÃ«sor }]}>{t("restorante")}</Text>
        </View>
        <View style={[styles.statistikaKarta, { backgroundColor: tema.kart }]}>
          <Ikona lloji="lokacioni" velicina={22} boja={tema.kryesor} />
          <Text style={[styles.statistikaVlera, { color: tema.kryesor }]} numberOfLines={1}>
            {qytetiLlogarise}
          </Text>
          <Text style={[styles.statistikaEmri, { color: tema.tekstDytÃ«sor }]}>
            {t("qyteti i llogarisÃ«")}
          </Text>
        </View>
      </View>

      <View style={styles.seksioni}>
        <View style={styles.seksioniKoka}>
          <Text style={[styles.seksioniTitulli, { color: tema.tekst }]}>
            {t("Lokacioni i llogarisÃ«")}
          </Text>
          <Ikona lloji="lokacioni" velicina={16} boja={tema.kryesor} />
        </View>
        <Text style={[styles.lokacioniShenim, { color: tema.tekstDytÃ«sor }]}>
          {t("UniBite Ã«shtÃ« dedikuar studentÃ«ve nÃ« MitrovicÃ«.")}
        </Text>
        <View style={[styles.qytetiChip, { borderColor: tema.kryesor, backgroundColor: tema.kryesor }]}>
          <Text style={{ color: tema.butonTekst, fontWeight: "600", fontSize: 13 }}>
            {qytetiLlogarise}
          </Text>
        </View>
      </View>

      <View style={styles.seksioni}>
        <View style={styles.seksioniKoka}>
          <Text style={[styles.seksioniTitulli, { color: tema.tekst }]}>{t("BesnikÃ«ria UniBite")}</Text>
          <Text style={[styles.shtoLink, { color: tema.kryesor }]}>ðŸŽŸï¸</Text>
        </View>

        <View style={[styles.besnikKarta, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
          <View style={styles.besnikRresht}>
            <Text style={[styles.besnikNumri, { color: tema.kryesor }]}>{porosite}</Text>
            <Text style={[styles.besnikTeksti, { color: tema.tekstDytÃ«sor }]}>
              {t("porosi tÃ« pÃ«rfunduara")}
            </Text>
          </View>

          {kuponat.filter((k) => !k.perdorur).length > 0 ? (
            <View style={styles.kuponRresht}>
              <Text style={styles.kuponIkona}>ðŸŽŸï¸</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.kuponTitulli, { color: tema.tekst }]}>
                  {t("{n} kuponÃ« aktivÃ« âˆ’10%", { n: kuponat.filter((k) => !k.perdorur).length })}
                </Text>
                <Text style={[styles.kuponKodi, { color: tema.tekstDytÃ«sor }]}>
                  {kuponat
                    .filter((k) => !k.perdorur)
                    .map((k) => k.kodi)
                    .join(" Â· ")}
                </Text>
              </View>
            </View>
          ) : (
            <>
              <Text style={[styles.kuponKodi, { color: tema.tekstDytÃ«sor }]}>
                {t("{progresi}/{pragu} porosi drejt kuponit tÃ« radhÃ«s âˆ’10%", {
                  progresi,
                  pragu: PRAGU_KUPONIT,
                })}
              </Text>
              <View style={[styles.progresShirit, { backgroundColor: tema.kryesorSfond }]}>
                <View
                  style={[
                    styles.progresMbushe,
                    {
                      width: `${(progresi / PRAGU_KUPONIT) * 100}%`,
                      backgroundColor: tema.kryesor,
                    },
                  ]}
                />
              </View>
            </>
          )}
        </View>
      </View>

      {mundTeShoheRestorantet && (
        <View style={styles.seksioni}>
          <View style={styles.seksioniKoka}>
            <Text style={[styles.seksioniTitulli, { color: tema.tekst }]}>{t("Restorantet e mia")}</Text>
            <TouchableOpacity onPress={() => router.push("/add-restaurant")}>
              <Text style={[styles.shtoLink, { color: tema.kryesor }]}>{t("+ Shto")}</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator color={tema.kryesor} style={{ marginVertical: 24 }} />
          ) : restorantet.length === 0 ? (
            <View style={[styles.bosh, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
              <Ikona lloji="restoranti" velicina={44} boja={tema.kryesor} />
              <Text style={[styles.boshTitulli, { color: tema.tekst }]}>
                {t(boshRestorantet.titulli)}
              </Text>
              <Text style={[styles.boshTeksti, { color: tema.tekstDytÃ«sor }]}>
                {t(boshRestorantet.mesazhi)}
              </Text>
              <TouchableOpacity
                style={[styles.butoni, styles.butoniVogel, { backgroundColor: tema.kryesor }]}
                onPress={() => router.push("/add-restaurant")}
              >
                <Text style={styles.butoniTeksti}>{t(boshRestorantet.veprimi)}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            restorantet.map((r) => (
              <View key={r.id} style={[styles.restorantiRresht, { backgroundColor: tema.kart }]}>
                <TouchableOpacity
                  style={styles.restorantiMaja}
                  onPress={() => router.push(`/restaurant/${r.id}`)}
                  activeOpacity={0.85}
                >
                  {r.image_url ? (
                    <Image source={{ uri: r.image_url }} style={styles.restorantiFoto} resizeMode="cover" />
                  ) : (
                    <View style={[styles.restorantiFoto, styles.restorantiFotoBosh]}>
                      <Ikona lloji="restoranti" velicina={26} boja={tema.kryesor} />
                    </View>
                  )}
                  <View style={styles.restorantiTeksti}>
                    <Text style={[styles.restorantiEmri, { color: tema.tekst }]} numberOfLines={1}>
                      {r.name_sq || r.name}
                    </Text>
                    <Text style={[styles.restorantiMeta, { color: tema.tekstDytÃ«sor }]} numberOfLines={1}>
                      {[r.category, r.city].filter(Boolean).join(" Â· ") || t("Pa kategori")}
                    </Text>
                  </View>
                  <Text style={[styles.shigjeta, { color: tema.kryesor }]}>â€º</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.periudhaButoni}
                  onPress={() => hapPeriudhen(r)}
                  accessibilityLabel={t("Cakto periudhÃ«n joaktive")}
                >
                  <Text style={styles.periudhaTeksti}>{t("Periudha")}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.fshiButoni}
                  onPress={() => fshiRestorantin(r)}
                  disabled={dukeFshire === r.id}
                  accessibilityLabel={t("Fshi restorantin")}
                >
                  <Text style={styles.fshiIkona}>{dukeFshire === r.id ? "â€¦" : "ðŸ—‘ï¸"}</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      )}

      <View style={styles.seksioni}>
        <ZgjedhesiGjuhes />
      </View>

      <View style={[styles.seksioni, styles.rreth]}>
        <View style={styles.seksioniKoka}>
          <Text style={[styles.seksioniTitulli, { color: tema.tekst }]}>{t("Rreth aplikacionit")}</Text>
        </View>
        <Text style={[styles.rrethTeksti, { color: tema.tekstDytÃ«sor }]}>
          UniBite 1.0.0 Â· {t("Zhvilluar nga Dhurata Canhasi dhe Elma Arifi.")}
        </Text>
        <TouchableOpacity
          onPress={() => Linking.openURL("mailto:dhurate.canhasi@umib.net")}
          accessibilityRole="link"
        >
          <Text style={[styles.rrethLidhja, { color: tema.kryesor }]}>dhurate.canhasi@umib.net</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => Linking.openURL("mailto:elma.arifi@umib.net")}
          accessibilityRole="link"
        >
          <Text style={[styles.rrethLidhja, { color: tema.kryesor }]}>elma.arifi@umib.net</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() =>
            Linking.openURL("https://dhuratacanhasi.github.io/UniBite/privacy-policy.html")
          }
          accessibilityRole="link"
        >
          <Text style={[styles.rrethLidhja, { color: tema.kryesor }]}>{t("Politika e privatësisë")}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.dalja, { borderColor: "#FCA5A5" }, dukeDale && styles.duke]}
        onPress={dale}
        disabled={dukeDale}
      >
        <Text style={styles.daljaTeksti}>{dukeDale ? t("Po dilniâ€¦") : t("Dil nga llogaria")}</Text>
      </TouchableOpacity>

      <Text style={[styles.versioni, { color: tema.tekstDytÃ«sor }]}>{t("UniBite Â· versioni 1.0.0")}</Text>

      <PeriudhaModal
        restaurant={menaxhoRestorantin}
        onClose={() => setMenaxhoRestorantin(null)}
        onSaved={(r) => setRestorantet((lista) => lista.map((x) => (x.id === r.id ? r : x)))}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  qendra: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 26,
  },
  figura: {
    fontSize: 54,
    marginBottom: 10,
  },
  paLLogariTitulli: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 6,
  },
  paLLogariTeksti: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  percaktimi: {
    paddingBottom: 36,
  },
  koka: {
    alignItems: "center",
    paddingTop: 28,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarTeksti: {
    fontSize: 38,
    fontWeight: "800",
    color: "#ffffff",
  },
  email: {
    fontSize: 17,
    fontWeight: "800",
    color: "#ffffff",
  },
  anetari: {
    fontSize: 13,
    color: "#DDD6FE",
    marginTop: 3,
  },
  vizitorShenim: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "700",
    color: "#2E1065",
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statistika: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    marginTop: -22,
  },
  statistikaKarta: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    shadowColor: "#2E1065",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statistikaFigura: {
    fontSize: 18,
  },
  statistikaVlera: {
    fontSize: 18,
    fontWeight: "800",
    marginTop: 2,
  },
  statistikaEmri: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 1,
  },
  seksioni: {
    paddingHorizontal: 16,
    marginTop: 24,
    gap: 10,
  },
  seksioniKoka: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  seksioniTitulli: {
    fontSize: 18,
    fontWeight: "800",
  },
  shtoLink: {
    fontSize: 14,
    fontWeight: "700",
  },
  lokacioniShenim: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: -4,
  },
  qytetiChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  bosh: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 6,
  },
  boshFigura: {
    fontSize: 34,
  },
  boshTitulli: {
    fontSize: 16,
    fontWeight: "800",
  },
  boshTeksti: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
  restorantiRresht: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 10,
    gap: 6,
    shadowColor: "#2E1065",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  restorantiMaja: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  porositeButoni: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EDE9FE",
  },
  periudhaButoni: {
    paddingHorizontal: 10,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3E8FF",
  },
  periudhaTeksti: { fontSize: 11, fontWeight: "700", color: "#6B21A8" },
  fshiButoni: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEE2E2",
  },
  fshiIkona: {
    fontSize: 18,
  },
  besnikKarta: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  besnikRresht: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  besnikNumri: {
    fontSize: 26,
    fontWeight: "800",
  },
  besnikTeksti: {
    fontSize: 13,
    fontWeight: "600",
  },
  kuponRresht: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F5F3FF",
    borderRadius: 12,
    padding: 10,
    marginTop: 2,
  },
  kuponIkona: {
    fontSize: 22,
  },
  kuponTitulli: {
    fontSize: 14,
    fontWeight: "800",
  },
  kuponKodi: {
    fontSize: 12,
    marginTop: 1,
  },
  progresShirit: {
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 2,
  },
  progresMbushe: {
    height: "100%",
    borderRadius: 999,
  },
  restorantiFoto: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#EDE9FE",
  },
  restorantiFotoBosh: {
    alignItems: "center",
    justifyContent: "center",
  },
  restorantiTeksti: {
    flex: 1,
    gap: 2,
  },
  restorantiEmri: {
    fontSize: 15,
    fontWeight: "700",
  },
  restorantiMeta: {
    fontSize: 12,
  },
  shigjeta: {
    fontSize: 24,
    fontWeight: "700",
    paddingHorizontal: 4,
  },
  butoni: {
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  butoniVogel: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 6,
  },
  butoniTeksti: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  dalja: {
    marginHorizontal: 16,
    marginTop: 28,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  daljaTeksti: {
    color: "#DC2626",
    fontSize: 15,
    fontWeight: "700",
  },
  duke: {
    opacity: 0.6,
  },
  versioni: {
    textAlign: "center",
    fontSize: 12,
    marginTop: 18,
  },
  rreth: {
    gap: 6,
  },
  rrethTeksti: {
    fontSize: 13,
    lineHeight: 19,
  },
  rrethLidhja: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 4,
  },
});
