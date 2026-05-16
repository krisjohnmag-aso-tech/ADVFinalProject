import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter, type Href } from "expo-router";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useTheme } from "@/context/ThemeProvider";
import { useContentWidth } from "@/lib/layout";
import { sx, sxText } from "@/lib/sx";

const webPointer: { cursor: "pointer" } | undefined = Platform.OS === "web" ? { cursor: "pointer" } : undefined;

const FOOTER_LINKS: { label: string; href: Href }[] = [
  { label: "Contact", href: "/contact" },
  { label: "Products", href: "/(tabs)/products" },
  { label: "Cart", href: "/(tabs)/cart" },
];

function FooterLink({
  label,
  href,
  styles,
}: {
  label: string;
  href: Href;
  styles: ReturnType<typeof makeFooterStyles>;
}) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="link"
      accessibilityLabel={label}
      style={({ pressed }) => sx(styles.linkHit, pressed ? styles.linkPressed : undefined, webPointer)}
    >
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

export function SiteFooter() {
  const router = useRouter();
  const contentW = useContentWidth();
  const { width } = useWindowDimensions();
  const stacked = width < 640;
  const { colors } = useTheme();
  const styles = useMemo(() => makeFooterStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <View
        style={sx(
          styles.inner,
          contentW != null ? { maxWidth: contentW, alignSelf: "center" } : undefined,
          stacked ? styles.innerStacked : styles.innerRow,
        )}
      >
        <Pressable
          onPress={() => router.push("/")}
          accessibilityRole="link"
          accessibilityLabel="Home"
          style={({ pressed }) => sx(styles.brand, pressed ? styles.linkPressed : undefined, webPointer)}
        >
          <View style={styles.logoMark}>
            <FontAwesome name="plus" size={15} color={colors.white} />
          </View>
          <View style={styles.brandText}>
            <Text style={styles.brandName}>301 EAST Drugstore</Text>
            <Text style={styles.copy}>© 2026 PharmaLink Inc. · FDA Licensed</Text>
          </View>
        </Pressable>

        <View style={sx(styles.links, stacked ? styles.linksStacked : undefined)}>
          {FOOTER_LINKS.map((item) => (
            <FooterLink key={item.label} label={item.label} href={item.href} styles={styles} />
          ))}
        </View>
      </View>
    </View>
  );
}

function makeFooterStyles(c: AppColors) {
  return StyleSheet.create({
    wrap: {
      backgroundColor: c.footerBg,
      borderTopWidth: 1,
      borderTopColor: "rgba(255,255,255,0.12)",
      paddingVertical: 28,
      paddingHorizontal: ui.pagePadX,
      ...(Platform.OS === "web" ? { zIndex: 10 } : {}),
    },
    inner: { width: "100%" },
    innerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
    },
    innerStacked: {
      flexDirection: "column",
      alignItems: "flex-start",
    },
    brand: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      flexShrink: 1,
      marginBottom: 16,
    },
    brandText: { flex: 1, minWidth: 0 },
    logoMark: {
      width: 44,
      height: 44,
      borderRadius: 11,
      backgroundColor: "rgba(255,255,255,0.18)",
      alignItems: "center",
      justifyContent: "center",
    },
    brandName: { color: c.footerText, fontSize: elderType.section, fontWeight: "800" },
    copy: {
      marginTop: 6,
      fontSize: elderType.caption,
      color: c.footerMuted,
      fontWeight: "600",
      lineHeight: 20,
    },
    links: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
    },
    linksStacked: {
      width: "100%",
    },
    linkHit: {
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.25)",
      backgroundColor: "rgba(255,255,255,0.08)",
      minHeight: 48,
      justifyContent: "center",
      marginRight: 12,
      marginBottom: 8,
    },
    linkPressed: {
      backgroundColor: "rgba(255,255,255,0.18)",
      opacity: 0.95,
    },
    link: { color: c.footerText, fontSize: elderType.body, fontWeight: "800" },
  });
}
