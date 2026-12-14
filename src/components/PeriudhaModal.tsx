import { useEffect, useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";

import { useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { formatoDatën, ngaTeksti } from "@/lib/datat";
import { useSesioni } from "@/lib/sesioni";
import { supabase } from "@/lib/supabase";
import type { Restaurant } from "@/types";

type Props = {
  restaurant: Restaurant | null;
  onClose: () => void;
  onSaved: (restaurant: Restaurant) => void;
};

// Modal i përbashkët: pronari cakton periudhën kur restoranti nuk mund të përdoret.
export function PeriudhaModal({ restaurant, onClose, onSaved }: Props) {
  const { perdoruesi } = useSesioni();
  const tema = useTema();
  const { t } = useGjuha();
  const [dataNga, setDataNga] = useState("");
  const [dataDeri, setDataDeri] = useState("");
  const [dukeRuajtur, setDukeRuajtur] = useState(false);

  useEffect(() => {
    if (restaurant) {
      setDataNga(restaurant.joaktiv_nga ? formatoDatën(restaurant.joaktiv_nga) : "");
      setDataDeri(restaurant.joaktiv_deri ? formatoDatën(restaurant.joaktiv_deri) : "");
    }
  }, [restaurant]);

  async function ruaj(aktiv: boolean) {
    if (!restaurant || !perdoruesi) return;

    let nga: string | null = null;
    let deri: string | null = null;

    if (!aktiv) {
      if (dataNga.trim() && !ngaTeksti(dataNga)) {
        Alert.alert(t("Data nuk është e vlefshme"), t("Përdor formatin DD.MM.YYYY, p.sh. 01.01.2027."));
        return;
      }
      if (dataDeri.trim() && !ngaTeksti(dataDeri)) {
        Alert.alert(t("Data nuk është e vlefshme"), t("Përdor formatin DD.MM.YYYY, p.sh. 10.01.2027."));
        return;
      }
      nga = ngaTeksti(dataNga);
      deri = ngaTeksti(dataDeri);
      if (nga && deri && deri < nga) {
        Alert.alert(t("Data nuk është e vlefshme"), t("Data 'deri' duhet të jetë pas datës 'nga'."));
        return;
      }
    }

    setDukeRuajtur(true);
    try {
      const { error } = await supabase
        .from("restaurants")
        .update({ is_active: aktiv, joaktiv_nga: aktiv ? null : nga, joaktiv_deri: aktiv ? null : deri })
        .eq("id", restaurant.id)
        .eq("pronari_id", perdoruesi.id);

      if (error) {
        Alert.alert(
          t("Nuk u ruajt"),
          `${error.message}${t("\n\nEkzekuto supabase/j8-joaktiv-data.sql në Supabase → SQL Editor.")}`
        );
        return;
      }

      onSaved({
        ...restaurant,
        is_active: aktiv,
        joaktiv_nga: aktiv ? null : nga,
        joaktiv_deri: aktiv ? null : deri,
      });
      onClose();
      Alert.alert(t("Sukses"), t(aktiv ? "Restoranti u aktivizua." : "Periudha joaktive u ruajt."));
    } catch (e) {
      Alert.alert(t("Gabim"), (e as Error).message);
    } finally {
      setDukeRuajtur(false);
    }
  }

  return (
    <Modal
      visible={restaurant !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.sfond} onPress={onClose}>
        <Pressable style={[styles.karta, { backgroundColor: tema.kart }]} onPress={() => {}}>
          <Text style={[styles.titulli, { color: tema.tekst }]}>{t("Periudha joaktive")}</Text>
          <Text style={[styles.pershkrimi, { color: tema.tekstDytësor }]}>
            {t("Cakto datat kur ky restorant nuk mund të përdoret. Klientët do ta shohin shënimin.")}
          </Text>

          <Text style={[styles.etiketa, { color: tema.tekst }]}>{t("Nga (DD.MM.YYYY)")}</Text>
          <TextInput
            style={[styles.fusha, { borderColor: tema.kufi, color: tema.tekst }]}
            value={dataNga}
            onChangeText={setDataNga}
            placeholder="01.01.2027"
            placeholderTextColor={tema.tekstDytësor}
          />

          <Text style={[styles.etiketa, { color: tema.tekst }]}>{t("Deri (DD.MM.YYYY)")}</Text>
          <TextInput
            style={[styles.fusha, { borderColor: tema.kufi, color: tema.tekst }]}
            value={dataDeri}
            onChangeText={setDataDeri}
            placeholder="10.01.2027"
            placeholderTextColor={tema.tekstDytësor}
          />

          <TouchableOpacity
            style={[styles.ruaj, { backgroundColor: "#DCFCE7" }]}
            onPress={() => ruaj(false)}
            disabled={dukeRuajtur}
          >
            <Text style={styles.ruajTeksti}>
              {dukeRuajtur ? t("Po ruhet...") : t("Ruaj si joaktiv")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.ruaj, { backgroundColor: tema.kryesor }]}
            onPress={() => ruaj(true)}
            disabled={dukeRuajtur}
          >
            <Text style={[styles.ruajTeksti, { color: "#FFFFFF" }]}>{t("Aktivizo")}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.anulo, { color: tema.tekstDytësor }]}>{t("Anulo")}</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sfond: {
    flex: 1,
    backgroundColor: "rgba(17,12,30,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  karta: { width: "100%", maxWidth: 380, borderRadius: 18, padding: 20, gap: 8 },
  titulli: { fontSize: 19, fontWeight: "800" },
  pershkrimi: { fontSize: 13, lineHeight: 18 },
  etiketa: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  fusha: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  ruaj: { paddingVertical: 11, borderRadius: 12, alignItems: "center", marginTop: 4 },
  ruajTeksti: { fontSize: 13, fontWeight: "700", color: "#374151" },
  anulo: { textAlign: "center", fontSize: 13, paddingVertical: 8 },
});
