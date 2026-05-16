import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthProvider";
import type { Product, ProductPackagingOption } from "@/lib/products";
import { getProductById } from "@/lib/products";

export type CartLine = {
  id: string;
  productId: string;
  quantity: number;
  packagingId: string;
  packagingLabel: string;
  unitCount: number;
  unitPrice: number;
};

export type CartPeekPanel = "cart" | "buy-now";

export type LastAddedSnapshot = {
  productId: string;
  productName: string;
  imageSrc: string;
  packagingLabel: string;
  unitPrice: number;
  quantityAdded: number;
};

type CartContextValue = {
  lines: CartLine[];
  lastAdded: LastAddedSnapshot | null;
  add: (product: Product, qty?: number, packaging?: ProductPackagingOption) => void;
  remove: (lineId: string) => void;
  setQty: (lineId: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  peekOpen: boolean;
  peekPanel: CartPeekPanel;
  buyNowProductId: string | null;
  openCartPeek: () => void;
  openBuyNowPeek: (productId: string) => void;
  peekShowCart: () => void;
  closeCartPeek: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const LEGACY_CART_KEY = "pharmalink_cart_v1";

function guestCartStorageKey() {
  return "pharmalink_cart_guest";
}

function userCartStorageKey(uid: string) {
  return `pharmalink_cart_user_${uid}`;
}

function safeParseLines(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((x) => {
        const obj = x as {
          id?: unknown;
          productId?: unknown;
          quantity?: unknown;
          packagingId?: unknown;
          packagingLabel?: unknown;
          unitCount?: unknown;
          unitPrice?: unknown;
        };
        if (typeof obj.productId !== "string") return null;
        const q = typeof obj.quantity === "number" ? obj.quantity : 0;
        const quantity = Number.isFinite(q) ? Math.max(0, Math.floor(q)) : 0;
        if (quantity <= 0) return null;
        const p = getProductById(obj.productId);
        const fallbackPackaging = p?.packagingOptions[0] ?? {
          id: "piece",
          label: "1 piece",
          unitCount: 1,
          price: p?.price ?? 0,
        };
        const packagingId =
          typeof obj.packagingId === "string" && obj.packagingId.trim()
            ? obj.packagingId
            : fallbackPackaging.id;
        const id =
          typeof obj.id === "string" && obj.id.trim()
            ? obj.id
            : `${obj.productId}:${packagingId}`;
        return {
          id,
          productId: obj.productId,
          quantity,
          packagingId,
          packagingLabel:
            typeof obj.packagingLabel === "string" && obj.packagingLabel.trim()
              ? obj.packagingLabel
              : fallbackPackaging.label,
          unitCount:
            typeof obj.unitCount === "number" && Number.isFinite(obj.unitCount) && obj.unitCount > 0
              ? Math.floor(obj.unitCount)
              : fallbackPackaging.unitCount,
          unitPrice:
            typeof obj.unitPrice === "number" && Number.isFinite(obj.unitPrice) && obj.unitPrice >= 0
              ? obj.unitPrice
              : fallbackPackaging.price,
        };
      })
      .filter(Boolean) as CartLine[];
  } catch {
    return [];
  }
}

function mergeCartLines(stored: CartLine[], session: CartLine[]): CartLine[] {
  if (session.length === 0) return stored;
  if (stored.length === 0) return session;
  const map = new Map<string, CartLine>();
  for (const line of stored) map.set(line.id, { ...line });
  for (const line of session) {
    const existing = map.get(line.id);
    if (existing) {
      map.set(line.id, { ...existing, quantity: existing.quantity + line.quantity });
    } else {
      map.set(line.id, { ...line });
    }
  }
  return Array.from(map.values());
}

async function clearLegacyGuestCartStorage() {
  await AsyncStorage.multiRemove([guestCartStorageKey(), LEGACY_CART_KEY]);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, authReady } = useAuth();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [peekOpen, setPeekOpen] = useState(false);
  const [peekPanel, setPeekPanel] = useState<CartPeekPanel>("cart");
  const [buyNowProductId, setBuyNowProductId] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<LastAddedSnapshot | null>(null);
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  const openCartPeek = useCallback(() => {
    setPeekPanel("cart");
    setBuyNowProductId(null);
    setPeekOpen(true);
  }, []);

  const openBuyNowPeek = useCallback((productId: string) => {
    setBuyNowProductId(productId);
    setPeekPanel("buy-now");
    setPeekOpen(true);
  }, []);

  const peekShowCart = useCallback(() => {
    setPeekPanel("cart");
    setBuyNowProductId(null);
  }, []);

  const closeCartPeek = useCallback(() => {
    setPeekOpen(false);
    setBuyNowProductId(null);
    setPeekPanel("cart");
  }, []);

  useEffect(() => {
    if (!authReady) return;

    const uid = user?.id ?? null;
    const prev = prevUserIdRef.current;
    const wasLoggedIn = typeof prev === "string" && prev.length > 0;

    if (wasLoggedIn && !uid) {
      setLines([]);
      void clearLegacyGuestCartStorage();
      prevUserIdRef.current = null;
      setHasHydrated(true);
      return;
    }

    prevUserIdRef.current = uid;

    void (async () => {
      if (uid) {
        const raw = await AsyncStorage.getItem(userCartStorageKey(uid));
        const stored = safeParseLines(raw);
        setLines((session) => mergeCartLines(stored, session));
      } else {
        await clearLegacyGuestCartStorage();
        setLines([]);
      }
      setHasHydrated(true);
    })();
  }, [authReady, user?.id]);

  useEffect(() => {
    if (!hasHydrated || !authReady || !user) return;
    void AsyncStorage.setItem(userCartStorageKey(user.id), JSON.stringify(lines));
  }, [hasHydrated, authReady, user?.id, lines, user]);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, l) => sum + l.quantity, 0);
    const subtotal = lines.reduce((sum, l) => {
      return sum + l.unitPrice * l.quantity;
    }, 0);

    return {
      lines,
      lastAdded,
      add: (product, qty = 1, packaging) => {
        const addQty = Math.max(1, Math.floor(qty));
        const selected = packaging ?? product.packagingOptions[0];
        if (!selected) return;
        const lineId = `${product.id}:${selected.id}`;
        setLines((prev) => {
          const idx = prev.findIndex((l) => l.id === lineId);
          if (idx === -1) {
            return [
              ...prev,
              {
                id: lineId,
                productId: product.id,
                quantity: addQty,
                packagingId: selected.id,
                packagingLabel: selected.label,
                unitCount: selected.unitCount,
                unitPrice: selected.price,
              },
            ];
          }
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + addQty };
          return next;
        });
        setLastAdded({
          productId: product.id,
          productName: product.name,
          imageSrc: product.imageSrc,
          packagingLabel: selected.label,
          unitPrice: selected.price,
          quantityAdded: addQty,
        });
        setPeekPanel("cart");
        setBuyNowProductId(null);
        setPeekOpen(true);
      },
      remove: (lineId) => {
        setLines((prev) => prev.filter((l) => l.id !== lineId));
      },
      setQty: (lineId, qty) => {
        const q = Math.max(0, Math.floor(qty));
        setLines((prev) => {
          if (q === 0) return prev.filter((l) => l.id !== lineId);
          const idx = prev.findIndex((l) => l.id === lineId);
          if (idx === -1) return prev;
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: q };
          return next;
        });
      },
      clear: () => setLines([]),
      count,
      subtotal,
      peekOpen,
      peekPanel,
      buyNowProductId,
      openCartPeek,
      openBuyNowPeek,
      peekShowCart,
      closeCartPeek,
    };
  }, [lines, lastAdded, peekOpen, peekPanel, buyNowProductId, openCartPeek, openBuyNowPeek, peekShowCart, closeCartPeek]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
