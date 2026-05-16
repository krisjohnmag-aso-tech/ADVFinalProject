import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useMemo } from "react";
import { Platform, StyleSheet, Text, View, useWindowDimensions, type ViewStyle } from "react-native";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useTheme } from "@/context/ThemeProvider";
import { sx } from "@/lib/sx";

const ITEMS = [
  { icon: "truck" as const, title: "Same-day delivery", sub: "Metro areas when in stock" },
  { icon: "shield" as const, title: "FDA registered", sub: "Sourced with compliance in mind" },
  { icon: "user-md" as const, title: "Licensed pharmacists", sub: "Guidance you can trust" },
  { icon: "lock" as const, title: "Secure checkout", sub: "Encrypted payments" },
];

function cardShadow(isDark: boolean): ViewStyle {
  return Platform.OS === "web"
    ? { boxShadow: isDark ? "0 4px 16px rgba(0,0,0,0.35)" : "0 8px 24px rgba(15, 41, 34, 0.08)" }
    : { elevation: isDark ? 6 : 3 };
}

export function TrustFeaturesBar() {
  const { width } = useWindowDimensions();
  const row = width >= 900;
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={sx(styles.bar, cardShadow(isDark), row ? styles.barRow : styles.barCol)}>
      {ITEMS.map((item) => (
        <View key={item.title} style={sx(styles.cell, row ? styles.cellRow : undefined)}>
          <View style={styles.iconCircle}>
            <FontAwesome name={item.icon} size={20} color={colors.forest} />
          </View>
          <View style={styles.textCol}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.sub}>{item.sub}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function makeStyles(c: AppColors) {
  return StyleSheet.create({
    bar: {
      backgroundColor: c.card,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.border,
      padding: 18,
      marginTop: ui.sectionGap,
    },
    barRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
    barCol: { flexDirection: "column", gap: 16 },
    cell: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1, minWidth: 200, marginBottom: 12 },
    cellRow: { flexBasis: "22%", minWidth: 180, marginBottom: 0 },
    iconCircle: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: c.pillBg,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: c.border,
    },
    textCol: { flex: 1, minWidth: 0 },
    title: { fontSize: elderType.label, fontWeight: "800", color: c.text },
    sub: { fontSize: elderType.caption, color: c.muted, marginTop: 4, lineHeight: 20 },
  });
}
