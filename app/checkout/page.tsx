"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import { useCart } from "../cart/CartProvider";
import { useAuth } from "../auth/AuthProvider";
import { getProductById } from "../lib/products";

const BUY_NOW_KEY = "pharmalink_buy_now_v1";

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

export default function CheckoutPage() {
  const { subtotal, clear, count, lines } = useCart();
  const { user, createOrder } = useAuth();
  const [placed, setPlaced] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [buyNow, setBuyNow] = useState<BuyNowSelection | null>(null);
  const [mode, setMode] = useState<string | null>(null);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setBuyNow(safeParseBuyNow(window.sessionStorage.getItem(BUY_NOW_KEY)));
    setMode(new URLSearchParams(window.location.search).get("mode"));
    setHasHydrated(true);
  }, []);

  const isBuyNowMode = hasHydrated && mode === "buy-now" && !!buyNow;
  const buyNowProduct = buyNow ? getProductById(buyNow.productId) : null;
  const effectiveCount = isBuyNowMode ? buyNow.quantity : count;
  const effectiveSubtotal = isBuyNowMode ? buyNow.unitPrice * buyNow.quantity : subtotal;

  const disabled = useMemo(() => effectiveCount === 0 || !user, [effectiveCount, user]);

  if (placed) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-6 md:px-6 md:py-10">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Order placed
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Thanks{user ? `, ${user.name}` : ""}! Your demo order was created.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center rounded-2xl bg-brand px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#5b21b6]"
            >
              Continue shopping
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-2xl border border-border bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Delivery and payment for this order. Name and email come from your account.
          </p>
        </div>
        {!user ? (
          <Link
            href="/login"
            className="rounded-2xl border border-border bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
          >
            Login for faster checkout
          </Link>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-3xl border border-border bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              Full name
              <input
                key={user ? `checkout-name-${user.id}` : "checkout-name-guest"}
                readOnly={!!user}
                disabled={!user}
                defaultValue={user?.name ?? ""}
                placeholder={user ? undefined : "Sign in to continue"}
                autoComplete="name"
                className="h-11 rounded-2xl border border-border px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand/40 focus:shadow-[0_0_0_4px_rgba(109,40,217,0.10)] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 read-only:bg-slate-50 read-only:text-slate-800"
              />
              {user ? (
                <span className="text-xs font-normal text-slate-500">
                  From your account. Change it in{" "}
                  <Link href="/account/settings" className="font-medium text-brand underline-offset-2 hover:underline">
                    Account settings
                  </Link>
                  .
                </span>
              ) : null}
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              Email
              <input
                key={user ? `checkout-email-${user.id}` : "checkout-email-guest"}
                readOnly={!!user}
                disabled={!user}
                defaultValue={user?.email ?? ""}
                placeholder={user ? undefined : "Sign in to continue"}
                type="email"
                autoComplete="email"
                className="h-11 rounded-2xl border border-border px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand/40 focus:shadow-[0_0_0_4px_rgba(109,40,217,0.10)] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 read-only:bg-slate-50 read-only:text-slate-800"
              />
              {user ? (
                <span className="text-xs font-normal text-slate-500">
                  From your account. Change it in{" "}
                  <Link href="/account/settings" className="font-medium text-brand underline-offset-2 hover:underline">
                    Account settings
                  </Link>
                  .
                </span>
              ) : null}
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-800 sm:col-span-2">
              Delivery address
              <input
                key={user?.id ?? "guest"}
                defaultValue={user?.address ?? ""}
                placeholder="House no., street, barangay, city"
                autoComplete="street-address"
                className="h-11 rounded-2xl border border-border bg-white px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand/40 focus:shadow-[0_0_0_4px_rgba(109,40,217,0.10)]"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              Payment method
              <select className="h-11 rounded-2xl border border-border bg-white px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand/40 focus:shadow-[0_0_0_4px_rgba(109,40,217,0.10)]">
                <option>Cash on delivery</option>
                <option>Card</option>
                <option>eWallet</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              Notes (optional)
              <input
                placeholder="Gate code, landmarks, etc."
                className="h-11 rounded-2xl border border-border bg-white px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-brand/40 focus:shadow-[0_0_0_4px_rgba(109,40,217,0.10)]"
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={disabled}
              onClick={async () => {
                setPlaceError(null);
                if (!user) {
                  setPlaceError("Please create an account or login before placing an order.");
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
                  window.sessionStorage.removeItem(BUY_NOW_KEY);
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
              }}
              className={[
                "inline-flex h-11 items-center justify-center rounded-2xl px-5 text-sm font-semibold shadow-sm focus:outline-none focus:ring-4",
                disabled
                  ? "bg-slate-200 text-slate-500"
                  : "bg-brand text-white hover:bg-[#5b21b6] focus:ring-[rgba(109,40,217,0.20)]",
              ].join(" ")}
            >
              Place order
            </button>
            <Link
              href={isBuyNowMode ? "/products" : "/cart"}
              className="inline-flex h-11 items-center justify-center rounded-2xl border border-border bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
            >
              {isBuyNowMode ? "Back to products" : "Back to cart"}
            </Link>
          </div>
          {placeError ? (
            <div className="mt-4 rounded-2xl border border-border bg-surface p-3 text-sm text-slate-700">
              {placeError}
            </div>
          ) : null}
        </section>

        <aside className="rounded-3xl border border-border bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
          <div className="text-sm font-semibold text-slate-900">Order total</div>
          <div className="mt-4 space-y-2 text-sm text-slate-700">
            {isBuyNowMode ? (
              <div className="rounded-2xl border border-border bg-surface p-3">
                <div className="text-xs text-slate-500">Buying now</div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  {buyNowProduct?.name ?? "Selected product"}
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  {buyNow?.packagingLabel} • Qty {buyNow?.quantity}
                </div>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <span>Items</span>
              <span className="font-semibold">{effectiveCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Total</span>
              <span className="font-semibold">₱{effectiveSubtotal.toFixed(0)}</span>
            </div>
          </div>
          <div className="mt-4 text-xs leading-6 text-slate-600">
            {isBuyNowMode
              ? "Buy Now checkout only includes the selected item."
              : "Cart is saved per account on this device; orders sync to Firebase when configured."}
          </div>
        </aside>
      </div>
    </main>
  );
}

