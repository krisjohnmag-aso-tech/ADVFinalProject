import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ProductImage } from "@/components/ProductImage";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { palette } from "@/constants/theme";
import { useCart } from "@/context/CartProvider";
import { useContentWidth } from "@/lib/layout";
import { getProductById } from "@/lib/products";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { add, openBuyNowPeek } = useCart();
  const contentW = useContentWidth();
  const product = useMemo(() => (id ? getProductById(String(id)) : null), [id]);
  const [packIdx, setPackIdx] = useState(0);

  if (!product) {
    return (
      <PharmacyShell subheaderTitle="Product">
        <View style={styles.notFound}>
          <Text style={styles.muted}>Product not found.</Text>
        </View>
      </PharmacyShell>
    );
  }

  const packaging = product.packagingOptions[packIdx] ?? product.packagingOptions[0];

  return (
    <PharmacyShell subheaderTitle={product.name}>
      <ScrollView
        contentContainerStyle={[styles.scroll, Platform.OS === "web" && styles.scrollWeb]}
        showsVerticalScrollIndicator={Platform.OS === "web"}
      >
        <View style={[styles.content, contentW != null && { width: contentW, alignSelf: "center" }]}>
          <ProductImage imageSrc={product.imageSrc} name={product.name} size={200} borderRadius={16} />
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.cat}>{product.category}</Text>
          <Text style={styles.desc}>{product.description}</Text>

          <Text style={styles.section}>Packaging</Text>
          <View style={styles.chips}>
            {product.packagingOptions.map((p, i) => (
              <Pressable
                key={p.id}
                onPress={() => setPackIdx(i)}
                style={[styles.chip, i === packIdx && styles.chipOn]}
              >
                <Text style={[styles.chipText, i === packIdx && styles.chipTextOn]}>{p.label}</Text>
                <Text style={[styles.chipPrice, i === packIdx && styles.chipTextOn]}>₱{p.price}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.primary}
              onPress={() => {
                if (!packaging) return;
                add(product, 1, packaging);
              }}
            >
              <Text style={styles.primaryText}>Add to cart</Text>
            </Pressable>
            <Pressable
              style={styles.outline}
              onPress={() => {
                openBuyNowPeek(product.id);
              }}
            >
              <Text style={styles.outlineText}>Buy now</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  notFound: { flex: 1, padding: 24, justifyContent: "center" },
  muted: { color: palette.muted, fontSize: 16 },
  scroll: { paddingBottom: 40, paddingHorizontal: 20, flexGrow: 1 },
  scrollWeb: { alignItems: "center" },
  content: { width: "100%", paddingTop: 8 },
  name: { marginTop: 16, fontSize: 24, fontWeight: "800", color: palette.text },
  cat: { marginTop: 6, fontSize: 13, fontWeight: "700", color: palette.brandLight },
  desc: { marginTop: 10, fontSize: 15, color: palette.muted, lineHeight: 22 },
  section: { marginTop: 22, fontSize: 12, fontWeight: "800", color: palette.muted, textTransform: "uppercase" },
  chips: { marginTop: 10, gap: 10 },
  chip: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    padding: 14,
    backgroundColor: palette.card,
  },
  chipOn: { borderColor: palette.brandLight, backgroundColor: "#eef8f4" },
  chipText: { fontSize: 14, fontWeight: "700", color: palette.text },
  chipTextOn: { color: palette.brand },
  chipPrice: { marginTop: 4, fontSize: 13, color: palette.muted },
  actions: { marginTop: 24, gap: 10 },
  primary: { backgroundColor: palette.brandLight, paddingVertical: 15, borderRadius: 14, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  outline: {
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    backgroundColor: palette.card,
  },
  outlineText: { fontWeight: "800", color: palette.text, fontSize: 16 },
});
