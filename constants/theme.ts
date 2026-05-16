import { Platform, type ViewStyle } from "react-native";

export const palette = {
  pageBg: "#f4f7f5",
  card: "#ffffff",
  border: "#d8e5df",
  text: "#0f1c18",
  muted: "#5f6f6a",
  brand: "#0f2922",
  brandLight: "#134e4a",
  heroText: "#ffffff",
};

const webShadow: ViewStyle = {
  boxShadow: "0 12px 32px rgba(15, 23, 42, 0.08)",
};

const nativeShadow: ViewStyle = {
  shadowColor: "#0f172a",
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.08,
  shadowRadius: 14,
  elevation: 4,
};

export const cardLiftStyle: ViewStyle = Platform.OS === "web" ? webShadow : nativeShadow;
