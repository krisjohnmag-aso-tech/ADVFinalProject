import { StyleSheet, type StyleProp, type TextStyle, type ViewStyle } from "react-native";

/** Merge view styles safely for web (avoids `false` in arrays breaking CSSStyleDeclaration). */
export function sx(...styles: Array<ViewStyle | false | null | undefined>): StyleProp<ViewStyle> {
  const picked = styles.filter((s): s is ViewStyle => Boolean(s));
  if (picked.length === 0) return undefined;
  if (picked.length === 1) return picked[0];
  return StyleSheet.flatten(picked);
}

/** Merge text styles safely for web. */
export function sxText(...styles: Array<TextStyle | false | null | undefined>): StyleProp<TextStyle> {
  const picked = styles.filter((s): s is TextStyle => Boolean(s));
  if (picked.length === 0) return undefined;
  if (picked.length === 1) return picked[0];
  return StyleSheet.flatten(picked);
}
