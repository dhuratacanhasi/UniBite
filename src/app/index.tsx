import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Link, Redirect, useFocusEffect, type Href } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ikona } from "@/components/Ikona";
import { OfertatJaves } from "@/components/OfertatJaves";
import { ShiritiPoshtem } from "@/components/ShiritiPoshtem";
import { useCart } from "@/context/CartContext";
import { useLokacioni } from "@/context/LokacioniContext";
import { useTema } from "@/context/TemaContext";
import { useVizitori } from "@/context/VizitoriContext";
import { useSesioni } from "@/lib/sesioni";
import { DEMO_RESTAURANTS } from "@/data/demo";
import { useGjuha } from "@/i18n/GjuhaContext";
import { bashkoKatalogun, plotesoRestorantin } from "@/lib/katalogu";
import { periudhaJoaktive } from "@/lib/datat";
import {
  AFATI_I_PRITJES_MS,
  gjendjaBosh,
  gjendjaNgaGabimi,
  gjendjaVonese,
  type Gjendja,
} from "@/lib/gjendja";
import { supabase } from "@/lib/supabase";
import { Restaurant } from "@/types";

export default function Home() {
  const { itemCount } = useCart();
  const { eshteVizitor, dilSiVizitor } = useVizitori();
  const { perdoruesi } = useSesioni();
  const { qyteti } = useLokacioni();
  const tema = useTema();
  const { t, eshteAnglisht } = useGjuha();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [gjendja, setGjendja] = useState<Gjendja | null>(null);

  async function fetchRestaurants(isRefreshing = false) {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setGjendja(null);

      // Vizitori shfleton demo-n lokale; Supabase kërkon llogari (RLS).
      if (eshteVizitor) {
        setRestaurants(DEMO_RESTAURANTS.map(plotesoRestorantin));
        return;
      }

      // Nëse përgjigjja vonohet më shumë se 10 sekonda, ndalim pritjen dhe
      // i shfaqim përdoruesit një mesazh njerëzor me mundësi përsëritjeje.
      const kontrolluesi = new AbortController();
      const afati = setTimeout(() => kontrolluesi.abort(), AFATI_I_PRITJES_MS);

      try {
        const { data, error } = await supabase
          .from("restaurants")
          .select("*")
          .order("name", { ascending: true })
          .abortSignal(kontrolluesi.signal);

        if (error) {
          setGjendja(gjendjaNgaGabimi(error.message));
          return;
        }

        setRestaurants(bashkoKatalogun(data || []));
      } catch (err) {
        setGjendja(
          kontrolluesi.signal.aborted ? gjendjaVonese() : gjendjaNgaGabimi((err as Error).message)
        );
      } finally {
        clearTimeout(afati);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchRestaurants();
    }, [eshteVizitor])
  );

  // Aplikacioni është dedikuar Mitrovicës; qyteti është fiks në krye.
  const teFiltruara = useMemo(
    () => restaurants.filter((r) => (r.city ?? "Mitrovicë") === qyteti),
    [restaurants, qyteti]
  );

  if (perdoruesi?.role === "restaurant_owner") return <Redirect href={"/owner" as Href} />;
  if (perdoruesi?.role === "admin") return <Redirect href={"/admin" as Href} />;

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: tema.sfond }]}>
        <ActivityIndicator size="large" color={tema.kryesor} />
        <Text style={[styles.loadingText, { color: tema.tekstDytësor }]}>{t("Po ngarkohen restorantet...")}</Text>
      </View>
    );
  }

  if (gjendja) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: tema.sfond }]}>
        {gjendja.figura === "restoranti" ? (
          <Ikona lloji="restoranti" velicina={48} boja={tema.kryesor} />
        ) : (
          <Text style={styles.gjendjaFigura}>{gjendja.figura}</Text>
        )}
        <Text style={[styles.errorTitle, { color: tema.tekst }]}>{t(gjendja.titulli)}</Text>
        <Text style={[styles.errorText, { color: tema.tekstDytësor }]}>{t(gjendja.mesazhi)}</Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: tema.kryesor }]}
          onPress={() => fetchRestaurants()}
        >
          <Text style={styles.retryButtonText}>{t(gjendja.veprimi)}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const bosh = gjendjaBosh();

  return (
    <View style={[styles.container, { backgroundColor: tema.sfond }]}>
      <FlatList
        data={teFiltruara}
        keyExtractor={(item) => item.id}
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <LinearGradient
              colors={["#7C3AED", "#5B21B6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.header}
            >
              <View style={styles.headerTop}>
                <View style={styles.headerTeksti}>
                  <Text style={styles.pershendetje}>{t("Përshëndetje")}</Text>
                  <Text style={styles.heading}>{t("Çka po hajmë sot?")}</Text>
                </View>

                <View
                  style={styles.lokacioni}
                  accessibilityLabel={t("Qyteti: {qyteti}", { qyteti })}
                >
                  <Ikona lloji="lokacioni" velicina={14} boja="#ffffff" />
                  <Text style={styles.lokacioniEmri} numberOfLines={1}>
                    {qyteti}
                  </Text>
                </View>
              </View>

              <Text style={styles.subtitle}>
                {eshteVizitor
                  ? t("{n} restorante · po shfletoni si vizitor", { n: teFiltruara.length })
                  : t("{n} restorante · gati për porosi", { n: teFiltruara.length })}
              </Text>

              <View style={styles.headerButtons}>
                <Link href="/cart" asChild>
                  <TouchableOpacity style={styles.cartButton}>
                    <Ikona lloji="shporta" velicina={17} boja="#5B21B6" />
                    <Text style={styles.cartButtonText}>{t("Shporta · {n}", { n: itemCount })}</Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </LinearGradient>

            {eshteVizitor && (
              <TouchableOpacity
                style={[styles.vizitorBanner, { backgroundColor: tema.kryesorSfond, borderColor: tema.kryesor }]}
                onPress={dilSiVizitor}
              >
                <Text style={[styles.vizitorBannerText, { color: tema.kryesor }]}>
                  {t("Vizitor · Hyni për të porositur")}
                </Text>
              </TouchableOpacity>
            )}

            <OfertatJaves />
          </>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchRestaurants(true)} colors={[tema.kryesor]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ikona lloji="restoranti" velicina={48} boja={tema.kryesor} />
            <Text style={[styles.emptyTitle, { color: tema.tekst }]}>
              {t(bosh.titulli, { qyteti })}
            </Text>
            <Text style={[styles.emptyText, { color: tema.tekstDytësor }]}>
              {t(bosh.mesazhi)}
            </Text>
            <Pressable
              style={[styles.emptyButton, { backgroundColor: tema.kryesor }]}
              onPress={() => fetchRestaurants(true)}
            >
              <Text style={styles.emptyButtonText}>{t(bosh.veprimi)}</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const joaktiv = item.is_active === false;
          const periudha = periudhaJoaktive(item.joaktiv_nga, item.joaktiv_deri);

          return (
            <Link href={`/restaurant/${item.id}`} asChild>
              <TouchableOpacity
                style={StyleSheet.flatten([
                  styles.card,
                  { backgroundColor: tema.kart, shadowColor: tema.tekst },
                  joaktiv && { backgroundColor: tema.kryesorSfond, borderWidth: 1, borderColor: tema.kufi },
                ])}
                activeOpacity={0.85}
              >
                <View style={styles.cardMedia}>
                  {item.image_url ? (
                    <Image
                      source={{ uri: item.image_url }}
                      style={[styles.cardImage, joaktiv && styles.cardImageJoaktiv]}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.cardImageFallback}>
                      <Ikona lloji="restoranti" velicina={42} boja={tema.kryesor} />
                    </View>
                  )}
                  <LinearGradient
                    colors={["transparent", "rgba(46,16,101,0.75)"]}
                    style={styles.cardOverlay}
                  />
                  {item.rating ? (
                    <View style={styles.ratingBadge}>
                      <Text style={styles.ratingBadgeText}>★ {item.rating}</Text>
                    </View>
                  ) : null}
                  {joaktiv ? (
                    <View style={styles.joaktivBadge}>
                      <Text style={styles.joaktivBadgeTeksti}>
                        {t("Joaktiv: {periudha}", { periudha: periudha || t("—") })}
                      </Text>
                    </View>
                  ) : null}
                  <View style={styles.cardMediaTekst}>
                    <Text style={styles.restaurantName} numberOfLines={1}>
                      {eshteAnglisht
                        ? item.name_en || item.name_sq || item.name
                        : item.name_sq || item.name}
                    </Text>
                    {item.category ? <Text style={styles.category}>{item.category}</Text> : null}
                  </View>
                </View>

                <View style={styles.cardBody}>
                  {joaktiv ? (
                    <Text style={[styles.joaktivMesazh, { color: tema.tekstDytësor }]}>
                      {t("Nuk mund të porositet deri më {periudha}", { periudha: periudha || t("—") })}
                    </Text>
                  ) : null}
                  {(eshteAnglisht
                    ? item.description_en || item.description_sq
                    : item.description_sq) ? (
                    <Text style={[styles.description, { color: tema.tekstDytësor }]} numberOfLines={2}>
                      {eshteAnglisht
                        ? item.description_en || item.description_sq
                        : item.description_sq}
                    </Text>
                  ) : null}
                  <View style={styles.cardFooter}>
                    {item.delivery_time ? (
                      <Text style={[styles.infoText, { color: tema.tekstDytësor }]}>🕒 {item.delivery_time}</Text>
                    ) : null}
                    {item.city ? (
                      <View style={styles.infoRresht}>
                        <Ikona lloji="lokacioni" velicina={12} boja={tema.tekstDytësor} />
                        <Text style={[styles.infoText, { color: tema.tekstDytësor }]}>{item.city}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            </Link>
          );
        }}
      />

      <ShiritiPoshtem />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    marginHorizontal: -16,
    marginTop: -16,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 20,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  headerTeksti: {
    flex: 1,
  },
  pershendetje: {
    fontSize: 13,
    fontWeight: "600",
    color: "#DDD6FE",
    letterSpacing: 0.4,
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    color: "#ffffff",
    marginTop: 2,
  },
  lokacioni: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: 150,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 4,
  },
  lokacioniEmri: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
  },
  subtitle: {
    fontSize: 14,
    color: "#EDE9FE",
    marginTop: 8,
  },
  headerButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  cartButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#ffffff",
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  cartButtonText: {
    color: "#5B21B6",
    fontSize: 15,
    fontWeight: "700",
  },
  addButton: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
  },
  addButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  vizitorBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 12,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  vizitorBannerText: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  listContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#2E1065",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  cardJoaktiv: {
    backgroundColor: "#E5E7EB",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  cardMedia: {
    height: 160,
    backgroundColor: "#1E1033",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  cardImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardImageJoaktiv: { opacity: 0.45 },
  cardImageFallback: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  cardOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  ratingBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  joaktivBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(107,114,128,0.95)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  joaktivBadgeTeksti: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  joaktivMesazh: { fontSize: 12, fontStyle: "italic", marginBottom: 4 },
  ratingBadgeText: {
    color: "#B45309",
    fontSize: 12,
    fontWeight: "800",
  },
  cardMediaTekst: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#ffffff",
  },
  category: {
    fontSize: 13,
    color: "#EDE9FE",
    marginTop: 1,
  },
  cardBody: {
    padding: 14,
    gap: 8,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
  },
  cardFooter: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
  },
  infoText: {
    fontSize: 12,
    fontWeight: "600",
  },
  infoRresht: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 50,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 8,
  },
  emptyButton: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#6D28D9",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#d32f2f",
    marginBottom: 8,
  },
  gjendjaFigura: {
    fontSize: 46,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 14,
    color: "#6D28D9",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#7C3AED",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
