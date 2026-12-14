import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Appearance } from "react-native";
import "expo-sqlite/localStorage/install";

export type Modaliteti = "light" | "dark";

export type Tema = {
  kryesor: string;
  kryesorSfond: string;
  sfond: string;
  kart: string;
  tekst: string;
  tekstDytësor: string;
  kufi: string;
  butonTekst: string;
};

const CELESI = "unibite_tema";

const temat: Record<Modaliteti, Tema> = {
  light: {
    kryesor: "#7C3AED",
    kryesorSfond: "#EDE9FE",
    sfond: "#F6F4FF",
    kart: "#FFFFFF",
    tekst: "#2E1065",
    tekstDytësor: "#6D28D9",
    kufi: "#DDD6FE",
    butonTekst: "#FFFFFF",
  },
  dark: {
    kryesor: "#A78BFA",
    kryesorSfond: "#35245A",
    sfond: "#15121D",
    kart: "#211C2B",
    tekst: "#F5F3FF",
    tekstDytësor: "#C4B5FD",
    kufi: "#40364F",
    butonTekst: "#FFFFFF",
  },
};

type TemaContextValue = {
  tema: Tema;
  modaliteti: Modaliteti;
  caktoModalitetin: (modaliteti: Modaliteti) => void;
};

const TemaContext = createContext<TemaContextValue>({
  tema: temat.light,
  modaliteti: "light",
  caktoModalitetin: () => {},
});

export function TemaProvider({ children }: { children: ReactNode }) {
  const [modaliteti, caktoModalitetin] = useState<Modaliteti>(() => {
    const ruajtur = globalThis.localStorage?.getItem(CELESI);
    return ruajtur === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    globalThis.localStorage?.setItem(CELESI, modaliteti);
    Appearance.setColorScheme(modaliteti);
  }, [modaliteti]);

  return (
    <TemaContext.Provider value={{ tema: temat[modaliteti], modaliteti, caktoModalitetin }}>
      {children}
    </TemaContext.Provider>
  );
}

export function useTema(): Tema {
  return useContext(TemaContext).tema;
}

export function useModaliteti() {
  const { modaliteti, caktoModalitetin } = useContext(TemaContext);
  return { modaliteti, caktoModalitetin };
}
