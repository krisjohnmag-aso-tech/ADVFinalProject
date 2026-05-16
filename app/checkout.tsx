import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { pharmacy } from "@/constants/pharmacyTheme";
import { palette } from "@/constants/theme";
import { ui } from "@/constants/ui";
import { useAuth } from "@/context/AuthProvider";
import { useCart } from "@/context/CartProvider";
import { getProductById } from "@/lib/products";
import { sx, sxText } from "@/lib/sx";

const BUY_NOW_KEY = "pharmalink_buy_now_v1";
const webPointer: { cursor: "pointer" } | undefined = Platform.OS === "web" ? { cursor: "pointer" } : undefined;

type BuyNowSelection = {
  productId: string;
  quantity: number;
  packagingId: string;
  packagingLabel: string;
  unitPrice: number;
  unitCount: number;
};

function safeParseBuyNow(raw: string | null): BuyNowSelection | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<BuyNowSelection>;
    if (typeof parsed.productId !== "string") return null;
    if (typeof parsed.quantity !== "number" || parsed.quantity <= 0) return null;
    if (typeof parsed.packagingLabel !== "string") return null;
    if (typeof parsed.unitPrice !== "number" || parsed.unitPrice < 0) return null;
    if (typeof parsed.packagingId !== "string") return null;
    if (typeof parsed.unitCount !== "number" || parsed.unitCount <= 0) return null;
    return {
      productId: parsed.productId,
      quantity: Math.floor(parsed.quantity),
      packagingId: parsed.packagingId,
      packagingLabel: parsed.packagingLabel,
      unitPrice: parsed.unitPrice,
      unitCount: Math.floor(parsed.unitCount),
    };
  } catch {
    return null;
  }
}

