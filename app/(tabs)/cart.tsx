import { Link, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { ProductImage } from "@/components/ProductImage";
import { PageHeader } from "@/components/ui/PageHeader";
import { cardLiftStyle } from "@/constants/theme";
import { pharmacy } from "@/constants/pharmacyTheme";
import { ui } from "@/constants/ui";
import { useAuth } from "@/context/AuthProvider";
import { useCart } from "@/context/CartProvider";
import { getProductById } from "@/lib/products";

export default function CartTab() {
  const { lines, subtotal, count, setQty, remove } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  return (
    <PharmacyShell>
      <PageHeader
        title="Cart"
        subtitle={count === 0 ? "Your cart is empty." : `${count} item${count === 1 ? "" : "s"} ready for checkout.`}
      />

      {lines.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Nothing here yet</Text>
          <Text style={styles.emptySub}>Browse products and tap Add to cart.</Text>
          <Link href="/(tabs)/products" asChild>
            <Pressable style={styles.btn}>
              <Text style={styles.btnText}>Browse products</Text>
            </Pressable>
          </Link>
        </View>
      ) : (
        <>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {lines.map((line) => {
              const p = getProductById(line.productId);
              const lineTotal = line.unitPrice * line.quantity;
              return (
                <View key={line.id} style={[styles.row, cardLiftStyle]}>
                  {p ? (
                    <ProductImage imageSrc={p.imageSrc} name={p.name} size={64} borderRadius={12} />
                  ) : (
                    <View style={styles.ph} />
                  )}
                  <View style={styles.rowBody}>
                    <View style={styles.rowTop}>
                      <Text style={styles.rowName} numberOfLines={2}>
                        {p?.name ?? "Product"}
                      </Text>
                      <Text style={styles.lineTotal}>₱{lineTotal.toFixed(0)}</Text>
                    </View>
                    <Text style={styles.rowMeta}>
                      {line.packagingLabel} · ₱{line.unitPrice.toFixed(0)} each
                    </Text>
                    <View style={styles.qtyRow}>
                      <Pressable style={styles.qtyBtn} onPress={() => setQty(line.id, line.quantity - 1)}>
                        <Text style={styles.qtyBtnText}>−</Text>
                      </Pressable>
                      <Text style={styles.qty}>{line.quantity}</Text>
                      <Pressable style={styles.qtyBtn} onPress={() => setQty(line.id, line.quantity + 1)}>
                        <Text style={styles.qtyBtnText}>+</Text>
                      </Pressable>
                      <Pressable style={styles.remove} onPress={() => remove(line.id)}>
                        <Text style={styles.removeText}>Remove</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View style={[styles.footer, cardLiftStyle]}>
            <View style={styles.footerRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.total}>₱{subtotal.toFixed(0)}</Text>
            </View>
            <Text style={styles.itemCount}>{count} item{count === 1 ? "" : "s"}</Text>
            {!user ? (
              <Text style={styles.hint}>
                Cart is for this visit only until you sign in. Sign in to save items to your account.
              </Text>
            ) : null}
            <Pressable style={styles.checkout} onPress={() => router.push("/checkout")}>
              <Text style={styles.checkoutText}>Proceed to checkout</Text>
            </Pressable>
            <Link href={user ? "/(tabs)/products" : "/login"} asChild>
              <Pressable style={styles.secondary}>
                <Text style={styles.secondaryText}>{user ? "Continue shopping" : "Login for faster checkout"}</Text>
              </Pressable>
            </Link>
          </View>
        </>
      )}
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 48 },
  emptyTitle: { fontSize: 20, fontWeight: "800", color: ui.colors.text },
  emptySub: { marginTop: 8, fontSize: 15, color: ui.colors.muted, textAlign: "center" },
  btn: {
    marginTop: 20,
    backgroundColor: pharmacy.forest,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: ui.btnRadius,
  },
  btnText: { color: "#fff", fontWeight: "700" },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 12 },
  row: {
    flexDirection: "row",
    gap: 14,
    padding: 14,
    backgroundColor: ui.colors.card,
    borderRadius: ui.cardRadius,
    borderWidth: 1,
    borderColor: ui.colors.border,
    marginBottom: 12,
  },
  ph: { width: 64, height: 64, borderRadius: 12, backgroundColor: ui.colors.border },
  rowBody: { flex: 1, minWidth: 0 },
  rowTop: { flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "flex-start" },
  rowName: { flex: 1, fontSize: 15, fontWeight: "800", color: ui.colors.text, lineHeight: 20 },
  lineTotal: { fontSize: 16, fontWeight: "800", color: pharmacy.forest },
  rowMeta: { marginTop: 4, fontSize: 13, color: ui.colors.muted },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: 12, gap: 8 },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: ui.colors.pageBg,
    borderWidth: 1,
    borderColor: ui.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnText: { fontSize: 18, fontWeight: "700", color: ui.colors.text },
  qty: { fontSize: 16, fontWeight: "800", minWidth: 28, textAlign: "center" },
  remove: { marginLeft: "auto" },
  removeText: { color: "#dc2626", fontWeight: "700", fontSize: 13 },
  footer: {
    marginTop: 4,
    padding: 18,
    backgroundColor: ui.colors.card,
    borderRadius: ui.cardRadius,
    borderWidth: 1,
    borderColor: ui.colors.border,
  },
  footerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  totalLabel: { fontSize: 15, color: ui.colors.muted, fontWeight: "700" },
  total: { fontSize: 28, fontWeight: "800", color: pharmacy.forest },
  itemCount: { marginTop: 4, fontSize: 13, color: ui.colors.muted },
  hint: { marginTop: 10, fontSize: 13, color: ui.colors.muted, lineHeight: 18 },
  checkout: {
    marginTop: 16,
    backgroundColor: pharmacy.forest,
    paddingVertical: 16,
    borderRadius: ui.btnRadius,
    alignItems: "center",
  },
  checkoutText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  secondary: { marginTop: 12, alignItems: "center", paddingVertical: 10 },
  secondaryText: { color: pharmacy.forest, fontWeight: "700", fontSize: 15 },
});
