import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";

import { HAPAT, Porosi, StatusiPorosise, indeksiStatusit, usePorosite } from "@/context/PorositeContext";
import { useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { Ikona } from "@/components/Ikona";
import { statusiSipasKohes } from "@/lib/eta";

// Ekrani i pronarit: sheh porositë e restorantit dhe ndryshon statusin.
export default function PorositeRestorantit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lexoPorositeRestorantit, ndryshoStatusin } = usePorosite();
  const tema = useTema();
  const { t, gjuha } = useGjuha();
  const [porosite, setPorosite] = useState<Porosi[]>([]);
  const [dukeLexuar, setDukeLexuar] = useState(true);
  const [dukeRuajtur, setDukeRuajtur] = useState<string | null>(null);

  const ngarko = useCallback(async () => {
    if (!id) return;
    setDukeLexuar(true);
    try {
      const lista = await lexoPorositeRestorantit(id);
      setPorosite(lista);

      // Koha e kaluar i çon vetë statuset deri te "në rrugë".
      // "Dorëzuar" vendoset gjithmonë nga pronari.
      const tani = Date.now();
      const teAzhornuara: string[] = [];
      for (const p of lista) {
        const efektiv = statusiSipasKohes(p.statusi, p.krijuar, tani, p.restorantId);
        if (efektiv !== p.statusi) {
          const gabim = await ndryshoStatusin(p.id, efektiv);
          if (!gabim) teAzhornuara.push(p.id);
        }
      }
      if (teAzhornuara.length > 0) {
        const azhornuar = await lexoPorositeRestorantit(id);
        setPorosite(azhornuar);
      }
    } finally {
      setDukeLexuar(false);
    }
  }, [id, lexoPorositeRestorantit, ndryshoStatusin]);

  useFocusEffect(
    useCallback(() => {
      void ngarko();
    }, [ngarko])
  );

  async function vendosStatusin(porosi: Porosi, statusi: StatusiPorosise) {
    setDukeRuajtur(porosi.id);
    const gabim = await ndryshoStatusin(porosi.id, statusi);
    setDukeRuajtur(null);
    if (gabim) {
      Alert.alert(t("Diçka nuk shkoi si duhet"), t("Kontrollo lidhjen dhe provo përsëri."));
      return;
    }
    setPorosite((lista) => lista.map((p) => (p.id === porosi.id ? { ...p, statusi } : p)));
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tema.sfond }}
      contentContainerStyle={styles.permbajtja}
      refreshControl={<RefreshControl refreshing={dukeLexuar} onRefresh={ngarko} tintColor={tema.kryesor} />}
    >
      {dukeLexuar && porosite.length === 0 ? (
        <View style={styles.qendra}>
          <ActivityIndicator color={tema.kryesor} />
        </View>
      ) : porosite.length === 0 ? (
        <View style={[styles.bosh, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
          <Ikona lloji="porosite" velicina={42} boja={tema.kryesor} />
          <Text style={[styles.boshTitulli, { color: tema.tekst }]}>{t("Asnjë porosi ende")}</Text>
          <Text style={[styles.boshTeksti, { color: tema.tekstDytësor }]}>
            {t("Kur klientët të porosisin, porositë do të shfaqen këtu.")}
          </Text>
        </View>
      ) : (
        porosite.map((porosi) => {
          const indeksi = indeksiStatusit(porosi.statusi);
          return (
            <View key={porosi.id} style={[styles.karta, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
              <View style={styles.rresht}>
                <Text style={[styles.kodi, { color: tema.tekst }]}>{porosi.kodi}</Text>
                <Text style={[styles.cmimi, { color: tema.kryesor }]}>€{porosi.totaliFundit.toFixed(2)}</Text>
              </View>
              <Text style={[styles.meta, { color: tema.tekstDytësor }]}>
                {new Date(porosi.krijuar).toLocaleString(gjuha === "en" ? "en-GB" : "sq-AL")}
              </Text>
              <Text style={[styles.meta, { color: tema.tekstDytësor }]}>
                {t("Klienti")}: {porosi.adresa}, {porosi.qyteti} • {porosi.telefoni}
              </Text>

              <View style={[styles.ndaresi, { backgroundColor: tema.kufi }]} />
              {porosi.artikuj.map((a, i) => (
                <Text key={i} style={[styles.artikull, { color: tema.tekst }]}>
                  {a.sasia}× {a.emri}
                </Text>
              ))}
              {porosi.shenime ? (
                <Text style={[styles.meta, { color: tema.tekstDytësor }]}>{porosi.shenime}</Text>
              ) : null}

              <Text style={[styles.label, { color: tema.tekst }]}>{t("Ndrysho statusin")}</Text>
              <View style={styles.hapat}>
                {HAPAT.map((hap, i) => {
                  const aktiv = i === indeksi;
                  return (
                    <TouchableOpacity
                      key={hap.id}
                      style={[
                        styles.hapButon,
                        {
                          backgroundColor: aktiv ? tema.kryesor : tema.kryesorSfond,
                          borderColor: aktiv ? tema.kryesor : tema.kufi,
                          opacity: dukeRuajtur === porosi.id ? 0.6 : 1,
                        },
                      ]}
                      disabled={dukeRuajtur === porosi.id}
                      onPress={() => void vendosStatusin(porosi, hap.id)}
                    >
                      <View style={styles.hapButonPermbajtja}>
                        <Ikona
                          lloji={hap.ikona}
                          velicina={14}
                          boja={aktiv ? "#FFFFFF" : tema.kryesor}
                        />
                        <Text style={[styles.hapTekst, { color: aktiv ? "#fff" : tema.tekst }]}>
                          {t(hap.etiketa)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  permbajtja: { padding: 16, gap: 12, paddingBottom: 30 },
  qendra: { paddingTop: 40, alignItems: "center" },
  bosh: { borderRadius: 16, borderWidth: 1, padding: 24, alignItems: "center", gap: 6, marginTop: 40 },
  boshIkona: { fontSize: 40 },
  boshTitulli: { fontSize: 17, fontWeight: "800" },
  boshTeksti: { fontSize: 13, textAlign: "center", lineHeight: 19 },
  karta: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 6 },
  rresht: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  kodi: { fontSize: 16, fontWeight: "800" },
  cmimi: { fontSize: 16, fontWeight: "800" },
  meta: { fontSize: 12, lineHeight: 18 },
  ndaresi: { height: 1, marginVertical: 4 },
  artikull: { fontSize: 13 },
  label: { fontSize: 13, fontWeight: "700", marginTop: 8 },
  hapat: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  hapButon: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 8 },
  hapButonPermbajtja: { flexDirection: "row", alignItems: "center", gap: 6 },
  hapTekst: { fontSize: 12, fontWeight: "700" },
});
