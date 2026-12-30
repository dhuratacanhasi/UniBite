import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Href, router } from "expo-router";
import { useCart } from "@/context/CartContext";
import { PRAGU_KUPONIT, useBesnikeria } from "@/context/BesnikeriaContext";
import { useLokacioni } from "@/context/LokacioniContext";
import { OrderSaveError, usePorosite } from "@/context/PorositeContext";
import { useTema } from "@/context/TemaContext";
import { useVizitori } from "@/context/VizitoriContext";
import { Ikona } from "@/components/Ikona";
import { caktoNjoftimetPorosise, kerkoLejenNjoftimeve } from "@/lib/njoftimet";
import { useGjuha } from "@/i18n/GjuhaContext";
import { useSesioni } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";
import { periudhaJoaktive } from "@/lib/datat";
import {
  etiketaRruges,
  gjejRrugenSipasTekstit,
  kërkoRrugat,
  marrLokacioninMeGps,
  normalizoNumrinVendor,
  normalizoTelefonin,
  type Rruga,
} from "@/lib/adresa";
import {
  etiketaPagesesKartes,
  formatoNumrinKartes,
  formatoSkadimin,
  validoKarten,
  type TeDhenatKartes,
} from "@/lib/karta";
import { URBAN_ID } from "@/lib/cmimi";

