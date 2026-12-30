import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

import { supabase } from "@/lib/supabase";

// Fotot e restoranteve dhe të artikujve ruhen në Supabase Storage (bucket publik).
// Rregullat e qasjes (RLS) janë në supabase/storage-foto.sql.
const bucket = "unibite-foto";

/** Hap galerinë e telefonit. Kthimi null do të thotë anulim ose leje e refuzuar (pa crash). */
export async function zgjidhFoto(): Promise<string | null> {
  try {
    const leja = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!leja.granted) {
      Alert.alert(
        "Leja e fotove është refuzuar",
        "Për të ndryshuar foto duhet të lejoni qasje në galeri nga cilësimet e telefonit."
      );
      return null;
    }

    const rezultati = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (rezultati.canceled || !rezultati.assets?.[0]?.uri) return null;
    return rezultati.assets[0].uri;
  } catch {
    Alert.alert("Nuk u hap galeria", "Kontrollo lejet e telefonit dhe provo përsëri.");
    return null;
  }
}

/** Ngarkon foton në Storage dhe kthen URL-në publike. */
export async function ngarkoFoto(rreuga: string, uri: string): Promise<string> {
  const pergjigja = await fetch(uri);
  const foto = await pergjigja.blob();
  const tipi = foto.type || "image/jpeg";

  const { error } = await supabase.storage
    .from(bucket)
    .upload(rreuga, foto, { contentType: tipi, upsert: true });

  if (error) {
    throw new Error(
      `${error.message}\n\nEkzekuto supabase/storage-foto.sql në Supabase → SQL Editor.`
    );
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(rreuga);
  if (!data.publicUrl) throw new Error("Nuk u mor URL e fotos.");
  return data.publicUrl;
}

/** Foto e restorantit: restoranti/{id}/{koha}.jpg */
export async function ngarkoFotoRestoranti(restorantId: string, uri: string): Promise<string> {
  return ngarkoFoto(`restoranti/${restorantId}/${Date.now()}.jpg`, uri);
}

/** Foto e artikullit të menutë: menuja/{restorantId}/{artikullId}-{koha}.jpg */
export async function ngarkoFotoArtikulli(
  restorantId: string,
  artikullId: string,
  uri: string
): Promise<string> {
  return ngarkoFoto(`menuja/${restorantId}/${artikullId}-${Date.now()}.jpg`, uri);
}
