import { Link, useRouter } from "expo-router";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useCart } from "@/context/CartProvider";
import { useTheme } from "@/context/ThemeProvider";
import type { Product } from "@/lib/products";
import { sx } from "@/lib/sx";
import { ProductImage } from "./ProductImage";

type Props = {
  product: Product;
  layout?: "grid" | "list";
};

function cardShadow(isDark: boolean): ViewStyle {
  return Platform.OS === "web"
    ? { boxShadow: isDark ? "0 4px 16px rgba(0,0,0,0.35)" : "0 12px 32px rgba(15, 23, 42, 0.08)" }
    : { elevation: isDark ? 6 : 4 };
}

export function ProductCard({ product, layout = "grid" }: Props) {
  const router = useRouter();
  const { add, openBuyNowPeek } = useCart();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const packaging = product.packagingOptions[0] ?? {
    id: "piece",
    label: "1 piece",
    unitCount: 1,
    price: product.price,
  };
  const isRx = product.category === "Prescription";

  const goDetail = () => router.push(`/product/${product.id}`);

  function addToCart() {
    add(product, 1, packaging);
  }

  if (layout === "list") {
    return (
      <Link href={`/product/${product.id}`} asChild>
        <Pressable
          style={({ pressed }) => sx(styles.listCard, cardShadow(isDark), pressed ? styles.pressed : undefined)}
        >
          <ProductImage imageSrc={product.imageSrc} name={product.name} size={64} borderRadius={10} />
          <View style={styles.listBody}>
            <Text style={styles.name} numberOfLines={2}>
              {product.name}
            </Text>
            <Text style={styles.cat}>{product.category}</Text>
            <Text style={styles.price}>₱{product.price.toFixed(0)}</Text>
          </View>
        </Pressable>
      </Link>
    );
  }

  return (
    <View style={sx(styles.gridCard, cardShadow(isDark))}>
      <Pressable onPress={goDetail} style={styles.gridTap}>
        <View style={styles.imgWrap}>
          <ProductImage imageSrc={product.imageSrc} name={product.name} size={100} borderRadius={12} />
        </View>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.desc} numberOfLines={2}>
          {product.description}
        </Text>
        <View style={styles.priceRow}>
          {isRx ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Rx</Text>
            </View>
          ) : (
            <View style={styles.badgeSpacer} />
          )}
          <Text style={styles.price}>₱{product.price.toFixed(0)}</Text>
        </View>
      </Pressable>
      <View style={styles.btnRow}>
        <Pressable onPress={addToCart} style={({ pressed }) => sx(styles.btnOutline, pressed ? styles.pressed : undefined)}>
          <Text style={styles.btnOutlineText} numberOfLines={1}>
            Add to cart
          </Text>
        </Pressable>
        <Pressable
          onPress={() => openBuyNowPeek(product.id)}
          style={({ pressed }) => sx(styles.btnPrimary, pressed ? styles.pressed : undefined)}
        >
          <Text style={styles.btnPrimaryText}>Buy now</Text>
        </Pressable>
      </View>
    </View>
  );
}

function makeStyles(c: AppColors) {
  return StyleSheet.create({
    pressed: { opacity: 0.92 },
    gridCard: {
      flex: 1,
      minWidth: 0,
      minHeight: 340,
      borderRadius: ui.cardRadius,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.card,
      padding: 14,
      marginBottom: 12,
      justifyContent: "space-between",
    },
    gridTap: { flex: 1 },
    imgWrap: {
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: c.inputBg,
      borderRadius: 14,
      paddingVertical: 14,
      marginBottom: 12,
      minHeight: 130,
      borderWidth: 1,
      borderColor: c.border,
    },
    desc: { marginTop: 6, fontSize: elderType.caption, color: c.muted, lineHeight: 20, minHeight: 40 },
    priceRow: {
      marginTop: 10,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    badge: {
      backgroundColor: "rgba(94, 234, 212, 0.35)",
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    badgeSpacer: { width: 1 },
    badgeText: { fontSize: 11, fontWeight: "800", color: c.forest },
    btnRow: { flexDirection: "row", gap: 8, marginTop: 14 },
    btnOutline: {
      flex: 1,
      borderWidth: 1,
      borderColor: c.border,
      paddingVertical: 12,
      paddingHorizontal: 6,
      borderRadius: ui.btnRadius,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: c.inputBg,
      minHeight: 44,
    },
    btnOutlineText: { fontSize: elderType.caption, fontWeight: "800", color: c.text },
    btnPrimary: {
      flex: 1,
      backgroundColor: c.forestOnDark,
      paddingVertical: 12,
      paddingHorizontal: 6,
      borderRadius: ui.btnRadius,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
    },
    btnPrimaryText: { fontSize: elderType.caption, fontWeight: "800", color: c.white },
    listCard: {
      flexDirection: "row",
      gap: 14,
      padding: 14,
      borderRadius: ui.cardRadius,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.card,
      marginBottom: 12,
    },
    listBody: { flex: 1, minWidth: 0 },
    name: { fontSize: elderType.label, fontWeight: "800", color: c.text, lineHeight: 22 },
    cat: { marginTop: 4, fontSize: elderType.caption, color: c.muted, fontWeight: "600" },
    price: { fontSize: 18, fontWeight: "800", color: c.forest },
  });
}
