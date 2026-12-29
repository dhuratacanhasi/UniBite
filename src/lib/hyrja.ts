import type { Session } from "@supabase/supabase-js";

import type { University, UserRole } from "@/types";

import { validoFjalekalimin } from "./fjalekalimi";
import { supabase } from "./supabase";

// Hyrja në llogari me Supabase Auth (email + fjalëkalim).
// hyrja-offline.ts ka të njëjtat funksione pa internet; sesioni.tsx zgjedh njërin prej tyre.

export type Perdoruesi = {
  id: string;
  email: string;
  role: UserRole;
  university: University | null;
  full_name: string | null;
};

const PROFILE_SELECT = "role, university, full_name" as const;
const GABIM_PROFILI =
  "Profili nuk mund të lexohej. Kontrollo lidhjen ose kontakto administratorin.";

function ngaSesioniBaze(sesioni: Session): { id: string; email: string } {
  return { id: sesioni.user.id, email: sesioni.user.email ?? "" };
}

function eshteRol(vlera: unknown): vlera is UserRole {
  return vlera === "student" || vlera === "restaurant_owner" || vlera === "admin";
}

function eshteUniversitet(vlera: unknown): vlera is University {
  return vlera === "umib" || vlera === "ibcmitrovica";
}

async function lexoProfilin(
  sesioni: Session
): Promise<{ perdoruesi: Perdoruesi | null; gabim: string | null }> {
  const baza = ngaSesioniBaze(sesioni);
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_SELECT)
    .eq("id", baza.id)
    .maybeSingle();

  if (error || !data) {
    return { perdoruesi: null, gabim: GABIM_PROFILI };
  }

  const role = data.role;
  const university = data.university;
  const fullName = data.full_name;

  if (!eshteRol(role)) {
    return { perdoruesi: null, gabim: GABIM_PROFILI };
  }

  return {
    perdoruesi: {
      ...baza,
      role,
      university: eshteUniversitet(university) ? university : null,
      full_name: typeof fullName === "string" ? fullName : null,
    },
    gabim: null,
  };
}

export async function hyr(email: string, fjalekalimi: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password: fjalekalimi });
  if (error) throw new Error(error.message);
}

const DOMENET_STUDENTEVE: Record<University, string> = {
  umib: "@umib.net",
  ibcmitrovica: "@ibcmitrovica.eu",
};

function validoRegjistriminStudent(email: string, universiteti: University): string {
  const emailPastër = email.trim().toLowerCase();
  if (!eshteUniversitet(universiteti)) {
    return "Zgjidh universitetin.";
  }
  const domeniPritur = DOMENET_STUDENTEVE[universiteti];
  if (!emailPastër.endsWith(domeniPritur)) {
    if (universiteti === "umib") {
      return "Për Universitetin \"Isa Boletini\" përdor email @umib.net.";
    }
    return "Për IBCM përdor email @ibcmitrovica.eu.";
  }
  return "";
}

export async function krijoLlogari(
  email: string,
  fjalekalimi: string,
  universiteti: University
): Promise<"hyri" | "konfirmo"> {
  const emailPastër = email.trim().toLowerCase();
  const gabimValidimi = validoRegjistriminStudent(emailPastër, universiteti);
  if (gabimValidimi) throw new Error(gabimValidimi);
  const gabimFjalekalimi = validoFjalekalimin(fjalekalimi);
  if (gabimFjalekalimi) {
    throw new Error(`Fjalëkalimi nuk plotëson kërkesën: ${gabimFjalekalimi}.`);
  }

  const { data, error } = await supabase.auth.signUp({
    email: emailPastër,
    password: fjalekalimi,
    options: {
      data: {
        university: universiteti,
      },
    },
  });
  if (error) throw new Error(error.message);
  return data.session ? "hyri" : "konfirmo";
}

/** Dërgon email-in e rikuperimit me lidhjen që hapet përsëri në app përmes unibite://reset-password. */
export async function dergoEmailRikuperimi(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: "unibite://reset-password",
  });
  if (error) throw new Error(error.message);
}

/** Përditëson fjalëkalimin pasi përdoruesi ka hapur lidhjen e rikuperimit. */
export async function perditesoFjalekalimin(fjalekalimi: string): Promise<void> {
  const gabimFjalekalimi = validoFjalekalimin(fjalekalimi);
  if (gabimFjalekalimi) {
    throw new Error(`Fjalëkalimi nuk plotëson kërkesën: ${gabimFjalekalimi}.`);
  }
  const { error } = await supabase.auth.updateUser({ password: fjalekalimi });
  if (error) throw new Error(error.message);
}

export async function dil(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export function degjoSesionin(
  ndryshoi: (p: Perdoruesi | null, gabimProfili?: string | null) => void
): () => void {
  let versioni = 0;

  const trajto = async (sesioni: Session | null) => {
    const v = ++versioni;
    if (!sesioni) {
      ndryshoi(null, null);
      return;
    }

    try {
      const rezultati = await lexoProfilin(sesioni);
      if (v !== versioni) return;
      ndryshoi(rezultati.perdoruesi, rezultati.gabim);
    } catch {
      if (v !== versioni) return;
      ndryshoi(null, GABIM_PROFILI);
    }
  };

  void trajtoFillimin();

  async function trajtoFillimin() {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        ndryshoi(null, GABIM_PROFILI);
        return;
      }
      await trajto(data.session);
    } catch {
      ndryshoi(null, GABIM_PROFILI);
    }
  }

  const { data } = supabase.auth.onAuthStateChange((_ngjarja, sesioni) => {
    void trajto(sesioni);
  });

  return () => {
    versioni += 1;
    data.subscription.unsubscribe();
  };
}
