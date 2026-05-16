import FontAwesome from "@expo/vector-icons/FontAwesome";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from "react-native-reanimated";
import { ProductImage } from "@/components/ProductImage";
import { pharmacy } from "@/constants/pharmacyTheme";
import { palette } from "@/constants/theme";
import { useCart } from "@/context/CartProvider";
import type { Product, ProductPackagingOption } from "@/lib/products";
import { getProductById } from "@/lib/products";

const BUY_NOW_KEY = "pharmalink_buy_now_v1";

function CheckBadge() {
  const scale = useSharedValue(0.6);

  useEffect(() => {
    scale.value = withSequence(withSpring(1.15, { damping: 8 }), withSpring(1, { damping: 12 }));
  }, [scale]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.checkCircle, anim]}>
      <FontAwesome name="check" size={22} color={pharmacy.white} />
    </Animated.View>
  );
}

function BuyNowPanel({
  product,
  onClose,
  onConfirm,
}: {
  product: Product;
  onClose: () => void;
  onConfirm: (packaging: ProductPackagingOption, quantity: number) => void;
}) {
  const [packIdx, setPackIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setPackIdx(0);
    setQuantity(1);
  }, [product.id]);

  const packaging = product.packagingOptions[packIdx] ?? product.packagingOptions[0];
  const pieceOption = product.packagingOptions.find((p) => p.id === "piece") ?? product.packagingOptions[0];
  const perPiece =
    pieceOption && pieceOption.unitCount > 0 ? Math.round(pieceOption.price / pieceOption.unitCount) : 0;
  const lineTotal = packaging ? packaging.price * quantity : 0;

  return (
    <>
      <View style={styles.headerRow}>
        <Text style={styles.sheetTitle}>Buy now</Text>
        <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
          <FontAwesome name="times" size={20} color={palette.muted} />
        </Pressable>
      </View>

      <View style={styles.itemCard}>
        <ProductImage imageSrc={product.imageSrc} name={product.name} size={72} borderRadius={14} />
        <View style={styles.itemBody}>
          <Text style={styles.itemName} numberOfLines={2}>
            {product.name}
          </Text>
          {perPiece > 0 ? <Text style={styles.itemMeta}>Per piece: ₱{perPiece}</Text> : null}
        </View>
      </View>

      <Text style={styles.sectionLabel}>Packaging</Text>
      <View style={styles.packList}>
        {product.packagingOptions.map((p, i) => (
          <Pressable
            key={p.id}
            onPress={() => setPackIdx(i)}
            style={[styles.packRow, i === packIdx && styles.packRowOn]}
          >
            <Text style={[styles.packLabel, i === packIdx && styles.packLabelOn]}>{p.label}</Text>
            <Text style={[styles.packPrice, i === packIdx && styles.packPriceOn]}>₱{p.price.toFixed(0)}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Quantity</Text>
      <View style={styles.qtyBlock}>
        <Pressable
          style={styles.qtyBtn}
          onPress={() => setQuantity((q) => Math.max(1, q - 1))}
          accessibilityLabel="Decrease quantity"
        >
          <Text style={styles.qtyBtnText}>−</Text>
        </Pressable>
        <Text style={styles.qtyValue}>{quantity}</Text>
        <Pressable
          style={styles.qtyBtn}
          onPress={() => setQuantity((q) => Math.min(99, q + 1))}
          accessibilityLabel="Increase quantity"
        >
          <Text style={styles.qtyBtnText}>+</Text>
        </Pressable>
      </View>

      <View style={styles.summaryBox}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Selected</Text>
          <Text style={styles.summaryVal} numberOfLines={1}>
            {packaging?.label ?? "—"}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Unit price</Text>
          <Text style={styles.summaryVal}>₱{packaging?.price.toFixed(0) ?? "0"}</Text>
        </View>
        <View style={[styles.summaryRow, styles.summaryTotalRow]}>
          <Text style={styles.summaryTotalLabel}>Total</Text>
          <Text style={styles.summaryTotalVal}>₱{lineTotal.toFixed(0)}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.btnGhost} onPress={onClose}>
          <Text style={styles.btnGhostText}>Continue shopping</Text>
        </Pressable>
        <Pressable
          style={[styles.btnPrimary, !packaging && styles.btnDisabled]}
          disabled={!packaging}
          onPress={() => {
            if (!packaging) return;
            onConfirm(packaging, quantity);
          }}
        >
          <Text style={styles.btnPrimaryText}>Go to checkout · ₱{lineTotal.toFixed(0)}</Text>
        </Pressable>
      </View>
    </>
  );
}

export function CartPeekDrawer() {
  const router = useRouter();
  const { peekOpen, peekPanel, lastAdded, count, subtotal, buyNowProductId, closeCartPeek } = useCart();

  const buyNowProduct = buyNowProductId ? getProductById(buyNowProductId) : null;

  const goCheckout = () => {
    closeCartPeek();
    router.push("/checkout");
  };

  const goCart = () => {
    closeCartPeek();
    router.push("/(tabs)/cart");
  };

  const confirmBuyNow = async (packaging: ProductPackagingOption, quantity: number) => {
    if (!buyNowProduct) return;
    await AsyncStorage.setItem(
      BUY_NOW_KEY,
      JSON.stringify({
        productId: buyNowProduct.id,
        quantity,
        packagingId: packaging.id,
        packagingLabel: packaging.label,
        unitPrice: packaging.price,
        unitCount: packaging.unitCount,
      }),
    );
    closeCartPeek();
    router.push({ pathname: "/checkout", params: { mode: "buy-now" } });
  };

  if (!peekOpen) return null;

  const isAdded = peekPanel === "cart" && lastAdded;

  return (
    <Modal visible transparent animationType="none" onRequestClose={closeCartPeek}>
      <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={closeCartPeek} accessibilityLabel="Close" />

        <Animated.View
          entering={SlideInDown.springify().damping(18).stiffness(140)}
          exiting={SlideOutDown.duration(200)}
          style={styles.sheet}
        >
          <View style={styles.handle} />

          <ScrollView
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetScrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {isAdded ? (
              <>
                <View style={styles.headerRow}>
                  <CheckBadge />
                  <View style={styles.headerText}>
                    <Text style={styles.sheetTitle}>Added to cart</Text>
                    <Text style={styles.sheetSub}>
                      {count} item{count === 1 ? "" : "s"} · ₱{subtotal.toFixed(0)} total
                    </Text>
                  </View>
                  <Pressable onPress={closeCartPeek} hitSlop={12} style={styles.closeBtn}>
                    <FontAwesome name="times" size={20} color={palette.muted} />
                  </Pressable>
                </View>

                <View style={styles.itemCard}>
                  <ProductImage
                    imageSrc={lastAdded.imageSrc}
                    name={lastAdded.productName}
                    size={72}
                    borderRadius={14}
                  />
                  <View style={styles.itemBody}>
                    <Text style={styles.itemName} numberOfLines={2}>
                      {lastAdded.productName}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {lastAdded.packagingLabel} ×{lastAdded.quantityAdded}
                    </Text>
                    <Text style={styles.itemPrice}>
                      ₱{(lastAdded.unitPrice * lastAdded.quantityAdded).toFixed(0)}
                    </Text>
                  </View>
                </View>

                <View style={styles.actions}>
                  <Pressable style={styles.btnGhost} onPress={closeCartPeek}>
                    <Text style={styles.btnGhostText}>Continue shopping</Text>
                  </Pressable>
                  <Pressable style={styles.btnOutline} onPress={goCart}>
                    <Text style={styles.btnOutlineText}>View cart</Text>
                  </Pressable>
                  <Pressable style={styles.btnPrimary} onPress={goCheckout}>
                    <Text style={styles.btnPrimaryText}>Checkout</Text>
                  </Pressable>
                </View>
              </>
            ) : peekPanel === "buy-now" && buyNowProduct ? (
              <BuyNowPanel
                product={buyNowProduct}
                onClose={closeCartPeek}
                onConfirm={(packaging, quantity) => {
                  void confirmBuyNow(packaging, quantity);
                }}
              />
            ) : null}
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(15, 41, 34, 0.45)" },
  sheet: {
    backgroundColor: pharmacy.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 12,
    borderWidth: 1,
    borderColor: pharmacy.border,
    borderBottomWidth: 0,
    maxWidth: 520,
    width: "100%",
    alignSelf: "center",
    maxHeight: "88%",
  },
  sheetScroll: { flexGrow: 0 },
  sheetScrollContent: { paddingBottom: 4 },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: pharmacy.border,
    marginBottom: 16,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  headerText: { flex: 1, minWidth: 0 },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: palette.text },
  sheetSub: { marginTop: 4, fontSize: 14, color: palette.muted, fontWeight: "600" },
  closeBtn: { padding: 4, marginLeft: "auto" },
  checkCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: pharmacy.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  itemCard: {
    flexDirection: "row",
    gap: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: palette.pageBg,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: 16,
  },
  itemBody: { flex: 1, minWidth: 0, justifyContent: "center" },
  itemName: { fontSize: 16, fontWeight: "800", color: palette.text },
  itemMeta: { marginTop: 4, fontSize: 13, color: palette.muted },
  itemPrice: { marginTop: 8, fontSize: 18, fontWeight: "800", color: pharmacy.forest },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: pharmacy.forest,
    letterSpacing: 1.1,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  packList: { gap: 8, marginBottom: 18 },
  packRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  packRowOn: { borderColor: pharmacy.forest, backgroundColor: "#eef8f4" },
  packLabel: { fontSize: 14, fontWeight: "700", color: palette.text, flex: 1 },
  packLabelOn: { color: pharmacy.forest },
  packPrice: { fontSize: 14, fontWeight: "800", color: palette.muted },
  packPriceOn: { color: pharmacy.forest },
  qtyBlock: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 16,
    marginBottom: 18,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.pageBg,
  },
  qtyBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnText: { fontSize: 22, fontWeight: "700", color: palette.text },
  qtyValue: { fontSize: 20, fontWeight: "800", minWidth: 36, textAlign: "center", color: palette.text },
  summaryBox: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: palette.pageBg,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: 18,
    gap: 8,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  summaryTotalRow: { marginTop: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: palette.border },
  summaryLabel: { fontSize: 13, color: palette.muted, fontWeight: "600" },
  summaryVal: { fontSize: 13, fontWeight: "700", color: palette.text, flex: 1, textAlign: "right" },
  summaryTotalLabel: { fontSize: 15, fontWeight: "800", color: palette.text },
  summaryTotalVal: { fontSize: 18, fontWeight: "800", color: pharmacy.forest },
  actions: { gap: 10 },
  btnPrimary: {
    backgroundColor: pharmacy.forest,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
  },
  btnPrimaryText: { color: pharmacy.white, fontSize: 16, fontWeight: "800" },
  btnDisabled: { opacity: 0.45 },
  btnOutline: {
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    backgroundColor: pharmacy.white,
  },
  btnOutlineText: { color: palette.text, fontSize: 15, fontWeight: "800" },
  btnGhost: { paddingVertical: 10, alignItems: "center" },
  btnGhostText: { color: palette.muted, fontSize: 15, fontWeight: "700" },
});
