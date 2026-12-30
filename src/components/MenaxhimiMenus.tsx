import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useTema } from "@/context/TemaContext";
import { useGjuha } from "@/i18n/GjuhaContext";
import { ngarkoFotoArtikulli, zgjidhFoto } from "@/lib/foto";
import { supabase } from "@/lib/supabase";
import type { MenuItem, Restaurant } from "@/types";

type Props = {
  restaurant: Restaurant | null;
  onClose: () => void;
};

// Modal për menaxhimin e menutë të një restoranti nga pronari.
export function MenaxhimiMenus({ restaurant, onClose }: Props) {
  const tema = useTema();
  const { t } = useGjuha();
  const [artikuj, setArtikuj] = useState<MenuItem[]>([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(false);
  const [dukeRuajtur, setDukeRuajtur] = useState(false);
  const [emri, setEmri] = useState("");
  const [pershkrimi, setPershkrimi] = useState("");
  const [cmimi, setCmimi] = useState("");
  const [kategoria, setKategoria] = useState("");
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [dukeRedaktuar, setDukeRedaktuar] = useState<string | null>(null);

  const ngarko = useCallback(async () => {
    if (!restaurant) return;
    setDukeNgarkuar(true);
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("category", { ascending: true });

    if (error) {
      Alert.alert(t("Nuk u morën të dhënat"), error.message);
    } else {
      setArtikuj((data as MenuItem[]) ?? []);
    }
    setDukeNgarkuar(false);
  }, [restaurant, t]);

  useEffect(() => {
    if (restaurant) {
      setEmri("");
      setPershkrimi("");
      setCmimi("");
      setKategoria("");
      setFotoUri(null);
      setFotoUrl(null);
      setDukeRedaktuar(null);
      void ngarko();
    }
  }, [restaurant, ngarko]);

  function zgjidhArtikullin(item: MenuItem) {
    setDukeRedaktuar(item.id);
    setEmri(item.name_sq || item.name || "");
    setPershkrimi(item.description_sq || item.description || "");
    setCmimi(String(item.price));
    setKategoria(item.category || "");
    setFotoUri(null);
    setFotoUrl(item.image_url ?? null);
  }

  function pastroFormularin() {
    setDukeRedaktuar(null);
    setEmri("");
    setPershkrimi("");
    setCmimi("");
    setKategoria("");
    setFotoUri(null);
    setFotoUrl(null);
  }

  async function zgjidhFotonArtikullit() {
    const uri = await zgjidhFoto();
    if (uri) setFotoUri(uri);
  }

  async function ruaj() {
    if (!restaurant) return;
    const cmim = Number(cmimi.replace(",", "."));
    if (!emri.trim()) {
      Alert.alert(t("Gabim"), t("Emri i artikullit është i detyrueshëm."));
      return;
    }
    if (!Number.isFinite(cmim) || cmim <= 0) {
      Alert.alert(t("Gabim"), t("Shkruani një çmim të vlefshëm."));
      return;
    }

    const teDhenat: Record<string, unknown> = {
      name: emri.trim(),
      name_sq: emri.trim(),
      description_sq: pershkrimi.trim() || null,
      price: cmim,
      category: kategoria.trim() || null,
    };

    setDukeRuajtur(true);
    try {
      if (fotoUri) {
        teDhenat.image_url = await ngarkoFotoArtikulli(
          restaurant.id,
          dukeRedaktuar ?? "ri",
          fotoUri
        );
      }

      const { error } = dukeRedaktuar
        ? await supabase.from("menu_items").update(teDhenat).eq("id", dukeRedaktuar)
        : await supabase.from("menu_items").insert({
            ...teDhenat,
            restaurant_id: restaurant.id,
            is_available: true,
          });

      if (error) {
        Alert.alert(
          t("Nuk u ruajt"),
          `${error.message}${t("\n\nEkzekuto supabase/j9-menu-pronari.sql në Supabase → SQL Editor.")}`
        );
        return;
      }

      pastroFormularin();
      await ngarko();
      Alert.alert(t("Sukses"), t("Artikulli u ruajt."));
    } catch (e) {
      Alert.alert(t("Gabim"), (e as Error).message);
    } finally {
      setDukeRuajtur(false);
    }
  }

  function fshi(item: MenuItem) {
    Alert.alert(
      t("Fshi artikullin"),
      t('A jeni i sigurt që dëshironi të fshini "{emri}"?', { emri: item.name_sq || item.name || "" }),
      [
        { text: t("Anulo"), style: "cancel" },
        {
          text: t("Fshi"),
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase.from("menu_items").delete().eq("id", item.id);
            if (error) {
              Alert.alert(t("Nuk u fshi"), error.message);
              return;
            }
            await ngarko();
          },
        },
      ]
    );
  }

  async function ndryshoDisponueshmerin(item: MenuItem) {
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: item.is_available === false })
      .eq("id", item.id);
    if (error) {
      Alert.alert(t("Nuk u ndryshua"), error.message);
      return;
    }
    await ngarko();
  }

  return (
    <Modal visible={restaurant !== null} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.kontejner, { backgroundColor: tema.sfond }]}>
        <View style={styles.koka}>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.mbyll, { color: tema.kryesor }]}>‹ {t("Prapa")}</Text>
          </TouchableOpacity>
          <Text style={[styles.titulli, { color: tema.tekst }]}>
            {t("Menuja")}: {restaurant?.name_sq || restaurant?.name}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.trupi}>
          <Text style={[styles.seksion, { color: tema.tekst }]}>{t("Artikujt")}</Text>
          {dukeNgarkuar ? (
            <ActivityIndicator color={tema.kryesor} style={{ marginVertical: 16 }} />
          ) : artikuj.length === 0 ? (
            <Text style={[styles.bosh, { color: tema.tekstDytësor }]}>
              {t("Nuk ka artikuj. Shtoni të parin më poshtë.")}
            </Text>
          ) : (
            artikuj.map((item) => (
              <View key={item.id} style={[styles.rresht, { backgroundColor: tema.kart, borderColor: tema.kufi }]}>
                {item.image_url ? (
                  <Image source={{ uri: item.image_url }} style={styles.fotoVogel} resizeMode="cover" />
                ) : null}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.emri, { color: tema.tekst }]}>{item.name_sq || item.name}</Text>
                  <Text style={[styles.meta, { color: tema.tekstDytësor }]}>
                    €{Number(item.price).toFixed(2)} · {item.category || t("Pa kategori")} ·{" "}
                    {item.is_available === false ? t("Jo disponibël") : t("Disponibël")}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => ndryshoDisponueshmerin(item)}>
                  <Text style={[styles.veprim, { color: tema.kryesor }]}>↻</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => zgjidhArtikullin(item)}>
                  <Text style={[styles.veprim, { color: tema.kryesor }]}>✎</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => fshi(item)}>
                  <Text style={styles.veprimFshi}>🗑</Text>
                </TouchableOpacity>
              </View>
            ))
          )}

          <Text style={[styles.seksion, { color: tema.tekst, marginTop: 20 }]}>
            {dukeRedaktuar ? t("Ndrysho artikullin") : t("Shto artikull")}
          </Text>

          <Text style={[styles.etiketa, { color: tema.tekst }]}>{t("Emri *")}</Text>
          <TextInput
            style={[styles.fusha, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart }]}
            value={emri}
            onChangeText={setEmri}
            placeholder={t("p.sh. Hamburger")}
            placeholderTextColor={tema.tekstDytësor}
          />

          <Text style={[styles.etiketa, { color: tema.tekst }]}>{t("Përshkrimi")}</Text>
          <TextInput
            style={[styles.fusha, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart }]}
            value={pershkrimi}
            onChangeText={setPershkrimi}
            placeholder={t("p.sh. Me djathë dhe sallatë")}
            placeholderTextColor={tema.tekstDytësor}
          />

          <Text style={[styles.etiketa, { color: tema.tekst }]}>{t("Çmimi (€) *")}</Text>
          <TextInput
            style={[styles.fusha, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart }]}
            value={cmimi}
            onChangeText={setCmimi}
            placeholder="4.50"
            placeholderTextColor={tema.tekstDytësor}
            keyboardType="decimal-pad"
          />

          <Text style={[styles.etiketa, { color: tema.tekst }]}>{t("Kategoria")}</Text>
          <TextInput
            style={[styles.fusha, { borderColor: tema.kufi, color: tema.tekst, backgroundColor: tema.kart }]}
            value={kategoria}
            onChangeText={setKategoria}
            placeholder={t("p.sh. Fast Food")}
            placeholderTextColor={tema.tekstDytësor}
          />

          <Text style={[styles.etiketa, { color: tema.tekst }]}>{t("Fotografia e artikullit (opsionale)")}</Text>
          {fotoUri || fotoUrl ? (
            <Image
              source={{ uri: fotoUri ?? fotoUrl ?? "" }}
              style={styles.fotoParapamje}
              resizeMode="cover"
            />
          ) : null}
          <TouchableOpacity
            style={[styles.fotoButon, { borderColor: tema.kryesor, backgroundColor: tema.kryesorSfond }]}
            onPress={() => void zgjidhFotonArtikullit()}
            accessibilityRole="button"
          >
            <Text style={[styles.fotoButonTekst, { color: tema.kryesor }]}>
              📷 {t(fotoUri || fotoUrl ? "Ndrysho foton e artikullit" : "Zgjidh foto nga telefoni")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.ruaj, { backgroundColor: tema.kryesor }]}
            onPress={ruaj}
            disabled={dukeRuajtur}
          >
            <Text style={styles.ruajTeksti}>
              {dukeRuajtur
                ? t("Po ruhet...")
                : dukeRedaktuar
                  ? t("Ruaj ndryshimet")
                  : t("Shto artikullin")}
            </Text>
          </TouchableOpacity>

          {dukeRedaktuar ? (
            <Pressable onPress={pastroFormularin}>
              <Text style={[styles.anulo, { color: tema.tekstDytësor }]}>{t("Anulo redaktimin")}</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  kontejner: { flex: 1 },
  koka: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 10, gap: 4 },
  mbyll: { fontSize: 15, fontWeight: "700" },
  titulli: { fontSize: 20, fontWeight: "800" },
  trupi: { padding: 18, paddingBottom: 40, gap: 4 },
  seksion: { fontSize: 16, fontWeight: "800", marginBottom: 8 },
  bosh: { fontSize: 13, fontStyle: "italic", marginVertical: 12 },
  rresht: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  fotoVogel: { width: 48, height: 48, borderRadius: 8, backgroundColor: "#EDE9FE" },
  fotoParapamje: { width: "100%", height: 140, borderRadius: 12, marginTop: 8, backgroundColor: "#EDE9FE" },
  fotoButon: { marginTop: 8, borderWidth: 1.5, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  fotoButonTekst: { fontSize: 13, fontWeight: "700" },
  emri: { fontSize: 14, fontWeight: "700" },
  meta: { fontSize: 12, marginTop: 2 },
  veprim: { fontSize: 20, paddingHorizontal: 4 },
  veprimFshi: { fontSize: 18, paddingHorizontal: 4 },
  etiketa: { fontSize: 12, fontWeight: "700", marginTop: 10 },
  fusha: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  ruaj: { marginTop: 18, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  ruajTeksti: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  anulo: { textAlign: "center", paddingVertical: 12, fontSize: 13 },
});
