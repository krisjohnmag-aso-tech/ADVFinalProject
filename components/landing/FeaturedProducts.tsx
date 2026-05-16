import { useMemo } from "react";
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { ProductCard } from "@/components/ProductCard";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useTheme } from "@/context/ThemeProvider";
import { products } from "@/lib/products";

const FEATURED_COUNT = 6;

export function FeaturedProducts() {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const cols = width >= 900 ? 3 : width >= 520 ? 2 : 1;
  const data = useMemo(() => products.slice(0, FEATURED_COUNT), []);

  return (
    <View style={styles.section}>
      <Text style={styles.kicker}>FEATURED</Text>
      <Text style={styles.title}>Featured products</Text>
      <Text style={styles.sub}>Sample catalog with real cart functionality—add items and checkout anytime.</Text>
      <FlatList
        scrollEnabled={false}
        data={data}
        keyExtractor={(item) => item.id}
        numColumns={cols}
        columnWrapperStyle={cols > 1 ? styles.colWrap : undefined}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <ProductCard product={item} layout="grid" />
          </View>
        )}
      />
    </View>
  );
}

function makeStyles(c: AppColors) {
  return StyleSheet.create({
    section: { marginTop: ui.sectionGap },
    kicker: {
      fontSize: 12,
      fontWeight: "800",
      color: c.forest,
      letterSpacing: 1.4,
    },
    title: { marginTop: 8, fontSize: elderType.title, fontWeight: "800", color: c.text },
    sub: { marginTop: 8, fontSize: elderType.body, color: c.muted, lineHeight: 24, marginBottom: 6 },
    colWrap: { gap: 12 },
    cell: { flex: 1, minWidth: 0 },
    list: { paddingBottom: 8 },
  });
}
