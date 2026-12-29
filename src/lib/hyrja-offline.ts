import type { University } from "@/types";

import { validoFjalekalimin } from "./fjalekalimi";
import type { Perdoruesi } from "./hyrja";

// K3 pa internet: të njëjtat funksione si hyrja.ts (Supabase Auth), por llogaritë jetojnë vetëm në
// kujtesën e aplikacionit dhe humbin kur ai riniset. Ndizet pa ndryshuar kod, me EXPO_PUBLIC_OFFLINE=1.
// Ndarjen e të dhënave sipas llogarisë e bën vetëm serveri (RLS), prandaj pa internet të gjitha
// llogaritë shohin të njëjtat të dhëna.

const llogarite = new Map<string, { id: string; fjalekalimi: string }>();
let aktuali: Perdoruesi | null = null;
const degjuesit = new Set<(p: Perdoruesi | null, gabimProfili?: string | null) => void>();

function njofto() {
  degjuesit.forEach((d) => d(aktuali, null));
}

function perdoruesiOffline(id: string, email: string): Perdoruesi {
  return {
    id,
    email,
    role: "student",
    university: null,
    full_name: null,
  };
}

// Mesazhet janë ato të Supabase Auth, që gabimet në ekran të duken njësoj.
export async function hyr(email: string, fjalekalimi: string): Promise<void> {
  const e = email.trim().toLowerCase();
  const ll = llogarite.get(e);
  if (!ll || ll.fjalekalimi !== fjalekalimi) throw new Error("Invalid login credentials");
  aktuali = perdoruesiOffline(ll.id, e);
  njofto();
}

const DOMENET_STUDENTEVE: Record<University, string> = {
  umib: "@umib.net",
  ibcmitrovica: "@ibcmitrovica.eu",
};

export async function krijoLlogari(
  email: string,
  fjalekalimi: string,
  universiteti: University
): Promise<"hyri" | "konfirmo"> {
  const e = email.trim().toLowerCase();
  if (universiteti !== "umib" && universiteti !== "ibcmitrovica") throw new Error("Zgjidh universitetin.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new Error("Unable to validate email address: invalid format");
  const domeniPritur = DOMENET_STUDENTEVE[universiteti];
  if (!e.endsWith(domeniPritur)) {
    throw new Error(
      universiteti === "umib"
        ? 'Për Universitetin "Isa Boletini" përdor email @umib.net.'
        : "Për IBCM përdor email @ibcmitrovica.eu."
    );
  }
  const gabimFjalekalimi = validoFjalekalimin(fjalekalimi);
  if (gabimFjalekalimi) {
    throw new Error(`Fjalëkalimi nuk plotëson kërkesën: ${gabimFjalekalimi}.`);
  }
  if (llogarite.has(e)) throw new Error("User already registered");
  llogarite.set(e, { id: `offline-${llogarite.size + 1}`, fjalekalimi });
  await hyr(e, fjalekalimi);
  return "hyri";
}

export async function dergoEmailRikuperimi(): Promise<void> {
  throw new Error("Rikuperimi i fjalëkalimit kërkon lidhje me internetin.");
}

export async function perditesoFjalekalimin(fjalekalimi: string): Promise<void> {
  const gabimFjalekalimi = validoFjalekalimin(fjalekalimi);
  if (gabimFjalekalimi) throw new Error(gabimFjalekalimi);
  if (!aktuali) throw new Error("Nuk jeni të kyçur.");
  const e = aktuali.email;
  const ll = llogarite.get(e);
  if (ll) llogarite.set(e, { ...ll, fjalekalimi });
}

export async function dil(): Promise<void> {
  aktuali = null;
  njofto();
}

export function degjoSesionin(
  ndryshoi: (p: Perdoruesi | null, gabimProfili?: string | null) => void
): () => void {
  degjuesit.add(ndryshoi);
  ndryshoi(aktuali, null);
  return () => {
    degjuesit.delete(ndryshoi);
  };
}