type Pagesa = "cash" | "karte";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { kuponAktiv, perdorKupon, regjistroPorosi, progresi } = useBesnikeria();
  const { shtoPorosi } = usePorosite();
  const { eshteVizitor, dilSiVizitor } = useVizitori();
  const { qyteti } = useLokacioni();
  const { perdoruesi } = useSesioni();
  const tema = useTema();
  const { t } = useGjuha();
  const universiteti = perdoruesi?.university ?? null;
  const [rruga, setRruga] = useState<Rruga | null>(null);
  const [detajetAdreses, setDetajetAdreses] = useState("");
  const [objektiUmib, setObjektiUmib] = useState("");
  const [objektiTjeter, setObjektiTjeter] = useState("");
  const [ibcmMeVone, setIbcmMeVone] = useState(true);
  const [dukeKerkuarRruge, setDukeKerkuarRruge] = useState(false);
  const [pyetjaRruges, setPyetjaRruges] = useState("");
  const [dukeGjeturGps, setDukeGjeturGps] = useState(false);
  const [gpsKonfirmuar, setGpsKonfirmuar] = useState(false);
  const [telefoniVendor, setTelefoniVendor] = useState("");
  const [shenime, setShenime] = useState("");
  const [pagesa, setPagesa] = useState<Pagesa>("cash");
  const [karta, setKarta] = useState<TeDhenatKartes>({ emri: "", numri: "", skadimi: "", cvv: "" });
  // Kuponi aplikohet automatikisht; përdoruesi mund ta heqë me një trokitje.
  const [perdorKuponin, setPerdorKuponin] = useState(true);
  const [dukeDeruar, setDukeDeruar] = useState(false);

  const detajetDorëzimit =
    universiteti === "umib"
      ? objektiUmib === "Tjetër"
        ? objektiTjeter.trim()
        : objektiUmib
      : universiteti === "ibcmitrovica"
        ? ibcmMeVone
          ? t("Do ta tregojë më vonë")
          : detajetAdreses.trim()
        : detajetAdreses.trim();

  const adresa = rruga
    ? `${etiketaRruges(rruga.emer)}${detajetDorëzimit ? `, ${detajetDorëzimit}` : ""}`
    : "";
  const telefoni = normalizoTelefonin(telefoniVendor) ?? telefoniVendor;
  const rrugatEFiltruara = kërkoRrugat(pyetjaRruges, 15);
  const metodaPageses = pagesa === "cash" ? t("Cash në dorëzim") : etiketaPagesesKartes(karta);

  const zbritja = perdorKuponin && kuponAktiv ? (total * kuponAktiv.zbritje) / 100 : 0;
  const totaliFundit = Math.max(0, total - zbritja);

  async function zgjidhMeGps() {
    setDukeGjeturGps(true);
    try {
      const rezultati = await marrLokacioninMeGps();
      setRruga(rezultati.rruga);
      setDukeKerkuarRruge(false);
      setGpsKonfirmuar(true);
      setPyetjaRruges("");
    } catch (err) {
      Alert.alert(t("Lokacioni nuk u gjet"), (err as Error).message);
    } finally {
      setDukeGjeturGps(false);
    }
  }

  async function periudhaJoaktivePorosise(): Promise<string | null> {
    const restorantId = items[0]?.restaurantId;
    if (!restorantId) return null;

    const { data, error } = await supabase
      .from("restaurants")
      .select("is_active, joaktiv_nga, joaktiv_deri")
      .eq("id", restorantId)
      .maybeSingle();

    if (error) throw new OrderSaveError(error.code, "order", error.message);
    if (!data) throw new OrderSaveError("RESTAURANT_MISSING", "order", "Restaurant not found.");
    if (data?.is_active !== false) return null;
    return periudhaJoaktive(data.joaktiv_nga, data.joaktiv_deri) || t("—");
  }

  async function perfundoPorosine() {
    const periudha = await periudhaJoaktivePorosise();
    if (periudha) {
      Alert.alert(
        t("Restoranti është joaktiv"),
        t("Nuk mund të porosisni deri më {periudha}. Zgjidhni një restorant tjetër.", { periudha })
      );
      return;
    }

    const porosia = await shtoPorosi({
      restorantId: items[0]?.restaurantId ?? "",
      restoranti: items[0]?.restaurantName ?? "",
      artikuj: items.map((item) => ({
        emri: item.name,
        sasia: item.quantity,
        cmimi: item.price,
      })),
      totali: total,
      zbritja,
      totaliFundit,
      qyteti,
      adresa: adresa.trim(),
      telefoni: telefoni.trim(),
      pagesa: metodaPageses,
      shenime: shenime.trim(),
    });

    if (!porosia) throw new OrderSaveError("AUTH_REQUIRED", "order", "Sign in required.");
    if (zbritja > 0 && kuponAktiv) perdorKupon(kuponAktiv.id);

    // Për lokalin real (Urban), statusin e vendos pronari: nuk caktohen njoftime me kohëmatës,
    // por njoftimi dërgohet kur statusi ndryshon vërtet (NjoftimeSipasRolit).
    if (porosia.restorantId !== URBAN_ID) {
      try {
        const lejuar = await kerkoLejenNjoftimeve();
        if (lejuar) {
          await caktoNjoftimetPorosise(porosia.id, porosia.restorantId, porosia.restoranti, {
            pergjitje: t("Porosia juaj po përgatitet"),
            rruge: t("Porosia juaj është në rrugë"),
            mberritje: t("Porosia juaj pothuajse ka mbërritur"),
            mberritur: t("Ushqimi ka mbërritur"),
          });
        }
      } catch {
        // Porosia është ruajtur. Një gabim njoftimi nuk duhet ta përsërisë porosinë.
      }
    }

    const rezultati = regjistroPorosi();
    clearCart();
    router.replace("/porosite" as Href);

    if (rezultati.fitoiKupon && rezultati.kupon) {
      const kuponIRi = rezultati.kupon;
      setTimeout(() => {
        Alert.alert(
          t("Urime!"),
          t(
            "Fitove një kupon {zbritje}% për porosinë e radhës.\nKodi: {kodi}\n\nDo të aplikohet automatikisht në checkout.",
            { zbritje: kuponIRi.zbritje, kodi: kuponIRi.kodi }
          )
        );
      }, 500);
    }
  }

  async function porosit() {
    if (dukeDeruar) return;
    if (!rruga) {
      Alert.alert(
        t("Mungon rruga"),
        t("Zgjidhni një rrugë ekzistuese të Mitrovicës nga lista ose përdorni GPS.")
      );
      return;
    }

    if (universiteti === "umib" && !detajetDorëzimit) {
      Alert.alert(
        t("Mungon objekti"),
        t("Zgjidhni objektin e UMIB-it ku duhet të dorëzohet porosia (p.sh. Objekti 1, Objekti 2).")
      );
      return;
    }

    const tel = normalizoTelefonin(telefoniVendor);
    if (!tel) {
      Alert.alert(
        t("Numri i telefonit nuk është i saktë"),
        t("Përdorni formatin +383 XX XXX XXX (p.sh. +383 44 123 456).")
      );
      return;
    }

    if (pagesa === "karte") {
      const gabimKarte = validoKarten(karta);
      if (gabimKarte) {
        Alert.alert(t("Të dhënat e kartës nuk janë të vlefshme"), t(gabimKarte));
        return;
      }
    }

    if (items.length === 0) {
      Alert.alert(t("Shporta është bosh"), t("Shtoni produkte para se të porosisni."));
      return;
    }

    let periudha: string | null;
    try {
      periudha = await periudhaJoaktivePorosise();
    } catch (err) {
      Alert.alert(
        t("Porosia nuk u ruajt"),
        err instanceof OrderSaveError && err.code === "RESTAURANT_MISSING"
          ? t("Restoranti nuk gjendet në bazën e të dhënave. Zgjidh një restorant tjetër ose kontakto administratorin.")
          : t("Kontrollo lidhjen dhe provo përsëri.")
      );
      return;
    }
    if (periudha) {
      Alert.alert(
        t("Restoranti është joaktiv"),
        t("Nuk mund të porosisni deri më {periudha}. Zgjidhni një restorant tjetër.", { periudha })
      );
      return;
    }

    const rreshtat = items
      .map((item) => `${item.quantity}× ${item.name} — €${(item.price * item.quantity).toFixed(2)}`)
      .join("\n");
    const metoda = metodaPageses;
    const shenimi = shenime.trim() ? t("Shënime: {shenime}\n", { shenime: shenime.trim() }) : "";
    const kuponTeksti =
      zbritja > 0 && kuponAktiv
        ? t("Kupon: {kodi} (−{zbritje}%)\nZbritja: −€{zbritjaEuro}\n", {
            kodi: kuponAktiv.kodi,
            zbritje: kuponAktiv.zbritje,
            zbritjaEuro: zbritja.toFixed(2),
          })
        : "";

    Alert.alert(
      t("Konfirmo porosinë"),
      t(
        "Qyteti: {qyteti}\nAdresa: {adresa}\nTelefoni: {telefoni}\nPagesa: {pagesa}\n{shenime}{kupon}\n{rreshtat}\n\nTotali: €{totali}",
        {
          qyteti,
          adresa: adresa.trim(),
          telefoni: telefoni.trim(),
          pagesa: metoda,
          shenime: shenimi,
          kupon: kuponTeksti,
          rreshtat,
          totali: totaliFundit.toFixed(2),
        }
      ),
      [
        { text: t("Anulo"), style: "cancel" },
        {
          text: t("Po, dërgoje"),
          onPress: async () => {
            setDukeDeruar(true);
            try {
              await perfundoPorosine();
            } catch (err) {
              let mesazhi = t("Kontrollo lidhjen dhe provo përsëri.");
              if (err instanceof OrderSaveError) {
                if (err.stage === "items") {
                  mesazhi = t("Porosia mund të jetë krijuar pa artikujt. Kontrollo Porositë e mia para se të provosh përsëri.");
                } else if (err.code === "RESTAURANT_MISSING" || err.code === "23503") {
                  mesazhi = t("Restoranti nuk gjendet në bazën e të dhënave. Zgjidh një restorant tjetër ose kontakto administratorin.");
                } else if (err.code === "AUTH_REQUIRED" || err.code === "42501" || err.code === "PGRST301") {
                  mesazhi = t("Hyr përsëri në llogari. Nëse problemi vazhdon, kontrollo lejet e porosive në Supabase.");
                } else if (err.code === "42P01" || err.code === "PGRST205" || err.code === "42703" || err.code === "PGRST204") {
                  mesazhi = t("Konfigurimi i tabelave të porosive mungon ose është i paplotë. Kontrollo supabase/j7-porosite.sql.");
                }
              }
              Alert.alert(
                t("Porosia nuk u ruajt"),
                mesazhi
              );
            } finally {
              setDukeDeruar(false);
            }
          },
        },
      ]
    );
  }

  if (eshteVizitor) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: tema.sfond }]}>
        <Text style={[styles.emptyText, { color: tema.tekstDytësor }]}>
          {t("Për të porositur duhet të hyni ose të krijoni llogari.")}
        </Text>
        <TouchableOpacity style={[styles.primaryButton, { backgroundColor: tema.kryesor }]} onPress={dilSiVizitor}>
          <Text style={styles.primaryButtonText}>{t("Hyr / Krijo llogari")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: tema.sfond }]}>
        <Text style={[styles.emptyText, { color: tema.tekstDytësor }]}>{t("Shporta është bosh")}</Text>
        <TouchableOpacity style={[styles.primaryButton, { backgroundColor: tema.kryesor }]} onPress={() => router.replace("/")}>
          <Text style={styles.primaryButtonText}>{t("Kthehu te restorantet")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: tema.sfond }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.heading, { color: tema.kryesor }]}>{t("Të dhënat e porosisë")}</Text>
        <Text style={[styles.subtitle, { color: tema.tekstDytësor }]}>
          {t("Plotësoni adresën dhe telefonin që dorëzuesi t'ju gjejë.")}
        </Text>

        <Text style={[styles.label, { color: tema.tekst }]}>{t("Qyteti i dorëzimit")}</Text>
        <View style={[styles.qytetiChip, { borderColor: tema.kryesor, backgroundColor: tema.kryesor }]}>
          <Text style={{ color: tema.butonTekst, fontWeight: "600", fontSize: 13 }}>
            {qyteti}
          </Text>
        </View>

        <Text style={[styles.label, { color: tema.tekst }]}>{t("Rruga e dorëzimit *")}</Text>
        <View style={styles.gpsRreshti}>
          <TouchableOpacity
            style={[
              styles.rrugaButon,
              { borderColor: tema.kryesor, backgroundColor: tema.kart, flex: 1 },
            ]}
            onPress={() => {
              setDukeKerkuarRruge((v) => !v);
              setPyetjaRruges("");
            }}
            accessibilityRole="button"
          >
            <Text style={[styles.rrugaButonTekst, { color: rruga ? tema.tekst : tema.tekstDytësor }]} numberOfLines={1}>
              {rruga ? etiketaRruges(rruga.emer) : t("Zgjidh rrugë ekzistuese…")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.gpsButon, { borderColor: tema.kryesor, backgroundColor: tema.kryesorSfond }]}
            onPress={() => void zgjidhMeGps()}
            disabled={dukeGjeturGps}
            accessibilityRole="button"
          >
            {dukeGjeturGps ? (
              <ActivityIndicator size="small" color={tema.kryesor} />
            ) : (
              <Text style={[styles.gpsButonTekst, { color: tema.kryesor }]}>{t("📍 GPS")}</Text>
            )}
          </TouchableOpacity>
        </View>

        {dukeKerkuarRruge ? (
          <View style={[styles.rrugaPaneli, { borderColor: tema.kufi, backgroundColor: tema.kart }]}>
            <TextInput
              style={[styles.input, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.sfond }]}
              value={pyetjaRruges}
              onChangeText={setPyetjaRruges}
              placeholder={t("Kërko rrugën në Mitrovicë…")}
              placeholderTextColor={tema.tekstDytësor}
            />
            <ScrollView style={styles.rrugaLista} keyboardShouldPersistTaps="handled">
              {rrugatEFiltruara.length === 0 ? (
                <Text style={[styles.rrugaAsnje, { color: tema.tekstDytësor }]}>
                  {t("Nuk u gjet rrugë. Zgjidh një nga lista ose përdor GPS.")}
                </Text>
              ) : (
                rrugatEFiltruara.map((opsioni) => (
                  <TouchableOpacity
                    key={`${opsioni.emer}-${opsioni.lat}-${opsioni.lon}`}
                    style={styles.rrugaArtikull}
                    onPress={() => {
                      setRruga(gjejRrugenSipasTekstit(opsioni.emer) ?? opsioni);
                      setGpsKonfirmuar(false);
                      setDukeKerkuarRruge(false);
                    }}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.rrugaArtikullTekst, { color: tema.tekst }]}>
                      {etiketaRruges(opsioni.emer)}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        ) : null}

        {gpsKonfirmuar && rruga ? (
          <Text style={[styles.gpsKonfirmim, { color: "#15803D" }]}>
            {t("✓ Rruga u gjet me GPS: {rruga}", { rruga: etiketaRruges(rruga.emer) })}
          </Text>
        ) : null}

        {universiteti === "umib" ? (
          <>
            <Text style={[styles.label, { color: tema.tekst }]}>{t("Objekti i UMIB-it *")}</Text>
            <Text style={[styles.ndihmesa, { color: tema.tekstDytësor }]}>
              {t("Për studentët e UMIB-it tregojmë objektin/ndërtesën, jo numrin e shtëpisë.")}
            </Text>
            <View style={styles.objekteRow}>
              {["Objekti 1", "Objekti 2", "Objekti 3", "Objekti 4", "Objekti 5", "Tjetër"].map(
                (opsioni) => {
                  const zgjedhur = objektiUmib === opsioni;
                  return (
                    <TouchableOpacity
                      key={opsioni}
                      style={[
                        styles.objektChip,
                        {
                          borderColor: tema.kryesor,
                          backgroundColor: zgjedhur ? tema.kryesor : tema.kryesorSfond,
                        },
                      ]}
                      onPress={() => setObjektiUmib(opsioni)}
                      accessibilityRole="button"
                    >
                      <Text
                        style={[
                          styles.objektChipTekst,
                          { color: zgjedhur ? tema.butonTekst : tema.kryesor },
                        ]}
                      >
                        {t(opsioni)}
                      </Text>
                    </TouchableOpacity>
                  );
                }
              )}
            </View>
            {objektiUmib === "Tjetër" ? (
              <TextInput
                style={[styles.input, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart }]}
                value={objektiTjeter}
                onChangeText={setObjektiTjeter}
                placeholder={t("Shkruaj objektin/ndërtesën")}
                placeholderTextColor={tema.tekstDytësor}
              />
            ) : null}
          </>
        ) : universiteti === "ibcmitrovica" ? (
          <>
            <Text style={[styles.label, { color: tema.tekst }]}>{t("Detajet e dorëzimit (IBCM)")}</Text>
            <TouchableOpacity
              style={[
                styles.objektChip,
                {
                  alignSelf: "flex-start",
                  borderColor: tema.kryesor,
                  backgroundColor: ibcmMeVone ? tema.kryesor : tema.kryesorSfond,
                },
              ]}
              onPress={() => setIbcmMeVone((v) => !v)}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.objektChipTekst,
                  { color: ibcmMeVone ? tema.butonTekst : tema.kryesor },
                ]}
              >
                {ibcmMeVone ? "✓ " : ""}
                {t("Do ta tregojë më vonë")}
              </Text>
            </TouchableOpacity>
            {!ibcmMeVone ? (
              <TextInput
                style={[styles.input, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart }]}
                value={detajetAdreses}
                onChangeText={setDetajetAdreses}
                placeholder={t("p.sh. nr. 12, kati 2, ap. 4")}
                placeholderTextColor={tema.tekstDytësor}
              />
            ) : (
              <Text style={[styles.ndihmesa, { color: tema.tekstDytësor }]}>
                {t("Adresën e saktë do ta tregosh kur të të kontaktojë dorëzuesi.")}
              </Text>
            )}
          </>
        ) : (
          <>
            <Text style={[styles.label, { color: tema.tekst }]}>
              {t("Numri i shtëpisë / kati / apartamenti (opsionale)")}
            </Text>
            <TextInput
              style={[styles.input, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart }]}
              value={detajetAdreses}
              onChangeText={setDetajetAdreses}
              placeholder={t("p.sh. nr. 12, kati 2, ap. 4")}
              placeholderTextColor={tema.tekstDytësor}
            />
          </>
        )}

        <Text style={[styles.label, { color: tema.tekst }]}>{t("Numri i telefonit *")}</Text>
        <View style={styles.telefonRreshti}>
          <View style={[styles.telefonPrefiksi, { backgroundColor: tema.kryesorSfond, borderColor: tema.kryesor }]}>
            <Text style={[styles.telefonPrefiksiTekst, { color: tema.kryesor }]}>+383</Text>
          </View>
          <TextInput
            style={[
              styles.input,
              styles.telefonFusha,
              { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart },
            ]}
            value={telefoniVendor}
            onChangeText={(v) => setTelefoniVendor(normalizoNumrinVendor(v))}
            placeholder="44 123 456"
            placeholderTextColor={tema.tekstDytësor}
            keyboardType="phone-pad"
            maxLength={11}
          />
        </View>
        <Text style={[styles.ndihmesa, { color: tema.tekstDytësor }]}>
          {t("Vetëm formati +383 XX XXX XXX (043–049 celular, 028 Mitrovicë).")}
        </Text>

        <Text style={[styles.label, { color: tema.tekst }]}>{t("Mënyra e pagesës")}</Text>
        <View style={styles.pagesaRow}>
          {[
            { id: "cash" as const, emri: t("Cash në dorëzim") },
            { id: "karte" as const, emri: t("Kartë në dorëzim") },
          ].map((opsion) => (
            <TouchableOpacity
              key={opsion.id}
              style={[
                styles.pagesaButon,
                {
                  borderColor: tema.kryesor,
                  backgroundColor: pagesa === opsion.id ? tema.kryesor : tema.kart,
                },
              ]}
              onPress={() => setPagesa(opsion.id)}
            >
              <Text
                style={{
                  color: pagesa === opsion.id ? tema.butonTekst : tema.kryesor,
                  fontWeight: "600",
                  fontSize: 13,
                }}
              >
                {opsion.emri}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {pagesa === "karte" ? (
          <View style={[styles.kartaPaneli, { borderColor: tema.kufi, backgroundColor: tema.kart }]}>
            <Text style={[styles.kartaTitulli, { color: tema.tekst }]}>
              {t("Të dhënat e kartës bankare")}
            </Text>
            <TextInput
              style={[styles.input, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.sfond }]}
              value={karta.emri}
              onChangeText={(v) => setKarta((k) => ({ ...k, emri: v }))}
              placeholder={t("Emri i mbajtësit në kartë")}
              placeholderTextColor={tema.tekstDytësor}
              autoCapitalize="words"
            />
            <TextInput
              style={[styles.input, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.sfond }]}
              value={karta.numri}
              onChangeText={(v) => setKarta((k) => ({ ...k, numri: formatoNumrinKartes(v) }))}
              placeholder="0000 0000 0000 0000"
              placeholderTextColor={tema.tekstDytësor}
              keyboardType="number-pad"
              maxLength={19}
            />
            <View style={styles.kartaRreshti}>
              <TextInput
                style={[
                  styles.input,
                  styles.kartaFusha,
                  { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.sfond },
                ]}
                value={karta.skadimi}
                onChangeText={(v) => setKarta((k) => ({ ...k, skadimi: formatoSkadimin(v) }))}
                placeholder="MM/YY"
                placeholderTextColor={tema.tekstDytësor}
                keyboardType="number-pad"
                maxLength={5}
              />
              <TextInput
                style={[
                  styles.input,
                  styles.kartaFusha,
                  { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.sfond },
                ]}
                value={karta.cvv}
                onChangeText={(v) => setKarta((k) => ({ ...k, cvv: v.replace(/\D/g, "").slice(0, 4) }))}
                placeholder="CVV"
                placeholderTextColor={tema.tekstDytësor}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={4}
              />
            </View>
            <Text style={[styles.ndihmesa, { color: tema.tekstDytësor }]}>
              {t("Të dhënat validohen si në porositë reale, por nuk ruhen dhe nuk bëhet debitim pa lidhje me PSP.")}
            </Text>
          </View>
        ) : null}

        <Text style={[styles.label, { color: tema.tekst }]}>{t("Shënime (opsionale)")}</Text>
        <TextInput
          style={[
            styles.input,
            styles.inputShumen,
            { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart },
          ]}
          value={shenime}
          onChangeText={setShenime}
          placeholder={t("p.sh. pa qepë, zile 3, kati 2")}
          placeholderTextColor={tema.tekstDytësor}
          multiline
        />

        {kuponAktiv ? (
          <TouchableOpacity
            style={[
              styles.kuponKarta,
              {
                borderColor: perdorKuponin ? tema.kryesor : tema.kufi,
                backgroundColor: perdorKuponin ? tema.kryesorSfond : tema.kart,
              },
            ]}
            onPress={() => setPerdorKuponin((v) => !v)}
            activeOpacity={0.85}
          >
            <View style={styles.kuponMaja}>
              <Ikona lloji="kuponi" velicina={22} boja={tema.kryesor} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.kuponTitulli, { color: tema.tekst }]}>
                  {t("Kupon −{zbritje}%", { zbritje: kuponAktiv.zbritje })}
                </Text>
                <Text style={[styles.kuponKodi, { color: tema.tekstDytësor }]}>
                  {t("Kodi: {kodi} · trokit për ta {veprim}", {
                    kodi: kuponAktiv.kodi,
                    veprim: t(perdorKuponin ? "hequr" : "përdorur"),
                  })}
                </Text>
              </View>
              <View
                style={[
                  styles.kuponCheck,
                  {
                    borderColor: tema.kryesor,
                    backgroundColor: perdorKuponin ? tema.kryesor : "transparent",
                  },
                ]}
              >
                {perdorKuponin ? <Text style={styles.kuponCheckTeksti}>✓</Text> : null}
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={[styles.kuponProgres, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
            <View style={styles.kuponMaja}>
              <Ikona lloji="kuponi" velicina={18} boja={tema.kryesor} />
              <Text style={[styles.kuponTitulli, { color: tema.tekst }]}>{t("Besnikëria UniBite")}</Text>
            </View>
            <Text style={[styles.kuponKodi, { color: tema.tekstDytësor }]}>
              {t("{progresi}/{pragu} porosi drejt kuponit të radhës −10%", {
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
          </View>
        )}

        <View style={[styles.summary, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
          <Text style={[styles.summaryTitle, { color: tema.tekst }]}>{t("Përmbledhja e porosisë")}</Text>
          {items.map((item) => (
            <View key={item.id} style={styles.summaryRow}>
              <Text style={[styles.summaryItem, { color: tema.tekst }]}>
                {item.quantity}× {item.name}
              </Text>
              <Text style={[styles.summaryPrice, { color: tema.tekst }]}>
                €{(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
          {zbritja > 0 ? (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryItem, { color: tema.tekstDytësor }]}>{t("Zbritja e kuponit")}</Text>
              <Text style={[styles.summaryPrice, { color: "#15803D", fontWeight: "700" }]}>
                −€{zbritja.toFixed(2)}
              </Text>
            </View>
          ) : null}
          <View style={[styles.summaryTotalRow, { borderTopColor: tema.kufi }]}>
            <Text style={[styles.summaryTotalLabel, { color: tema.tekst }]}>{t("Totali")}</Text>
            <Text style={[styles.summaryTotal, { color: tema.kryesor }]}>€{totaliFundit.toFixed(2)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: tema.kryesor, opacity: dukeDeruar ? 0.7 : 1 }]}
          onPress={porosit}
          disabled={dukeDeruar}
        >
          {dukeDeruar ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>{t("Porosit dhe konfirmo")}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 10,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: "top",
  },
  inputShumen: {
    minHeight: 70,
  },
  pagesaRow: {
    flexDirection: "row",
    gap: 10,
  },
  qytetiChip: {
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignSelf: "flex-start",
  },
  gpsRreshti: {
    flexDirection: "row",
    gap: 8,
  },
  rrugaButon: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  rrugaButonTekst: {
    fontSize: 15,
    fontWeight: "600",
  },
  gpsButon: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 14,
    minWidth: 74,
    alignItems: "center",
    justifyContent: "center",
  },
  gpsButonTekst: {
    fontSize: 14,
    fontWeight: "700",
  },
  rrugaPaneli: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 8,
    gap: 6,
  },
  rrugaLista: {
    maxHeight: 220,
  },
  rrugaAsnje: {
    padding: 10,
    fontSize: 13,
  },
  rrugaArtikull: {
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#DDD6FE",
  },
  rrugaArtikullTekst: {
    fontSize: 14,
  },
  gpsKonfirmim: {
    fontSize: 13,
    fontWeight: "600",
  },
  telefonRreshti: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  telefonPrefiksi: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  telefonPrefiksiTekst: {
    fontSize: 16,
    fontWeight: "700",
  },
  telefonFusha: {
    flex: 1,
  },
  ndihmesa: {
    fontSize: 12,
    marginTop: -4,
  },
  objekteRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  objektChip: {
    borderWidth: 1.5,
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  objektChipTekst: {
    fontSize: 13,
    fontWeight: "700",
  },
  kartaPaneli: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginTop: 6,
  },
  kartaTitulli: {
    fontSize: 15,
    fontWeight: "700",
  },
  kartaRreshti: {
    flexDirection: "row",
    gap: 8,
  },
  kartaFusha: {
    flex: 1,
    textAlignVertical: "center",
  },
  pagesaButon: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  kuponKarta: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
  },
  kuponMaja: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  kuponTitulli: {
    fontSize: 15,
    fontWeight: "800",
  },
  kuponKodi: {
    fontSize: 12,
    marginTop: 1,
  },
  kuponCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  kuponCheckTeksti: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "800",
  },
  kuponProgres: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
    gap: 4,
  },
  progresShirit: {
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 4,
  },
  progresMbushe: {
    height: "100%",
    borderRadius: 999,
  },
  summary: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  summaryItem: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  summaryPrice: {
    fontSize: 14,
  },
  summaryTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 10,
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  summaryTotal: {
    fontSize: 18,
    fontWeight: "bold",
  },
  primaryButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
});
