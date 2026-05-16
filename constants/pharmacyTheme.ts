import { Platform, type ViewStyle } from "react-native";

/** Original 301 EAST web palette — forest green + mint accent */
export const pharmacy = {
  forest: "#0f2922",
  forestMid: "#163d32",
  forestDeep: "#0a1f1a",
  mint: "#5eead4",
  mintHover: "#99f6e4",
  white: "#ffffff",
  pageBg: "#f4f7f5",
  muted: "#5f6f6a",
  text: "#0f1c18",
  border: "#d8e5df",
  forestBtn: "#1e4036",
  badgeBg: "rgba(255,255,255,0.12)",
};

export const pharmacyHeroShadow: ViewStyle =
  Platform.OS === "web"
    ? { boxShadow: "0 24px 48px rgba(15, 41, 34, 0.35)" }
    : {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 12,
      };

export const pharmacyCardShadow: ViewStyle =
  Platform.OS === "web"
    ? { boxShadow: "0 8px 24px rgba(15, 41, 34, 0.08)" }
    : {
        shadowColor: "#0f2922",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
      };
