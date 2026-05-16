import { usePathname, useRouter, type Href } from "expo-router";
import { useMemo } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useTheme } from "@/context/ThemeProvider";
import { useContentWidth } from "@/lib/layout";
import { sx, sxText } from "@/lib/sx";

const webPointer: { cursor: "pointer" } | undefined = Platform.OS === "web" ? { cursor: "pointer" } : undefined;

const LINKS: { label: string; href: Href; match: string[] }[] = [
  { label: "Home", href: "/", match: ["", "/", "/(tabs)", "/(tabs)/", "/(tabs)/index"] },
  { label: "Products", href: "/(tabs)/products", match: ["/(tabs)/products", "/products"] },
  { label: "OTC", href: "/category/otc", match: ["/category/otc"] },
  { label: "Prescription", href: "/category/prescription", match: ["/category/prescription"] },
  { label: "Wellness", href: "/category/wellness", match: ["/category/wellness"] },
  { label: "First Aid", href: "/category/first-aid", match: ["/category/first-aid"] },
  { label: "Baby Care", href: "/category/baby-care", match: ["/category/baby-care"] },
  { label: "Personal Care", href: "/category/personal-care", match: ["/category/personal-care"] },
  { label: "Contact", href: "/contact", match: ["/contact"] },
];

export function CategoryNav() {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const contentW = useContentWidth();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const isActive = (match: string[]) =>
    match.some((m) => {
      if (m === "") return pathname === "" || pathname === "/";
      return pathname === m || pathname.startsWith(m + "/");
    });

  return (
    <View style={styles.bar}>
      <View style={sx(styles.inner, contentW != null ? { width: contentW, alignSelf: "center" } : undefined)}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {LINKS.map((item) => {
            const active = isActive(item.match);
            return (
              <Pressable
                key={item.label}
                onPress={() => router.push(item.href)}
                accessibilityRole="link"
                style={({ pressed }) => sx(styles.linkWrap, pressed ? styles.linkPressed : undefined, webPointer)}
              >
                <Text style={sxText(styles.link, active ? styles.linkActive : undefined)}>{item.label}</Text>
                {active ? <View style={styles.underline} /> : <View style={styles.underlineSpacer} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

function makeStyles(c: AppColors) {
  return StyleSheet.create({
    bar: {
      backgroundColor: c.headerBg,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
      zIndex: 15,
    },
    inner: { width: "100%", paddingHorizontal: ui.pagePadX },
    scroll: {
      alignItems: "center",
      paddingVertical: 8,
      ...(Platform.OS === "web" ? { paddingRight: 8 } : {}),
    },
    linkWrap: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      alignItems: "center",
      minHeight: 48,
      justifyContent: "center",
      marginRight: 4,
    },
    linkPressed: { opacity: 0.85 },
    link: { fontSize: elderType.nav, fontWeight: "600", color: c.muted },
    linkActive: { color: c.forest, fontWeight: "800" },
    underline: {
      marginTop: 6,
      height: 3,
      width: "100%",
      borderRadius: 2,
      backgroundColor: c.forest,
    },
    underlineSpacer: { height: 9 },
  });
}
