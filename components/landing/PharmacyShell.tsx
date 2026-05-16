import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useTheme } from "@/context/ThemeProvider";
import { useContentWidth } from "@/lib/layout";
import { sx, sxText } from "@/lib/sx";
import { CategoryNav } from "@/components/landing/CategoryNav";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

type Props = {
  children: React.ReactNode;
  subheaderTitle?: string;
  showFooter?: boolean;
};

function StackSubheader({ title, colors }: { title: string; colors: AppColors }) {
  const router = useRouter();
  const canBack = router.canGoBack();
  const styles = useMemo(() => makeSubheaderStyles(colors), [colors]);

  return (
    <View style={styles.subBar}>
      {canBack ? (
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backHit}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
      ) : (
        <View style={styles.backSpacer} />
      )}
      <Text style={styles.subTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.backSpacer} />
    </View>
  );
}

function makeSubheaderStyles(c: AppColors) {
  return StyleSheet.create({
    subBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: c.headerBg,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    backHit: { paddingVertical: 6, minHeight: 44, justifyContent: "center" },
    backSpacer: { width: 76 },
    backText: { fontSize: elderType.body, fontWeight: "700", color: c.forest },
    subTitle: {
      flex: 1,
      fontSize: elderType.section,
      fontWeight: "800",
      color: c.text,
      textAlign: "center",
    },
  });
}

export function PharmacyShell({ children, subheaderTitle, showFooter = false }: Props) {
  const contentW = useContentWidth();
  const { colors } = useTheme();
  const styles = useMemo(() => makeShellStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <SiteHeader />
      <CategoryNav />
      {subheaderTitle ? <StackSubheader title={subheaderTitle} colors={colors} /> : null}
      <View style={styles.body}>
        <View style={sx(styles.content, contentW != null ? { width: contentW, alignSelf: "center" } : undefined)}>
          {children}
        </View>
      </View>
      {showFooter ? <SiteFooter /> : null}
    </SafeAreaView>
  );
}

function makeShellStyles(c: AppColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.pageBg },
    body: { flex: 1, minHeight: 0, width: "100%" },
    content: {
      flex: 1,
      minHeight: 0,
      width: "100%",
      maxWidth: "100%",
      paddingHorizontal: ui.pagePadX,
      alignItems: "stretch",
      ...(Platform.OS === "web" ? { maxWidth: ui.maxContent, alignSelf: "center" as const } : {}),
    },
  });
}
