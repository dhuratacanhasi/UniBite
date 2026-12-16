import { Image, type ImageStyle, type StyleProp } from "react-native";

import { useTema } from "@/context/TemaContext";

export type LlojiIkone = "lokacioni" | "shporta" | "restoranti" | "kuponi" | "porosite";

const BURIMET: Record<LlojiIkone, number> = {
  lokacioni: require("../../assets/images/location-icon.png"),
  shporta: require("../../assets/images/cart-icon.png"),
  restoranti: require("../../assets/images/restaurant-icon.png"),
  kuponi: require("../../assets/images/voucher-icon.png"),
  porosite: require("../../assets/images/orders-icon.png"),
};

type IkonaProps = {
  lloji: LlojiIkone;
  velicina?: number;
  boja?: string;
  stil?: StyleProp<ImageStyle>;
};

/** Ikonat e applications: zevendesojne emoji-te per lokacion, shporte dhe restorant. */
export function Ikona({ lloji, velicina = 18, boja, stil }: IkonaProps) {
  const tema = useTema();

  return (
    <Image
      source={BURIMET[lloji]}
      style={[{ width: velicina, height: velicina, tintColor: boja ?? tema.kryesor }, stil]}
      resizeMode="contain"
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
