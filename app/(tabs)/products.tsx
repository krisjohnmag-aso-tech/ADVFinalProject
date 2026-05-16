import { Link } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { ProductCard } from "@/components/ProductCard";
import { PageHeader } from "@/components/ui/PageHeader";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useSearch } from "@/context/SearchProvider";
import { useTheme } from "@/context/ThemeProvider";
import type { Product } from "@/lib/products";
import { products } from "@/lib/products";
import { sx, sxText } from "@/lib/sx";

const FILTERS: { label: string; match: (p: Product) => boolean }[] = [
  { label: "All", match: () => true },
  { label: "Prescription", match: (p) => p.category === "Prescription" },
  { label: "OTC", match: (p) => p.category === "OTC" },
  { label: "Wellness", match: (p) => p.category === "Wellness" },
  { label: "First Aid", match: (p) => p.category === "First Aid" },
  { label: "Baby Care", match: (p) => p.category === "Baby Care" },
  { label: "Personal Care", match: (p) => p.category === "Personal Care" },
];

export default function ProductsTab() {
  const { query } = useSearch();
  const [filterIdx, setFilterIdx] = useState(0);
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const cols = width >= 1024 ? 3 : width >= 640 ? 2 : 1;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byCat = products.filter(FILTERS[filterIdx]?.match ?? (() => true));
    if (!q) return byCat;
    return byCat.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }, [filterIdx, query]);

  const listHeader = (
    <>
      <PageHeader
        title="Products"
        subtitle="Browse medicines and health products. Use the search bar above to filter."
        right={
          <Link href="/(tabs)/cart" asChild>
            <Pressable style={styles.goCart}>
              <Text style={styles.goCartText}>Go to cart</Text>
            </Pressable>
          </Link>
        }
      />
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Licensed pharmacy-style ordering</Text>
      </View>
      <View style={styles.pills}>
        {FILTERS.map((f, i) => (
          <Pressable
            key={f.label}
            onPress={() => setFilterIdx(i)}
            style={sx(styles.pill, i === filterIdx ? styles.pillOn : undefined)}
          >
            <Text style={sxText(styles.pillText, i === filterIdx ? styles.pillTextOn : undefined)}>{f.label}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );

  return (
    <PharmacyShell>
      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={cols}
        columnWrapperStyle={cols > 1 ? styles.colWrap : undefined}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={listHeader}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <ProductCard product={item} layout="grid" />
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No products match your search.</Text>}
      />
    </PharmacyShell>
  );
}

function makeStyles(c: AppColors) {
  return StyleSheet.create({
    list: { flex: 1 },
    listContent: { paddingTop: ui.pagePadTop, paddingBottom: ui.pagePadBottom },
    goCart: {
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.card,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: ui.btnRadius,
      minHeight: 44,
      justifyContent: "center",
    },
    goCartText: { fontSize: elderType.label, fontWeight: "800", color: c.text },
    badge: {
      alignSelf: "flex-start",
      marginBottom: 14,
      backgroundColor: "rgba(94, 234, 212, 0.35)",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
    },
    badgeText: { fontSize: elderType.caption, fontWeight: "800", color: c.forest },
    pills: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
    pill: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.card,
      minHeight: 44,
      justifyContent: "center",
    },
    pillOn: { backgroundColor: c.forestOnDark, borderColor: c.forestOnDark },
    pillText: { fontSize: elderType.caption, fontWeight: "700", color: c.text },
    pillTextOn: { color: c.white },
    colWrap: { gap: 12 },
    cell: { flex: 1, minWidth: 0 },
    empty: { textAlign: "center", color: c.muted, marginTop: 32, fontSize: elderType.body },
  });
}
