import { Image, View } from "react-native";
import { SplashScreen, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { ButoniDil } from "@/components/ButoniDil";
import { ButoniGjuhes } from "@/components/ButoniGjuhes";
import { ButoniHyr } from "@/components/ButoniHyr";
import { ButoniProfili } from "@/components/ButoniProfili";
import { ButoniTema } from "@/components/ButoniTema";
import { BesnikeriaProvider } from "@/context/BesnikeriaContext";
import { CartProvider } from "@/context/CartContext";
import { LokacioniProvider } from "@/context/LokacioniContext";
import { PorositeProvider } from "@/context/PorositeContext";
import { TemaProvider, useModaliteti, useTema } from "@/context/TemaContext";
import { VizitoriProvider, useVizitori } from "@/context/VizitoriContext";
import { GjuhaProvider, useGjuha } from "@/i18n/GjuhaContext";
import { NjoftimeSipasRolit } from "@/lib/njoftime-rolit";
import { SesioniProvider, useSesioni } from "@/lib/sesioni";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GjuhaProvider>
      <TemaProvider>
        <SesioniProvider>
          <VizitoriProvider>
            <LokacioniProvider>
              <BesnikeriaProvider>
                <CartProvider>
                  <PorositeProvider>
                    <NjoftimeSipasRolit />
                    <Harta />
                  </PorositeProvider>
                </CartProvider>
              </BesnikeriaProvider>
            </LokacioniProvider>
          </VizitoriProvider>
        </SesioniProvider>
      </TemaProvider>
    </GjuhaProvider>
  );
}

// #region harta
// Roli lexohet nga sesioni/profili. Student/vizitor shfletojnë, owner/admin kanë panele të veçanta.
// Nëse profili mungon ose ka gabim, qasja e autentikuar bllokohet pa caktuar rol automatikisht.
function Harta() {
  const { perdoruesi, dukeLexuar, gabimProfili } = useSesioni();
  const { eshteVizitor } = useVizitori();
  const { t } = useGjuha();
  const tema = useTema();
  const { modalitetiAktiv } = useModaliteti();
  if (!dukeLexuar) SplashScreen.hide();

  if (dukeLexuar) return null;

  const roli = perdoruesi?.role;
  const kaGabimProfili = !!gabimProfili && !perdoruesi;
  const eshteStudent = roli === "student";
  const eshteOwner = roli === "restaurant_owner";
  const eshteAdmin = roli === "admin";
  const mundTeShfletoje = eshteStudent || eshteVizitor;
  const kaLlogari = !!perdoruesi;
  const kaAkses = kaLlogari || eshteVizitor;
  const anon = !perdoruesi && !eshteVizitor && !kaGabimProfili;

  return (
    <>
      <StatusBar style={modalitetiAktiv === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: modalitetiAktiv === "dark" ? "#24133F" : "#FFFFFF",
          },
          headerTintColor: modalitetiAktiv === "dark" ? "#FFFFFF" : "#5B21B6",
          headerTitleAlign: "left",
          headerTitleStyle: { fontWeight: "700" },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: tema.sfond },
          headerTitle: () => <LogoHeader />,
          headerRight: () => <ButoniTema />,
        }}
      >
      <Stack.Protected guard={kaGabimProfili}>
        <Stack.Screen name="gabim-profili" options={{ title: "UniBite", headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={kaAkses}>
        <Stack.Screen
          name="index"
          options={{
            headerBackVisible: false,
            headerRight: () =>
              eshteStudent || eshteVizitor ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingRight: 4 }}>
                  <ButoniTema />
                  <ButoniGjuhes />
                  {perdoruesi ? (
                    <>
                      <ButoniProfili />
                      <ButoniDil />
                    </>
                  ) : (
                    <ButoniHyr />
                  )}
                </View>
              ) : (
                <ButoniDil />
              ),
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={kaLlogari || eshteVizitor}>
        <Stack.Screen name="restaurant/[id]" options={{ title: t("Menuja") }} />
      </Stack.Protected>

      <Stack.Protected guard={kaLlogari}>
        <Stack.Screen name="profili" options={{ title: t("Profili im") }} />
        <Stack.Screen
          name="add-restaurant"
          options={{ title: t("Shto Restorant"), presentation: "modal" }}
        />
      </Stack.Protected>

      <Stack.Protected guard={mundTeShfletoje}>
        <Stack.Screen name="cart" options={{ title: t("Shporta") }} />
        <Stack.Screen name="checkout" options={{ title: t("Porosia") }} />
        <Stack.Screen
          name="shperblimet"
          options={{ title: t("Shpërblimet"), headerBackVisible: false }}
        />
        <Stack.Screen
          name="porosite"
          options={{ title: t("Porositë e mia"), headerBackVisible: false }}
        />
      </Stack.Protected>

      <Stack.Protected guard={eshteOwner}>
        <Stack.Screen
          name="owner/index"
          options={{
            title: t("Paneli i Pronarit"),
            headerRight: () => (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <ButoniTema />
                <ButoniDil />
              </View>
            ),
          }}
        />
        <Stack.Screen
          name="porosite-restorantit/[id]"
          options={{ title: t("Porositë e restorantit") }}
        />
      </Stack.Protected>

      <Stack.Protected guard={eshteAdmin}>
        <Stack.Screen
          name="admin/index"
          options={{
            title: t("Paneli i Administratorit"),
            headerRight: () => (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <ButoniTema />
                <ButoniDil />
              </View>
            ),
          }}
        />
        <Stack.Screen name="admin/perdoruesit" options={{ title: t("Përdoruesit") }} />
        <Stack.Screen name="admin/restorantet" options={{ title: t("Restorantet") }} />
        <Stack.Screen name="admin/porosite" options={{ title: t("Porositë") }} />
      </Stack.Protected>

      <Stack.Protected guard={kaAkses || anon}>
        <Stack.Screen name="forgot-password" options={{ title: t("Rikupero fjalëkalimin"), headerShown: false }} />
        <Stack.Screen name="reset-password" options={{ title: t("Fjalëkalim i ri"), headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={anon}>
        <Stack.Screen name="hyrja" options={{ title: t("Hyrja"), headerShown: false }} />
        <Stack.Screen name="regjistrimi" options={{ title: t("Krijo llogari"), headerShown: false }} />
      </Stack.Protected>
      </Stack>
    </>
  );
}
// #endregion

function LogoHeader() {
  const { modalitetiAktiv } = useModaliteti();

  return (
    <Image
      source={require("../../assets/images/unibite-logo-horizontal.png")}
      style={{
        width: 122,
        height: 38,
        tintColor: modalitetiAktiv === "dark" ? "#F5F3FF" : undefined,
      }}
      resizeMode="contain"
      accessibilityLabel="UniBite"
    />
  );
}
