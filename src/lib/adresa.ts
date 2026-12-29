import * as Location from "expo-location";

import { RRUGET_E_MITROVICES, type Rruga } from "@/data/rrugemit";

export type { Rruga };

// Adresat në Mitrovicë: numri i telefonit me +383, rrugë ekzistuese nga OpenStreetMap dhe GPS.
const KUFIRI_MITROVICES = { latMin: 42.84, latMax: 42.97, lonMin: 20.78, lonMax: 20.94 };

function paDiakritike(teksti: string): string {
  return teksti
    .toLocaleLowerCase("sq")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/š/g, "s")
    .replace(/č/g, "c")
    .replace(/ć/g, "c")
    .replace(/ž/g, "z")
    .trim();
}

function normalizoEmrinRruges(teksti: string): string {
  return paDiakritike(teksti).replace(/^rruga\s+/, "").replace(/\s+/g, " ");
}

/** Etiketa e rrugës në formular dhe në porosi. */
export function etiketaRruges(emer: string): string {
  if (/^(rruga|bulevardi|sheshi|ura|korzo)\b/i.test(emer)) return emer;
  return `Rruga ${emer}`;
}

/** Pjesën vendase të numrit (p.sh. "044 123 456" ose "+383 44 123 456") e kthen në "44 123 456". */
export function normalizoNumrinVendor(teksti: string): string {
  let shifra = teksti.replace(/\D/g, "");
  if (shifra.startsWith("00383")) shifra = shifra.slice(5);
  else if (shifra.startsWith("383")) shifra = shifra.slice(3);
  if (shifra.startsWith("0")) shifra = shifra.slice(1);
  shifra = shifra.slice(0, 8);
  if (shifra.length <= 2) return shifra;
  return `${shifra.slice(0, 2)} ${shifra.slice(2, 5)}${shifra.length > 5 ? " " + shifra.slice(5) : ""}`;
}

/** Validon numrin vendas të Kosovës (044–049 celular, 028 fiks në Mitrovicë) dhe e kthen në formatin +383 XX XXX XXX. */
export function normalizoTelefonin(teksti: string): string | null {
  const vendor = normalizoNumrinVendor(teksti).replace(/\s/g, "");
  if (!/^(4[3-9]|28)\d{6}$/.test(vendor)) return null;
  return `+383 ${vendor.slice(0, 2)} ${vendor.slice(2, 5)} ${vendor.slice(5)}`;
}

/** Kërkon rrugët ekzistuese që përputhen me tekstin e shkruar nga përdoruesi. */
export function kërkoRrugat(teksti: string, kufi = 10): Rruga[] {
  const pyetja = normalizoEmrinRruges(teksti);
  if (!pyetja) return RRUGET_E_MITROVICES.slice(0, kufi);

  const fillojnë: Rruga[] = [];
  const përmbajnë: Rruga[] = [];
  for (const rruga of RRUGET_E_MITROVICES) {
    const emri = normalizoEmrinRruges(rruga.emer);
    if (emri.startsWith(pyetja)) fillojnë.push(rruga);
    else if (emri.includes(pyetja)) përmbajnë.push(rruga);
  }
  return [...fillojnë, ...përmbajnë].slice(0, kufi);
}

/** Pranon vetëm një rrugë ekzistuese të listës; tekst i lirë kthehet null. */
export function gjejRrugenSipasTekstit(teksti: string): Rruga | null {
  const pyetja = normalizoEmrinRruges(teksti);
  if (!pyetja) return null;
  return (
    RRUGET_E_MITROVICES.find((r) => normalizoEmrinRruges(r.emer) === pyetja) ??
    RRUGET_E_MITROVICES.find((r) => normalizoEmrinRruges(r.emer).startsWith(pyetja)) ??
    null
  );
}

export function eshteBrendaMitrovices(lat: number, lon: number): boolean {
  return (
    lat >= KUFIRI_MITROVICES.latMin &&
    lat <= KUFIRI_MITROVICES.latMax &&
    lon >= KUFIRI_MITROVICES.lonMin &&
    lon <= KUFIRI_MITROVICES.lonMax
  );
}

function largesiaMetra(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6_371_000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Rruga më e afërt nga lista zyrtare e rrugëve, brenda 1.5 km nga pika GPS. */
export function gjejRrugenMeAfer(lat: number, lon: number, kufiMetra = 1500): Rruga | null {
  let meAfer: Rruga | null = null;
  let largesiaMin = kufiMetra;
  for (const rruga of RRUGET_E_MITROVICES) {
    const d = largesiaMetra(lat, lon, rruga.lat, rruga.lon);
    if (d < largesiaMin) {
      largesiaMin = d;
      meAfer = rruga;
    }
  }
  return meAfer;
}

export type RezultatiGps = {
  rruga: Rruga;
  lat: number;
  lon: number;
  burimi: "nominatim" | "meAfer";
};

/** Reverse-geocoding me Nominatim (OSM); nëse nuk përgjigjet, përdor rrugën më të afërt nga lista. */
async function gjejRrugenNgaKoordinatat(lat: number, lon: number): Promise<Rruga | null> {
  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}` +
      `&zoom=17&accept-language=sq`;
    const pergjigja = await fetch(url, {
      headers: { "User-Agent": "UniBite/1.0 (Mitrovica student app)" },
    });

    if (!pergjigja.ok) return null;
    const teDhenat = (await pergjigja.json()) as { address?: Record<string, string> };
    const emri = teDhenat.address?.road ?? teDhenat.address?.pedestrian ?? teDhenat.address?.footway;
    return emri ? gjejRrugenSipasTekstit(emri) : null;
  } catch {
    return null;
  }
}

/** Kërkon lejen + pozicionin aktual GPS dhe e përputh me një rrugë ekzistuese të Mitrovicës. */
export async function marrLokacioninMeGps(): Promise<RezultatiGps> {
  const leja = await Location.requestForegroundPermissionsAsync();
  if (leja.status !== "granted") {
    throw new Error("Leja për lokacionin u refuzua. Zgjidh rrugën nga lista.");
  }

  const pozicioni = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  const { latitude, longitude } = pozicioni.coords;

  if (!eshteBrendaMitrovices(latitude, longitude)) {
    throw new Error("Jeni jashtë Mitrovicës. Dorëzimi është vetëm brenda qytetit.");
  }

  const ngaNominatim = await gjejRrugenNgaKoordinatat(latitude, longitude);
  if (ngaNominatim) {
    return { rruga: ngaNominatim, lat: latitude, lon: longitude, burimi: "nominatim" };
  }

  const meAfer = gjejRrugenMeAfer(latitude, longitude);
  if (meAfer) {
    return { rruga: meAfer, lat: latitude, lon: longitude, burimi: "meAfer" };
  }

  throw new Error("Nuk u gjet rrugë ekzistuese pranë pozicionit tuaj. Zgjidh rrugën nga lista.");
}
