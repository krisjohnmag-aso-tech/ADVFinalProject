import { Platform, ScrollView, StyleSheet, View } from "react-native";
import { FeaturedProducts } from "@/components/landing/FeaturedProducts";
import { HeroSection } from "@/components/landing/HeroSection";
import { HomeSearchAndShortcuts } from "@/components/landing/HomeSearchAndShortcuts";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { TrustFeaturesBar } from "@/components/landing/TrustFeaturesBar";
import { ui } from "@/constants/ui";

export default function HomeScreen() {
  return (
    <PharmacyShell>
      <ScrollView
        showsVerticalScrollIndicator={Platform.OS === "web"}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.inner}>
          <HeroSection />
          <TrustFeaturesBar />
          <FeaturedProducts />
          <HomeSearchAndShortcuts />
          <View style={styles.footerSpacer}>
            <SiteFooter />
          </View>
        </View>
      </ScrollView>
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingTop: ui.pagePadTop, paddingBottom: ui.pagePadBottom },
  inner: { width: "100%" },
  footerSpacer: { marginTop: ui.sectionGap, marginHorizontal: -ui.pagePadX },
});
