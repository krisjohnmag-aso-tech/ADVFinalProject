import { Platform, useWindowDimensions } from "react-native";

const MAX_CONTENT = 1040;
const H_GUTTER = 24;

/** Centered readable width on web; full width on native. */
export function useContentWidth() {
  const { width } = useWindowDimensions();
  if (Platform.OS !== "web") return undefined;
  return Math.min(MAX_CONTENT, Math.max(320, width - H_GUTTER * 2));
}
