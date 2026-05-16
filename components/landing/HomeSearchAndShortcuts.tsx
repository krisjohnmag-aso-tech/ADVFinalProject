import { useRouter, type Href } from "expo-router";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type ViewStyle } from "react-native";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useTheme } from "@/context/ThemeProvider";
import { sx } from "@/lib/sx";

const SHORTCUTS: { title: string; desc: string; href: Href }[] = [
  { title: "OTC", desc: "Everyday relief & essentials", href: "/category/otc" },
  { title: "Wellness", desc: "Vitamins & immune support", href: "/category/wellness" },
  { title: "Prescription", desc: "Guided dispensing", href: "/category/prescription" },
  { title: "First Aid", desc: "Bandages & antiseptics", href: "/category/first-aid" },
];

const webPointer: { cursor: "pointer" } | undefined = Platform.OS === "web" ? { cursor: "pointer" } : undefined;

function cardShadow(isDark: boolean): ViewStyle {
  return Platform.OS === "web"
    ? { boxShadow: isDark ? "0 4px 16px rgba(0,0,0,0.35)" : "0 8px 24px rgba(15, 41, 34, 0.08)" }
    : { elevation: isDark ? 6 : 3 };
}

export function HomeSearchAndShortcuts() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const twoCol = width >= 640;
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>BROWSE</Text>
      <Text style={styles.title}>Shop by category</Text>
      <Text style={styles.hint}>Use the search bar above, or jump straight into a department.</Text>
      <View style={sx(styles.grid, twoCol ? styles.gridTwo : undefined)}>
        {SHORTCUTS.map((s) => (
          <Pressable
            key={s.title}
            onPress={() => router.push(s.href)}
            accessibilityRole="button"
            style={({ pressed }) =>
              sx(styles.shortcut, cardShadow(isDark), pressed ? styles.pressed : undefined, webPointer)
            }
          >
            <Text style={styles.shortTitle}>{s.title}</Text>
            <Text style={styles.shortDesc}>{s.desc}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function makeStyles(c: AppColors) {
  return StyleSheet.create({
    wrap: { marginTop: ui.sectionGap },
    kicker: {
      fontSize: 12,
      fontWeight: "800",
      color: c.forest,
      letterSpacing: 1.4,
    },
    title: { marginTop: 8, fontSize: elderType.section, fontWeight: "800", color: c.text },
    hint: { marginTop: 8, fontSize: elderType.body, color: c.muted, lineHeight: 24, marginBottom: 16 },
    grid: { gap: 12 },
    gridTwo: { flexDirection: "row", flexWrap: "wrap" },
    shortcut: {
      flex: 1,
      minWidth: 140,
      backgroundColor: c.card,
      borderRadius: 16,
      padding: 18,
      borderWidth: 1,
      borderColor: c.border,
      minHeight: 88,
      justifyContent: "center",
    },
    shortTitle: { fontSize: elderType.label, fontWeight: "800", color: c.text },
    shortDesc: { marginTop: 6, fontSize: elderType.caption, color: c.muted, lineHeight: 20 },
    pressed: { opacity: 0.92 },
  });
}
