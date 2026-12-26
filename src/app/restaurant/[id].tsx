import { useCart } from "@/context/CartContext";
import { useTema } from "@/context/TemaContext";
import { useVizitori } from "@/context/VizitoriContext";
import { Ikona } from "@/components/Ikona";
import { DEMO_MENU_ITEMS, DEMO_RESTAURANTS } from "@/data/demo";
import { useGjuha } from "@/i18n/GjuhaContext";
import {
  bashkoMenune,
  plotesoArtikullin,
  plotesoRestorantin,
} from "@/lib/katalogu";
import { supabase } from "@/lib/supabase";
import { periudhaJoaktive } from "@/lib/datat";
import { cmimiEfektiv, eshteOferteMengjesi } from "@/lib/cmimi";
import { MenuItem, Restaurant } from "@/types";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function RestaurantDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart } = useCart();
  const { eshteVizitor } = useVizitori();
  const tema = useTema();
  const { t, eshteAnglisht } = useGjuha();
  const [restoranti, setRestoranti] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joaktiv, setJoaktiv] = useState(false);
  const emriRestorantit = restoranti?.name_sq || restoranti?.name || "";
  const ofertaMengjesit = eshteOferteMengjesi(
    id as string,
    emriRestorantit,
    "kafe"
  );

  async function fetchMenu(isRefreshing = false) {
    try {
      if (isRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      setJoaktiv(false);

      // Vizitori lexon menunë demo; përdoruesi i kyçur lexon Supabase.
      if (eshteVizitor) {
        const demo = DEMO_RESTAURANTS.find((r) => r.id === id);
        setRestoranti(demo ? plotesoRestorantin(demo) : null);
        setMenuItems(
          DEMO_MENU_ITEMS.filter(
            (item) => item.restaurant_id === id && item.is_available !== false,
          ).map(plotesoArtikullin),
        );
        return;
      }

      const [{ data: restData, error: restaurantError }, { data: menuData, error: menuError }] =
        await Promise.all([
          supabase.from("restaurants").select("*").eq("id", id).maybeSingle(),
          supabase
            .from("menu_items")
            .select("*")
            .eq("restaurant_id", id)
            .eq("is_available", true)
            .order("category", { ascending: true }),
        ]);

      if (restaurantError) {
        setError(restaurantError.message);
        return;
      }
      if (menuError) {
        setError(menuError.message);
        return;
      }

      // Restoranti joaktiv nuk shfahet te klienti dhe nuk mund të porositet.
      if (restData && restData.is_active === false) {
        setRestoranti(plotesoRestorantin(restData));
        setMenuItems([]);
        setJoaktiv(true);
        return;
      }

      // Restorantet demo (p.sh. Urban) shfaqen me menunë e plotë edhe kur
      // ende nuk janë futur në tabelat e Supabase.
      const demoRestoranti = DEMO_RESTAURANTS.find((r) => r.id === id);
      const burimi = restData ?? demoRestoranti ?? null;

      setRestoranti(burimi ? plotesoRestorantin(burimi) : null);
      setMenuItems(
        burimi ? bashkoMenune(menuData || [], id as string) : []
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      if (id) {
        fetchMenu();
      }
    }, [id, eshteVizitor]),
  );

  // Artikujt grupohen sipas kategorisë për një menu më të lexueshme.
  const kategoriaTjeter = t("Të tjera");
  const seksionet = useMemo(() => {
    const mapa = new Map<string, MenuItem[]>();
    for (const artikull of menuItems) {
      const kategoria = artikull.category || kategoriaTjeter;
      if (!mapa.has(kategoria)) mapa.set(kategoria, []);
      mapa.get(kategoria)!.push(artikull);
    }
    return Array.from(mapa.entries()).map(([title, data]) => ({ title, data }));
  }, [menuItems, kategoriaTjeter]);

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: tema.sfond }]}>
        <ActivityIndicator size="large" color={tema.kryesor} />
        <Text style={[styles.loadingText, { color: tema.tekstDytësor }]}>
          {t("Po ngarkohen produktet...")}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: tema.sfond }]}>
        <Text style={styles.errorTitle}>{t("Gabim")}</Text>
        <Text style={[styles.errorText, { color: tema.tekstDytësor }]}>
          {error}
        </Text>
      </View>
    );
  }

  if (joaktiv) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: tema.sfond }]}>
        <Text style={styles.errorTitle}>{t("Restoranti është joaktiv")}</Text>
        <Text style={[styles.errorText, { color: tema.tekstDytësor, textAlign: "center" }]}>
          {t("Nuk mund të porositet deri më {periudha}. Provoni një restorant tjetër.", {
            periudha:
              periudhaJoaktive(restoranti?.joaktiv_nga, restoranti?.joaktiv_deri) || t("—"),
          })}
        </Text>
        <TouchableOpacity
          style={[styles.joaktivButon, { backgroundColor: tema.kryesor }]}
          onPress={() => router.back()}
        >
          <Text style={styles.joaktivButonTeksti}>{t("Kthehu te restorantet")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (menuItems.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: tema.sfond }]}>
        <Text style={[styles.emptyText, { color: tema.tekstDytësor }]}>
          {t("Nuk ka produkte në menunë")}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: tema.sfond }]}>
      <Stack.Screen
        options={{
          title: restoranti?.name_sq || restoranti?.name || t("Menuja"),
        }}
      />

      <SectionList
        sections={seksionet}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchMenu(true)}
            colors={[tema.kryesor]}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.hero}>
              {restoranti?.image_url ? (
                <Image
                  source={{ uri: restoranti.image_url }}
                  style={styles.heroImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.heroFallback}>
                  <Ikona lloji="restoranti" velicina={56} boja="#5B21B6" />
                </View>
              )}
              <LinearGradient
                colors={["transparent", "rgba(46,16,101,0.85)"]}
                style={styles.heroOverlay}
              />
              <View style={styles.heroTekst}>
                <Text style={styles.heroTitulli} numberOfLines={2}>
                  {restoranti?.name_sq || restoranti?.name || t("Restoranti")}
                </Text>
                <View style={styles.heroMetaRow}>
                  {restoranti?.rating ? (
                    <Text style={styles.heroMeta}>★ {restoranti.rating}</Text>
                  ) : null}
                  {restoranti?.delivery_time ? (
                    <Text style={styles.heroMeta}>
                      🕒 {restoranti.delivery_time}
                    </Text>
                  ) : null}
                  {restoranti?.city ? (
                    <View style={styles.heroMetaRresht}>
                      <Ikona lloji="lokacioni" velicina={12} boja="#ffffff" />
                      <Text style={styles.heroMeta}>{restoranti.city}</Text>
                    </View>
                  ) : null}
                </View>
                {restoranti?.address ? (
                  <Text style={styles.heroAdresa} numberOfLines={1}>
                    {restoranti.address}
                  </Text>
                ) : null}
              </View>
            </View>

            {ofertaMengjesit && (
              <View
                style={[
                  styles.vizitorBanner,
                  {
                    backgroundColor: tema.kryesorSfond,
                    borderColor: tema.kryesor,
                  },
                ]}
              >
                <Text
                  style={[styles.vizitorBannerText, { color: tema.kryesor }]}
                >
                  {t(
                    "Oferta e mëngjesit (07:00–11:00): të gjitha kafetë dhe çajrat 0.70€"
                  )}
                </Text>
              </View>
            )}

            {eshteVizitor && (
              <View
                style={[
                  styles.vizitorBanner,
                  {
                    backgroundColor: tema.kryesorSfond,
                    borderColor: tema.kryesor,
                  },
                ]}
              >
                <Text
                  style={[styles.vizitorBannerText, { color: tema.kryesor }]}
                >
                  {t(
                    "Vizitor · Mund të shtoni në shportë, por për të porositur duhet llogari.",
                  )}
                </Text>
              </View>
            )}
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text style={[styles.seksioniTitulli, { color: tema.tekst }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <View style={[styles.itemRow, { backgroundColor: tema.kart }]}>
            {item.image_url ? (
              <Image
                source={{ uri: item.image_url }}
                style={styles.itemImage}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.itemImage, styles.itemImageFallback]}>
                <Ikona lloji="restoranti" velicina={28} boja="#7C3AED" />
              </View>
            )}

            <View style={styles.itemBody}>
              <Text
                style={[styles.itemName, { color: tema.tekst }]}
                numberOfLines={2}
              >
                {eshteAnglisht
                  ? item.name_en || item.name_sq || item.name
                  : item.name_sq || item.name}
              </Text>
              {(item.description_sq ||
                item.description ||
                item.description_en) && (
                <Text
                  style={[styles.description, { color: tema.tekstDytësor }]}
                  numberOfLines={2}
                >
                  {eshteAnglisht
                    ? item.description_en ||
                      item.description_sq ||
                      item.description
                    : item.description_sq || item.description}
                </Text>
              )}
              <View style={styles.itemFooter}>
                <Text style={[styles.price, { color: tema.kryesor }]}>
                  €
                  {cmimiEfektiv(
                    id as string,
                    emriRestorantit,
                    item.name_sq || item.name,
                    Number(item.price),
                    item.category
                  ).toFixed(2)}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.addToCartButton,
                    { backgroundColor: tema.kryesor },
                  ]}
                  onPress={() => {
                    const emriArtikullit =
                      (eshteAnglisht
                        ? item.name_en || item.name_sq || item.name
                        : item.name_sq || item.name) || "";
                    addToCart({
                      menuItemId: item.id,
                      name: emriArtikullit,
                      price: cmimiEfektiv(
                        id as string,
                        emriRestorantit,
                        item.name_sq || item.name,
                        Number(item.price),
                        item.category
                      ),
                      quantity: 1,
                      restaurantId: id as string,
                      restaurantName: emriRestorantit,
                    });
                    Alert.alert(t("Shtuar"), t("Produkti u shtua në shportë"));
                  }}
                >
                  <Text style={styles.addToCartButtonText}>{t("+ Shto")}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F4FF",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F6F4FF",
  },
  joaktivButon: {
    marginTop: 18,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  joaktivButonTeksti: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  listContent: {
    paddingBottom: 30,
  },
  hero: {
    height: 210,
    backgroundColor: "#1E1033",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  heroImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  heroFallback: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  heroOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  heroTekst: {
    paddingHorizontal: 18,
    paddingBottom: 16,
    gap: 3,
  },
  heroTitulli: {
    fontSize: 26,
    fontWeight: "800",
    color: "#ffffff",
  },
  heroMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 2,
  },
  heroMetaRresht: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heroMeta: {
    fontSize: 13,
    fontWeight: "700",
    color: "#EDE9FE",
  },
  heroAdresa: {
    fontSize: 12,
    color: "#DDD6FE",
    marginTop: 2,
  },
  vizitorBanner: {
    marginHorizontal: 16,
    marginTop: 14,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  vizitorBannerText: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  seksioniTitulli: {
    fontSize: 17,
    fontWeight: "800",
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 8,
  },
  itemRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 16,
    padding: 10,
    gap: 12,
    shadowColor: "#2E1065",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  itemImage: {
    width: 88,
    height: 88,
    borderRadius: 12,
    backgroundColor: "#EDE9FE",
  },
  itemImageFallback: {
    alignItems: "center",
    justifyContent: "center",
  },

  itemBody: {
    flex: 1,
    justifyContent: "space-between",
  },
  itemName: {
    fontSize: 15,
    fontWeight: "700",
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  itemFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  price: {
    fontSize: 15,
    fontWeight: "800",
  },
  addToCartButton: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  addToCartButtonText: {
    color: "#fff",
    fontSize: 13,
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
  errorText: {
    fontSize: 14,
    color: "#6D28D9",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#6D28D9",
  },
});
