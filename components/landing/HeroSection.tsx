import { Image } from "expo-image";
import { Link } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { elderType } from "@/constants/appTheme";
import { pharmacy, pharmacyHeroShadow } from "@/constants/pharmacyTheme";
import { resolveProductImageUri } from "@/lib/imageUri";
import { sx } from "@/lib/sx";

const SLIDE_INTERVAL_MS = 5000;
const FADE_MS = 700;

const HERO_IMAGES = ["/images/hero/0.png", "/images/hero/2.png", "/images/hero/3.png"];

const STATS = [
  { label: "5K+", sub: "Products" },
  { label: "24/7", sub: "Available" },
  { label: "4.9★", sub: "Rating" },
];

export function HeroSection() {
  const { width } = useWindowDimensions();
  const wide = width >= 880;
  const [slide, setSlide] = useState(0);
  const opacities = useRef(HERO_IMAGES.map((_, i) => new Animated.Value(i === 0 ? 1 : 0))).current;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goToSlide = (index: number) => {
    setSlide(index % HERO_IMAGES.length);
  };

  useEffect(() => {
    HERO_IMAGES.forEach((_, i) => {
      Animated.timing(opacities[i], {
        toValue: i === slide ? 1 : 0,
        duration: FADE_MS,
        useNativeDriver: false,
      }).start();
    });
  }, [slide, opacities]);

  useEffect(() => {
    const startAutoplay = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setSlide((prev) => (prev + 1) % HERO_IMAGES.length);
      }, SLIDE_INTERVAL_MS);
    };

    const stopAutoplay = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    startAutoplay();

    if (Platform.OS === "web" && typeof document !== "undefined") {
      const onVisibility = () => {
        if (document.visibilityState === "visible") startAutoplay();
        else stopAutoplay();
      };
      document.addEventListener("visibilitychange", onVisibility);
      return () => {
        stopAutoplay();
        document.removeEventListener("visibilitychange", onVisibility);
      };
    }

    return stopAutoplay;
  }, []);

  return (
    <View style={sx(styles.outer, pharmacyHeroShadow)}>
      <View style={styles.media}>
        {HERO_IMAGES.map((src, i) => (
          <Animated.View
            key={src}
            style={[styles.slide, { opacity: opacities[i], zIndex: i === slide ? 2 : 1 }]}
            pointerEvents="none"
          >
            <Image
              source={{ uri: resolveProductImageUri(src) }}
              style={styles.slideImage}
              contentFit="cover"
              transition={0}
              priority={i === 0 ? "high" : "normal"}
            />
          </Animated.View>
        ))}
        <View style={styles.gradient} pointerEvents="none" />
        <View style={styles.gradientBottom} pointerEvents="none" />
      </View>

      <View style={styles.pattern} pointerEvents="none">
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.blob, { opacity: 0.04 + (i % 3) * 0.02 }]} />
        ))}
      </View>

      <View style={sx(styles.row, wide ? undefined : styles.rowStack)}>
        <View style={sx(styles.copyCol, wide ? undefined : styles.copyColFull)}>
          <View style={styles.innerCard}>
            <Text style={styles.badge}>TRUSTED PHARMACY CARE</Text>
            <Text style={styles.headline}>Your health, our priority</Text>
            <Text style={styles.lede}>
              Safe dispensing, pharmacist guidance, and dependable delivery for prescriptions, OTC, and wellness.
            </Text>
            <View style={styles.btnRow}>
              <Link href="/(tabs)/products" asChild>
                <Pressable style={({ pressed }) => sx(styles.btnMint, pressed ? styles.pressed : undefined)}>
                  <Text style={styles.btnMintText}>Shop products</Text>
                </Pressable>
              </Link>
              <Link href="/contact" asChild>
                <Pressable style={({ pressed }) => sx(styles.btnGhost, pressed ? styles.pressed : undefined)}>
                  <Text style={styles.btnGhostText}>Contact us</Text>
                </Pressable>
              </Link>
            </View>
          </View>

          <View style={styles.dots} accessibilityRole="tablist">
            {HERO_IMAGES.map((_, i) => (
              <Pressable
                key={i}
                onPress={() => goToSlide(i)}
                accessibilityRole="tab"
                accessibilityLabel={`Show hero slide ${i + 1}`}
                accessibilityState={{ selected: slide === i }}
                style={sx(styles.dotHit, slide === i ? styles.dotOn : undefined)}
              >
                <View style={sx(styles.dot, slide === i ? styles.dotActive : undefined)} />
              </Pressable>
            ))}
          </View>
        </View>

        <View style={sx(styles.statsCol, wide ? undefined : styles.statsRowWrap)}>
          {STATS.map((s) => (
            <View
              key={s.label + s.sub}
              style={sx(styles.statCard, wide ? styles.statCardWide : styles.statCardNarrow)}
            >
              <Text style={styles.statLabel}>{s.label}</Text>
              <Text style={styles.statSub}>{s.sub}</Text>
            </View>
          ))}
        </View>
      </View>

      <Text style={styles.watermark} pointerEvents="none">
        301 EAST
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: pharmacy.forest,
    minHeight: Platform.OS === "web" ? 420 : 380,
  },
  media: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: pharmacy.forestDeep,
  },
  slide: {
    ...StyleSheet.absoluteFillObject,
    ...(Platform.OS === "web"
      ? ({ transitionProperty: "opacity", transitionDuration: `${FADE_MS}ms`, transitionTimingFunction: "ease" } as const)
      : {}),
  },
  slideImage: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13, 43, 30, 0.72)",
  },
  gradientBottom: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "55%",
    backgroundColor: "rgba(13, 43, 30, 0.45)",
  },
  pattern: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    alignItems: "center",
    zIndex: 0,
  },
  blob: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: pharmacy.white,
    margin: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 20,
    zIndex: 2,
    padding: 22,
    paddingBottom: 28,
    minHeight: Platform.OS === "web" ? 420 : 380,
  },
  rowStack: { flexDirection: "column", alignItems: "stretch" },
  copyCol: { flex: 1, minWidth: 0, maxWidth: 560, justifyContent: "flex-end" },
  copyColFull: { maxWidth: "100%" },
  innerCard: {
    backgroundColor: "rgba(13, 43, 30, 0.78)",
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: pharmacy.badgeBg,
  },
  badge: {
    alignSelf: "flex-start",
    color: pharmacy.mint,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginBottom: 12,
  },
  headline: {
    color: pharmacy.white,
    fontSize: Platform.OS === "web" ? 36 : 28,
    fontWeight: "800",
    lineHeight: Platform.OS === "web" ? 42 : 34,
    letterSpacing: -0.8,
  },
  lede: {
    marginTop: 14,
    color: "rgba(255,255,255,0.88)",
    fontSize: elderType.body,
    lineHeight: 24,
  },
  btnRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 22 },
  btnMint: {
    backgroundColor: pharmacy.mint,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    minHeight: 48,
    justifyContent: "center",
  },
  btnMintText: { color: pharmacy.forestDeep, fontSize: elderType.label, fontWeight: "800" },
  btnGhost: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    backgroundColor: pharmacy.forestBtn,
    minHeight: 48,
    justifyContent: "center",
  },
  btnGhostText: { color: pharmacy.white, fontSize: elderType.label, fontWeight: "700" },
  pressed: { opacity: 0.9 },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 18,
  },
  dotHit: {
    padding: 6,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  dotActive: {
    backgroundColor: pharmacy.mint,
    width: 28,
    borderRadius: 4,
  },
  dotOn: {},
  statsCol: { justifyContent: "flex-end", gap: 10, minWidth: 140 },
  statsRowWrap: { flexDirection: "row", flexWrap: "wrap", marginTop: 8, width: "100%" },
  statCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  statCardWide: { minWidth: 120 },
  statCardNarrow: { flex: 1, minWidth: 100 },
  statLabel: { color: pharmacy.white, fontSize: 18, fontWeight: "800" },
  statSub: { color: "rgba(255,255,255,0.75)", fontSize: 12, marginTop: 2, fontWeight: "600" },
  watermark: {
    position: "absolute",
    right: -8,
    bottom: 8,
    fontSize: 52,
    fontWeight: "900",
    color: "rgba(255,255,255,0.04)",
    letterSpacing: 4,
    zIndex: 1,
  },
});
