"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "../../lib/products";
import { useAuth } from "../../auth/AuthProvider";
import { useCart } from "../../cart/CartProvider";

export function ProductOrderDrawer({
  product,
  triggerClassName,
  triggerLabel = "Buy now",
}: {
  product: Product;
  triggerClassName?: string;
  triggerLabel?: string;
}) {
  const { user } = useAuth();
  const { openBuyNowPeek } = useCart();
  const [authHint, setAuthHint] = useState(false);

  const defaultTriggerClass =
    "inline-flex min-h-9 flex-1 items-center justify-center rounded-lg bg-forest-btn px-3 py-2 text-[12.5px] font-bold text-white shadow-sm hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-mint/40 sm:flex-initial";

  return (
    <div className="relative min-w-0 shrink-0">
      <button
        type="button"
        onClick={() => {
          setAuthHint(false);
          if (!user) {
            setAuthHint(true);
            return;
          }
          openBuyNowPeek(product.id);
        }}
        className={triggerClassName ? `${defaultTriggerClass} ${triggerClassName}` : defaultTriggerClass}
      >
        {triggerLabel}
      </button>
      {authHint ? (
        <div
          role="status"
          className="absolute right-0 top-full z-20 mt-1 w-max max-w-[min(100vw-2rem,14rem)] rounded-xl border border-border bg-white p-2.5 text-left text-[11px] font-medium leading-snug text-slate-700 shadow-lg dark:border-border dark:bg-surface dark:text-slate-200"
        >
          Sign in to buy.
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Link
              href="/login"
              className="inline-flex rounded-md bg-forest-btn px-2 py-1 text-[11px] font-bold text-white"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex rounded-md border border-border px-2 py-1 text-[11px] font-bold text-forest dark:border-border dark:text-slate-100"
            >
              Register
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
