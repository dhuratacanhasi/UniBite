import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// #region burimi
// Me EXPO_PUBLIC_OFFLINE=1 (K3 pa internet) hyrja punon me llogari në memorie; pa të, me Supabase Auth.
// Ndërrimi nuk kërkon ndryshim kodi, si te src/data/burimi.ts i javës 5.
import type * as Supabase from "./hyrja";
import * as offline from "./hyrja-offline";

const burimi: typeof Supabase =
  process.env.EXPO_PUBLIC_OFFLINE === "1"
    ? (offline satisfies typeof Supabase) // tsc kontrollon që offline ka të njëjtat funksione
    : require("./hyrja"); // ngarkohet vetëm kur duhet: offline, klienti i Supabase s'krijohet fare

export type { Perdoruesi } from "./hyrja";
export const { hyr, krijoLlogari, dil, dergoEmailRikuperimi, perditesoFjalekalimin } = burimi;
// #endregion

// #region sesioni
// Sesioni i ndarë për gjithë aplikacionin: kush ka hyrë (ose null), roli i tij dhe a po lexohet ende.
// Nëse sesioni ekziston por profili nuk mund të lexohet, qasja bllokohet dhe kthehet gabim.
type Sesioni = {
  perdoruesi: Supabase.Perdoruesi | null;
  dukeLexuar: boolean;
  gabimProfili: string | null;
};

const SesioniContext = createContext<Sesioni>({
  perdoruesi: null,
  dukeLexuar: true,
  gabimProfili: null,
});

export function SesioniProvider({ children }: { children: ReactNode }) {
  const [sesioni, setSesioni] = useState<Sesioni>({
    perdoruesi: null,
    dukeLexuar: true,
    gabimProfili: null,
  });

  useEffect(
    () =>
      burimi.degjoSesionin((perdoruesi, gabimProfili) =>
        setSesioni({ perdoruesi, dukeLexuar: false, gabimProfili: gabimProfili ?? null })
      ),
    []
  );

  return <SesioniContext.Provider value={sesioni}>{children}</SesioniContext.Provider>;
}

export function useSesioni(): Sesioni {
  return useContext(SesioniContext);
}
// #endregion
