"use client";

import type { Product } from "../../lib/products";
import { AddToCartButton } from "./AddToCartButton";
import { ProductOrderDrawer } from "./ProductOrderDrawer";

export function ProductDetailActions({
  product,
}: {
  product: Product;
}) {
  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:justify-end">
      <AddToCartButton
        product={product}
        className="h-11 flex-1 rounded-2xl border border-border bg-white px-4 text-sm font-bold text-slate-900 shadow-sm hover:bg-slate-50 sm:min-w-[8.5rem] sm:flex-initial sm:px-6"
      />
      <ProductOrderDrawer
        product={product}
        triggerLabel="Buy now"
        triggerClassName="h-11 flex-1 rounded-2xl bg-brand px-4 text-sm font-bold text-white shadow-sm hover:bg-[#5b21b6] sm:min-w-[8.5rem] sm:flex-initial sm:px-6"
      />
    </div>
  );
}
