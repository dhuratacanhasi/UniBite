import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { router, useFocusEffect } from "expo-router";

import { Ikona } from "@/components/Ikona";
import { ShiritiPoshtem } from "@/components/ShiritiPoshtem";
import { useCart } from "@/context/CartContext";
import { HAPAT, Porosi, indeksiStatusit, usePorosite } from "@/context/PorositeContext";
import { useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { celesiMesazhit, minutaDorezimit, minutaMbetura, progresiAfatit, statusiSipasKohes } from "@/lib/eta";
import { anuloNjoftimetPorosise } from "@/lib/njoftimet";

// Ndjekja e porosive: statusi vjen nga serveri dhe ndryshohet nga restoranti.
export default function Porosite() {
  const { porosite, dukeLexuar, rifresko } = usePorosite();
  const { addToCart } = useCart();
  const tema = useTema();
  const { t, gjuha } = useGjuha();
  const [dukeRifreskuar, setDukeRifreskuar] = useState(false);
  const [tani, setTani] = useState(() => Date.now());
  const njoftimetAnuluara = useRef<Set<string>>(new Set());

  // Përditëson kohën e kaluar çdo minutë, pa ndryshuar statusin.
  useEffect(() => {
    const afati = setInterval(() => setTani(Date.now()), 60_000);
    return () => clearInterval(afati);
  }, []);

  useEffect(() => {
    for (const porosi of porosite) {
      if (porosi.statusi === "derguar" && !njoftimetAnuluara.current.has(porosi.id)) {
        njoftimetAnuluara.current.add(porosi.id);
        void anuloNjoftimetPorosise(porosi.id);
      }
    }
  }, [porosite]);

  useFocusEffect(
    useCallback(() => {
      void rifresko();
    }, [rifresko])
  );

  async function onRefresh() {
    setDukeRifreskuar(true);
    try {
      await rifresko();
    } finally {
      setDukeRifreskuar(false);
    }
  }

  function porositPerseri(porosi: Porosi) {
    porosi.artikuj.forEach((artikull) => {
      addToCart({
        menuItemId: `${porosi.id}-${artikull.emri}`,
        name: artikull.emri,
        price: artikull.cmimi,
        quantity: artikull.sasia,
        restaurantId: porosi.restorantId,
        restaurantName: porosi.restoranti,
      });
    });
    router.navigate("/cart");
  }

  return (
    <View style={[styles.faqja, { backgroundColor: tema.sfond }]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.permbajtja}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={dukeRifreskuar} onRefresh={onRefresh} tintColor={tema.kryesor} />}
      >
        {dukeLexuar && porosite.length === 0 ? (
          <View style={styles.bosh}>
            <ActivityIndicator color={tema.kryesor} />
            <Text style={[styles.boshTeksti, { color: tema.tekstDytësor }]}>{t("Po ngarkohen porositë...")}</Text>
          </View>
        ) : porosite.length === 0 ? (
          <View style={[styles.bosh, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
            <Ikona lloji="porosite" velicina={42} boja={tema.kryesor} />
            <Text style={[styles.boshTitulli, { color: tema.tekst }]}>{t("Nuk ke porosi")}</Text>
            <Text style={[styles.boshTeksti, { color: tema.tekstDytësor }]}>
              {t("Pasi të porosisësh, këtu mund ta ndjekësh porosinë hap pas hapi.")}
            </Text>
            <TouchableOpacity style={[styles.butoni, { backgroundColor: tema.kryesor }]} onPress={() => router.navigate("/")}>
              <Text style={styles.butoniTeksti}>{t("Shiko restorantet")}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.koka}>
              <Text style={[styles.titulli, { color: tema.tekst }]}>{t("Porositë e mia")}</Text>
              <TouchableOpacity onPress={onRefresh} accessibilityRole="button">
                <Text style={[styles.pastroTeksti, { color: tema.kryesor }]}>{t("Rifresko")}</Text>
              </TouchableOpacity>
            </View>

            {porosite.map((porosi) => {
              const statusi = statusiSipasKohes(porosi.statusi, porosi.krijuar, tani, porosi.restorantId);
              const indeksi = indeksiStatusit(statusi);
              const perfunduar = statusi === "derguar";
              const minutaTotale = minutaDorezimit(porosi.restorantId, porosi.restoranti);
              const mbetura = minutaMbetura(statusi, minutaTotale);
              const kaluar = Math.max(
                0,
                Math.floor((tani - new Date(porosi.krijuar).getTime()) / 60_000)
              );

              return (
                <View key={porosi.id} style={[styles.karta, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
                  <View style={styles.kartaMaja}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.restoranti, { color: tema.tekst }]} numberOfLines={1}>
                        {porosi.restoranti || t("Porosi UniBite")}
                      </Text>
                      <Text style={[styles.meta, { color: tema.tekstDytësor }]}>
                        {porosi.kodi} • {new Date(porosi.krijuar).toLocaleString(gjuha === "en" ? "en-GB" : "sq-AL")}
                      </Text>
                    </View>
                    <View style={[styles.statusiBadge, { backgroundColor: perfunduar ? "#DCFCE7" : tema.kryesorSfond }]}>
                      <Text style={[styles.statusiBadgeTeksti, { color: perfunduar ? "#15803D" : tema.kryesor }]}>
                        {t(HAPAT[indeksi].etiketa)}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.etaKarta,
                      { backgroundColor: tema.kryesorSfond, borderColor: tema.kufi },
                    ]}
                  >
                    <View style={styles.etaKoka}>
                      <Text style={[styles.etaMesazh, { color: tema.kryesor }]}>
                        {t(celesiMesazhit(statusi))}
                      </Text>
                      <Text style={[styles.etaMinuta, { color: tema.kryesor }]}>
                        {perfunduar ? t("Dorëzuar") : t("~{minuta} min", { minuta: mbetura })}
                      </Text>
                    </View>
                    <View style={[styles.etaShirit, { backgroundColor: tema.kufi }]}>
                      <View
                        style={[
                          styles.etaMbushe,
                          { width: `${progresiAfatit(statusi)}%`, backgroundColor: tema.kryesor },
                        ]}
                      />
                    </View>
                    <Text style={[styles.etaNdethem, { color: tema.tekstDytësor }]}>
                      {perfunduar
                        ? t("{kaluar} min nga porosia", { kaluar })
                        : t("Koha pritshme: {minuta} min · {kaluar} min nga porosia", {
                            minuta: minutaTotale,
                            kaluar,
                          })}
                    </Text>
                  </View>

                  <View style={styles.afati}>
                    {HAPAT.map((hap, i) => {
                      const aktiv = i <= indeksi;
                      const vija = i < HAPAT.length - 1;
                      return (
                        <View key={hap.id} style={styles.hapi}>
                          <View style={styles.hapiMajtas}>
                            <View
                              style={[
                                styles.pika,
                                { backgroundColor: aktiv ? tema.kryesor : tema.kryesorSfond, borderColor: aktiv ? tema.kryesor : tema.kufi },
                              ]}
                            >
                              <Ikona
                                lloji={hap.ikona}
                                velicina={15}
                                boja={aktiv ? "#FFFFFF" : tema.kryesor}
                              />
                            </View>
                            {vija ? <View style={[styles.vija, { backgroundColor: i < indeksi ? tema.kryesor : tema.kufi }]} /> : null}
                          </View>
                          <View style={styles.hapiDjathtas}>
                            <Text style={[styles.hapiEtiketa, { color: aktiv ? tema.tekst : tema.tekstDytësor }]}>{t(hap.etiketa)}</Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>

                  <View style={[styles.ndaresi, { backgroundColor: tema.kufi }]} />

                  {porosi.artikuj.map((artikull, i) => (
                    <View key={`${porosi.id}-${i}`} style={styles.artikulliRresht}>
                      <Text style={[styles.artikulli, { color: tema.tekst }]} numberOfLines={1}>
                        {artikull.sasia}× {artikull.emri}
                      </Text>
                      <Text style={[styles.artikulliCmimi, { color: tema.tekst }]}>€{(artikull.cmimi * artikull.sasia).toFixed(2)}</Text>
                    </View>
                  ))}

                  {porosi.zbritja > 0 ? (
                    <View style={styles.artikulliRresht}>
                      <Text style={[styles.artikulli, { color: "#15803D" }]}>{t("Zbritja e kuponit")}</Text>
                      <Text style={[styles.artikulliCmimi, { color: "#15803D" }]}>−€{porosi.zbritja.toFixed(2)}</Text>
                    </View>
                  ) : null}

                  <View style={styles.totaliRresht}>
                    <Text style={[styles.totaliEtiketa, { color: tema.tekst }]}>{t("Totali")}</Text>
                    <Text style={[styles.totali, { color: tema.kryesor }]}>€{porosi.totaliFundit.toFixed(2)}</Text>
                  </View>

                  <View style={styles.adresaRresht}>
                    <Ikona lloji="lokacioni" velicina={13} boja={tema.tekstDytësor} />
                    <Text style={[styles.adresa, { color: tema.tekstDytësor }]}>
                      {porosi.adresa}, {porosi.qyteti}
                    </Text>
                  </View>
                  <View style={styles.adresaRresht}>
                    <Ikona lloji="telefoni" velicina={13} boja={tema.tekstDytësor} />
                    <Text style={[styles.adresa, { color: tema.tekstDytësor }]}>{porosi.telefoni}</Text>
                  </View>
                  <View style={styles.adresaRresht}>
                    <Ikona lloji="kursimi" velicina={13} boja={tema.tekstDytësor} />
                    <Text style={[styles.adresa, { color: tema.tekstDytësor }]}>{t(porosi.pagesa)}</Text>
                  </View>
                  {porosi.shenime ? (
                    <Text style={[styles.adresa, styles.adresaShenim, { color: tema.tekstDytësor }]}>
                      {porosi.shenime}
                    </Text>
                  ) : null}

                  <TouchableOpacity style={[styles.porositPerseri, { borderColor: tema.kryesor }]} onPress={() => porositPerseri(porosi)}>
                    <Text style={[styles.porositPerseriTeksti, { color: tema.kryesor }]}>{t("Porosit përsëri")}</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>

      <ShiritiPoshtem />
    </View>
  );
}

const styles = StyleSheet.create({
  faqja: { flex: 1 },
  permbajtja: { padding: 16, paddingBottom: 24, gap: 12 },
  koka: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 2 },
  titulli: { fontSize: 22, fontWeight: "800" },
  pastroTeksti: { fontSize: 12, fontWeight: "700" },
  bosh: { borderRadius: 18, borderWidth: 1, borderColor: "transparent", padding: 24, alignItems: "center", gap: 6, marginTop: 40 },

  boshTitulli: { fontSize: 17, fontWeight: "800" },
  boshTeksti: { fontSize: 13, textAlign: "center", lineHeight: 19 },
  butoni: { marginTop: 10, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 12 },
  butoniTeksti: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  karta: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 6 },
  kartaMaja: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  restoranti: { fontSize: 17, fontWeight: "800" },
  meta: { fontSize: 11, marginTop: 2 },
  statusiBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  statusiBadgeTeksti: { fontSize: 10, fontWeight: "800" },
  etaKarta: { borderRadius: 12, borderWidth: 1, padding: 12, marginTop: 12, gap: 8 },
  etaKoka: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  etaMesazh: { fontSize: 13, fontWeight: "800", flexShrink: 1 },
  etaMinuta: { fontSize: 13, fontWeight: "800" },
  etaShirit: { height: 6, borderRadius: 999, overflow: "hidden" },
  etaMbushe: { height: "100%", borderRadius: 999 },
  etaNdethem: { fontSize: 11, lineHeight: 15 },
  afati: { marginTop: 8 },
  hapi: { flexDirection: "row", gap: 10 },
  hapiMajtas: { alignItems: "center", width: 30 },
  pika: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },

  vija: { width: 2, flex: 1, minHeight: 14 },
  hapiDjathtas: { flex: 1, paddingBottom: 8 },
  hapiEtiketa: { fontSize: 13, fontWeight: "700", marginTop: 4 },
  hapiMinuta: { fontSize: 11, marginTop: 1 },
  ndaresi: { height: 1, marginVertical: 6 },
  artikulliRresht: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  artikulli: { flex: 1, fontSize: 13 },
  artikulliCmimi: { fontSize: 13 },
  totaliRresht: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  totaliEtiketa: { fontSize: 15, fontWeight: "800" },
  totali: { fontSize: 17, fontWeight: "800" },
  adresa: { fontSize: 12, marginTop: 2, flexShrink: 1 },
  adresaRresht: { flexDirection: "row", alignItems: "center", gap: 5 },
  adresaShenim: { paddingLeft: 18, fontStyle: "italic" },
  porositPerseri: { borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, alignItems: "center", marginTop: 8 },
  porositPerseriTeksti: { fontSize: 14, fontWeight: "700" },
});
