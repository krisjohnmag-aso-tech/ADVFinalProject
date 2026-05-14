"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Product } from "../lib/products";
import { useAuth } from "../auth/AuthProvider";

const BUY_NOW_KEY = "pharmalink_buy_now_v1";

function peso(value: number) {
  return `₱${value.toFixed(0)}`;
}

export function CartPeekBuyNowContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const [qty, setQty] = useState(1);
  const [authWarning, setAuthWarning] = useState(false);
  const [selectedPackagingId, setSelectedPackagingId] = useState(
    product.packagingOptions[0]?.id ?? "piece",
  );

  useEffect(() => {
    setQty(1);
    setSelectedPackagingId(product.packagingOptions[0]?.id ?? "piece");
    setAuthWarning(false);
  }, [product.id]);

  const selectedPackaging = useMemo(
    () =>
      product.packagingOptions.find((x) => x.id === selectedPackagingId) ??
      product.packagingOptions[0],
    [product.packagingOptions, selectedPackagingId],
  );

  const total = (selectedPackaging?.price ?? product.price) * qty;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-4">
        <div className="flex gap-4">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#F0F7F3] dark:bg-forest/30">
            <Image
              src={product.imageSrc || "/images/products/products.svg"}
              alt={product.name}
              width={400}
              height={300}
              quality={85}
              className="max-h-[90%] max-w-[90%] object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="line-clamp-2 text-base font-extrabold text-forest dark:text-slate-100">
              {product.name}
            </div>
            <div className="mt-1 text-[13px] text-text-muted dark:text-slate-400">
              Per piece: {peso(product.packagingOptions[0]?.price ?? product.price)}
            </div>
            <div className="text-[13px] text-text-muted dark:text-slate-400">
              Per pack:{" "}
              {peso(product.packagingOptions.find((x) => x.unitCount > 1)?.price ?? product.price)}
            </div>
          </div>
        </div>

        <section>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-forest-btn dark:text-mint">
            Packaging
          </h3>
          <div className="mt-3 grid gap-2">
            {product.packagingOptions.map((option) => {
              const active = option.id === selectedPackaging?.id;
              return (
                <button
                  type="button"
                  key={option.id}
                  onClick={() => setSelectedPackagingId(option.id)}
                  className={[
                    "flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition duration-150 ease-out",
                    active
                      ? "border-forest-btn bg-mint-soft ring-2 ring-mint/25 dark:bg-forest/40"
                      : "border-border bg-surface-2 hover:border-border-hover hover:bg-mint-soft dark:border-border dark:bg-surface dark:hover:bg-forest/30",
                  ].join(" ")}
                >
                  <span className="text-[13px] font-bold text-forest dark:text-slate-100">{option.label}</span>
                  <span className="text-[13px] font-extrabold text-forest dark:text-slate-100">{peso(option.price)}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-forest-btn dark:text-mint">Quantity</h3>
          <div className="mt-3 flex items-center justify-between rounded-2xl border border-border bg-input-bg px-3 py-3 dark:border-border dark:bg-surface">
            <button
              type="button"
              onClick={() => setQty((prev) => Math.max(1, prev - 1))}
              className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-2 text-forest shadow-sm hover:bg-mint-soft dark:border-border dark:bg-surface-2 dark:text-slate-100"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <div className="text-lg font-extrabold text-forest dark:text-slate-100">{qty}</div>
            <button
              type="button"
              onClick={() => setQty((prev) => prev + 1)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface-2 text-forest shadow-sm hover:bg-mint-soft dark:border-border dark:bg-surface-2 dark:text-slate-100"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </section>

        <div className="rounded-2xl border border-border bg-mint-soft px-4 py-3 dark:border-border dark:bg-forest/25">
          <div className="flex items-center justify-between text-[13px] text-text-muted dark:text-slate-400">
            <span>Selected</span>
            <span className="font-bold text-forest dark:text-slate-100">{selectedPackaging?.label ?? "1 piece"}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[13px] text-text-muted dark:text-slate-400">
            <span>Unit price</span>
            <span className="font-bold text-forest dark:text-slate-100">
              {peso(selectedPackaging?.price ?? product.price)}
            </span>
          </div>
          <div className="mt-2 h-px bg-border dark:bg-border" />
          <div className="mt-2 flex items-center justify-between text-base">
            <span className="font-extrabold text-forest dark:text-slate-100">Total</span>
            <span className="font-extrabold text-forest-btn dark:text-mint">{peso(total)}</span>
          </div>
        </div>

        {authWarning ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
            Create an account or login first before checkout.
            <div className="mt-2 flex flex-wrap gap-2">
              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-forest-btn px-3 text-xs font-bold text-white"
                onClick={() => onClose()}
              >
                Create account
              </Link>
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-surface-2 px-3 text-xs font-bold text-forest"
                onClick={() => onClose()}
              >
                Login
              </Link>
            </div>
          </div>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-border bg-surface-2/95 p-5 backdrop-blur dark:border-border dark:bg-surface-2/95">
        <button
          type="button"
          onClick={() => {
            if (!user) {
              setAuthWarning(true);
              return;
            }
            if (!selectedPackaging) return;
            const payload = {
              productId: product.id,
              quantity: qty,
              packagingId: selectedPackaging.id,
              packagingLabel: selectedPackaging.label,
              unitPrice: selectedPackaging.price,
              unitCount: selectedPackaging.unitCount,
            };
            window.sessionStorage.setItem(BUY_NOW_KEY, JSON.stringify(payload));
            onClose();
            window.location.assign("/checkout?mode=buy-now");
          }}
          className="inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-forest-btn px-6 text-[13px] font-bold text-white shadow-sm transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-mint/35"
        >
          Go to checkout • {peso(total)}
        </button>
      </div>
    </div>
  );
}