function Field({ label, children, first }: { label: string; children: ReactNode; first?: boolean }) {
  return (
    <View style={sx(styles.field, first ? styles.fieldFirst : undefined)}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

export default function CheckoutScreen() {
  const { subtotal, clear, count, lines } = useCart();
  const { user, createOrder } = useAuth();
  const [placed, setPlaced] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [buyNow, setBuyNow] = useState<BuyNowSelection | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const params = useLocalSearchParams<{ mode?: string }>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 920;

  const loadBuyNow = useCallback(async () => {
    const mode = typeof params.mode === "string" ? params.mode : "";
    if (mode === "buy-now") {
      const raw = await AsyncStorage.getItem(BUY_NOW_KEY);
      setBuyNow(safeParseBuyNow(raw));
    } else {
      setBuyNow(null);
    }
    setHydrated(true);
  }, [params.mode]);

  useEffect(() => {
    void loadBuyNow();
  }, [loadBuyNow]);

  useEffect(() => {
    if (!user) return;
    setFullName(user.name);
    setEmail(user.email);
    setDeliveryAddress(user.address?.trim() ? user.address : "");
  }, [user]);

  const isBuyNowMode = hydrated && params.mode === "buy-now" && !!buyNow;
  const buyNowProduct = buyNow ? getProductById(buyNow.productId) : null;
  const effectiveCount = isBuyNowMode ? (buyNow?.quantity ?? 0) : count;
  const effectiveSubtotal = isBuyNowMode ? (buyNow ? buyNow.unitPrice * buyNow.quantity : 0) : subtotal;
  const canPlaceOrder = effectiveCount > 0 && !!user;
  const cartEmpty = !isBuyNowMode && count === 0;

  const placeOrder = async () => {
    setPlaceError(null);
    if (!user) {
      setPlaceError("Please sign in to place your order.");
      router.push("/login");
      return;
    }
    if (!deliveryAddress.trim()) {
      setPlaceError("Please enter a delivery address.");
      return;
    }
    if (isBuyNowMode) {
      const res = await createOrder({
        total: effectiveSubtotal,
        lines: [
          {
            productId: buyNow?.productId ?? "",
            productName: buyNowProduct?.name ?? "Selected product",
            quantity: buyNow?.quantity ?? 1,
            packagingLabel: buyNow?.packagingLabel ?? "1 piece",
            unitPrice: buyNow?.unitPrice ?? 0,
            lineTotal: effectiveSubtotal,
          },
        ],
      });
      if (!res.ok) {
        setPlaceError(res.error ?? "Unable to place order.");
        return;
      }
      await AsyncStorage.removeItem(BUY_NOW_KEY);
      setBuyNow(null);
      setPlaced(true);
      return;
    }
    const res = await createOrder({
      total: effectiveSubtotal,
      lines: lines.map((line) => {
        const product = getProductById(line.productId);
        return {
          productId: line.productId,
          productName: product?.name ?? "Product",
          quantity: line.quantity,
          packagingLabel: line.packagingLabel,
          unitPrice: line.unitPrice,
          lineTotal: line.quantity * line.unitPrice,
        };
      }),
    });
    if (!res.ok) {
      setPlaceError(res.error ?? "Unable to place order.");
      return;
    }
    clear();
    setPlaced(true);
  };

  if (!hydrated) {
    return (
      <PharmacyShell subheaderTitle="Checkout">
        <View style={styles.loadingWrap}>
          <Text style={styles.muted}>Loading…</Text>
        </View>
      </PharmacyShell>
    );
  }

  if (placed) {
    return (
      <PharmacyShell subheaderTitle="Order placed">
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.placedCard}>
            <Text style={styles.placedTitle}>Order placed</Text>
            <Text style={styles.lead}>
              Thanks{user ? `, ${user.name}` : ""}! Your order was created successfully.
            </Text>
            <Pressable
              style={sx(styles.primaryBtn, webPointer)}
              onPress={() => router.replace("/(tabs)/products")}
            >
              <Text style={styles.primaryBtnText}>Continue shopping</Text>
            </Pressable>
            <Link href="/" asChild>
              <Pressable style={sx(styles.outlineBtn, webPointer)}>
                <Text style={styles.outlineBtnText}>Home</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </PharmacyShell>
    );
  }

  if (cartEmpty) {
    return (
      <PharmacyShell subheaderTitle="Checkout">
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.lead}>Add products from the catalog before checking out.</Text>
          <Pressable style={sx(styles.primaryBtn, webPointer)} onPress={() => router.replace("/(tabs)/products")}>
            <Text style={styles.primaryBtnText}>Browse products</Text>
          </Pressable>
          <Pressable style={sx(styles.outlineBtn, webPointer)} onPress={() => router.replace("/(tabs)/cart")}>
            <Text style={styles.outlineBtnText}>Back to cart</Text>
          </Pressable>
        </View>
      </PharmacyShell>
    );
  }

  const summaryCard = (
    <View style={styles.summaryCard}>
      <Text style={styles.cardTitle}>Order summary</Text>
      {isBuyNowMode ? (
        <View style={styles.mintBox}>
          <Text style={styles.mintLabel}>Buying now</Text>
          <Text style={styles.mintTitle}>{buyNowProduct?.name ?? "Selected product"}</Text>
          <Text style={styles.mintMeta}>
            {buyNow?.packagingLabel} · Qty {buyNow?.quantity}
          </Text>
        </View>
      ) : (
        <View style={styles.cartLines}>
          {lines.map((line, i) => {
            const p = getProductById(line.productId);
            return (
              <Text
                key={`${line.productId}-${line.packagingLabel}-${i}`}
                style={sxText(styles.cartLine, styles.cartLineItem)}
                numberOfLines={2}
              >
                {(p?.name ?? "Item") + ` × ${line.quantity}`}
              </Text>
            );
          })}
        </View>
      )}
      <View style={styles.summaryRows}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Items</Text>
          <Text style={styles.summaryValue}>{effectiveCount}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total</Text>
          <Text style={styles.summaryTotal}>₱{effectiveSubtotal.toFixed(0)}</Text>
        </View>
      </View>
      {!user ? (
        <Text style={styles.guestNote}>Cart items are for this visit only until you sign in.</Text>
      ) : null}
      {isBuyNowMode ? (
        <Text style={styles.disclaimer}>Buy Now checkout only includes the selected item.</Text>
      ) : null}
    </View>
  );

  const deliveryCard = (
    <View style={styles.formCard}>
      {!user ? (
        <View style={styles.loginBanner}>
          <Text style={styles.loginBannerText}>Sign in to place your order. You can fill in delivery details first.</Text>
          <Link href="/login" asChild>
            <Pressable style={sx(styles.loginBannerBtn, webPointer)}>
              <Text style={styles.loginBannerBtnText}>Sign in</Text>
            </Pressable>
          </Link>
        </View>
      ) : null}

      <Field label="Full name" first={!user}>
        <TextInput
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Your name"
          placeholderTextColor="#94a3b8"
        />
      </Field>
      <Field label="Email">
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor="#94a3b8"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </Field>
      <Field label="Delivery address">
        <TextInput
          style={sxText(styles.input, styles.inputTall)}
          value={deliveryAddress}
          onChangeText={setDeliveryAddress}
          placeholder="House no., street, barangay, city"
          placeholderTextColor="#94a3b8"
          multiline
        />
      </Field>
      <Field label="Payment method">
        <View style={styles.codRow}>
          <Text style={styles.codText}>Cash on delivery</Text>
        </View>
      </Field>
      <Field label="Notes (optional)">
        <TextInput
          style={sxText(styles.input, styles.inputTall)}
          value={orderNotes}
          onChangeText={setOrderNotes}
          placeholder="Gate code, landmarks, etc."
          placeholderTextColor="#94a3b8"
          multiline
        />
      </Field>

      {placeError ? <Text style={styles.err}>{placeError}</Text> : null}

      <Pressable
        style={sx(styles.primaryBtn, !canPlaceOrder ? styles.disabled : undefined, webPointer)}
        disabled={!canPlaceOrder}
        onPress={() => void placeOrder()}
      >
        <Text style={styles.primaryBtnText}>{user ? "Place order" : "Sign in to place order"}</Text>
      </Pressable>
      <Pressable
        style={sx(styles.outlineBtn, webPointer)}
        onPress={() => (isBuyNowMode ? router.replace("/(tabs)/products") : router.replace("/(tabs)/cart"))}
      >
        <Text style={styles.outlineBtnText}>{isBuyNowMode ? "Back to products" : "Back to cart"}</Text>
      </Pressable>
    </View>
  );

  return (
    <PharmacyShell subheaderTitle="Checkout">
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={Platform.OS === "web"}
      >
        <Text style={sxText(styles.pageLead, styles.pageLeadSpaced)}>Enter delivery details and place your order.</Text>
        <View style={sx(styles.split, wide ? styles.splitRow : undefined)}>
          <View style={sx(styles.splitCol, wide ? styles.splitColMain : undefined)}>{deliveryCard}</View>
          <View
            style={sx(
              styles.splitCol,
              wide ? styles.splitColSide : undefined,
              wide ? styles.splitColSideSpaced : undefined,
            )}
          >
            {summaryCard}
          </View>
        </View>
      </ScrollView>
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, width: "100%", maxWidth: "100%" },
  scroll: {
    flexGrow: 1,
    width: "100%",
    maxWidth: "100%",
    paddingTop: ui.pagePadTop,
    paddingBottom: ui.pagePadBottom,
  },
  loadingWrap: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },
  emptyTitle: { fontSize: 22, fontWeight: "800", color: palette.text },
  muted: { color: palette.muted, fontSize: 16 },
  pageLead: { fontSize: 15, color: palette.muted, lineHeight: 22, width: "100%" },
  pageLeadSpaced: { marginBottom: ui.sectionGap },
  split: { width: "100%", maxWidth: "100%" },
  splitRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    maxWidth: 1040,
    alignSelf: "center",
  },
  splitCol: { width: "100%", minWidth: 0, marginBottom: 20 },
  splitColMain: { flex: 1.2 },
  splitColSide: { flex: 0.8, minWidth: 280, maxWidth: 400 },
  splitColSideSpaced: { marginBottom: 0, marginLeft: 24 },
  formCard: {
    width: "100%",
    backgroundColor: palette.card,
    borderRadius: ui.cardRadius,
    padding: 22,
    borderWidth: 1,
    borderColor: palette.border,
  },
  summaryCard: {
    width: "100%",
    backgroundColor: palette.card,
    borderRadius: ui.cardRadius,
    padding: 22,
    borderWidth: 1,
    borderColor: palette.border,
  },
  cardTitle: { fontSize: 18, fontWeight: "800", color: palette.text, marginBottom: 14 },
  loginBanner: {
    backgroundColor: "#ecfdf5",
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "rgba(15, 41, 34, 0.12)",
  },
  loginBannerText: { fontSize: 14, color: palette.text, lineHeight: 20 },
  loginBannerBtn: {
    alignSelf: "flex-start",
    backgroundColor: pharmacy.forest,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  loginBannerBtnText: { color: "#fff", fontWeight: "800", fontSize: 14 },
  field: { marginTop: 18, width: "100%" },
  fieldFirst: { marginTop: 4 },
  fieldLabel: { fontSize: 14, fontWeight: "700", color: palette.text, marginBottom: 8 },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "web" ? 12 : 10,
    fontSize: 16,
    color: palette.text,
    backgroundColor: pharmacy.white,
  },
  inputTall: { minHeight: 88, textAlignVertical: "top", paddingTop: 12 },
  codRow: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: pharmacy.white,
  },
  codText: { fontSize: 15, fontWeight: "700", color: palette.text },
  mintBox: {
    backgroundColor: "rgba(94, 234, 212, 0.28)",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(15, 41, 34, 0.12)",
  },
  mintLabel: { fontSize: 11, fontWeight: "800", color: pharmacy.forest, textTransform: "uppercase" },
  mintTitle: { marginTop: 6, fontSize: 16, fontWeight: "800", color: palette.text },
  mintMeta: { marginTop: 4, fontSize: 13, color: palette.muted },
  cartLines: { marginBottom: 14 },
  cartLineItem: { marginBottom: 8 },
  cartLine: { fontSize: 14, color: palette.text, lineHeight: 20 },
  summaryRows: { paddingTop: 4, borderTopWidth: 1, borderTopColor: palette.border },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 },
  summaryLabel: { fontSize: 14, color: palette.muted, fontWeight: "600" },
  summaryValue: { fontSize: 15, fontWeight: "800", color: palette.text },
  summaryTotal: { fontSize: 20, fontWeight: "800", color: pharmacy.forest },
  guestNote: { marginTop: 14, fontSize: 12, color: palette.muted, lineHeight: 17 },
  disclaimer: { marginTop: 10, fontSize: 12, color: palette.muted, lineHeight: 17 },
  placedCard: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    backgroundColor: palette.card,
    borderRadius: ui.cardRadius,
    padding: 24,
    borderWidth: 1,
    borderColor: palette.border,
  },
  placedTitle: { fontSize: 26, fontWeight: "800", color: palette.text },
  lead: { fontSize: 15, color: palette.muted, lineHeight: 22 },
  err: { marginTop: 16, color: "#dc2626", fontSize: 14, fontWeight: "600" },
  primaryBtn: {
    marginTop: 22,
    backgroundColor: pharmacy.forest,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    minHeight: 48,
    justifyContent: "center",
  },
  primaryBtnText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  outlineBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    backgroundColor: palette.card,
  },
  outlineBtnText: { fontWeight: "700", color: palette.text, fontSize: 15 },
  disabled: { opacity: 0.5 },
});
