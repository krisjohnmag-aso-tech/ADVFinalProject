import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { cardLiftStyle } from "@/constants/theme";
import { ui } from "@/constants/ui";
import { categories } from "@/data/categories";
import { filterProductsByCategorySlug } from "@/lib/products";

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const list = useMemo(() => filterProductsByCategorySlug(String(slug ?? "")), [slug]);
  const meta = categories.find((c) => c.slug === slug);
  const title = meta?.name ?? String(slug ?? "Category");
  const { width } = useWindowDimensions();
  const cols = width >= 1024 ? 3 : width >= 640 ? 2 : 1;

  const header = meta ? (
    <View style={[styles.banner, cardLiftStyle]}>
      <ProductImage imageSrc={meta.image} name={meta.name} size={80} borderRadius={16} />
      <View style={styles.bannerText}>
        <Text style={styles.bannerTitle}>{meta.name}</Text>
        <Text style={styles.sub}>{meta.description}</Text>
      </View>
    </View>
  ) : (
    <Text style={styles.bannerTitle}>{slug}</Text>
  );

  return (
    <PharmacyShell subheaderTitle={title}>
      <FlatList
        style={styles.list}
        data={list}
        keyExtractor={(item) => item.id}
        numColumns={cols}
        columnWrapperStyle={cols > 1 ? styles.colWrap : undefined}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={<View style={styles.header}>{header}</View>}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <ProductCard product={item} layout="grid" />
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No products in this category.</Text>}
      />
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  listContent: { paddingTop: ui.pagePadTop, paddingBottom: ui.pagePadBottom },
  header: { marginBottom: 16 },
  banner: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
    padding: 16,
    borderRadius: ui.cardRadius,
    backgroundColor: ui.colors.card,
    borderWidth: 1,
    borderColor: ui.colors.border,
  },
  bannerText: { flex: 1, minWidth: 0 },
  bannerTitle: { fontSize: 22, fontWeight: "800", color: ui.colors.text },
  sub: { marginTop: 6, fontSize: 14, color: ui.colors.muted, lineHeight: 20 },
  colWrap: { gap: 12 },
  cell: { flex: 1, minWidth: 0 },
  empty: { textAlign: "center", color: ui.colors.muted, marginTop: 24, fontSize: 15 },
});
