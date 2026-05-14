import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "../app/products/components/AddToCartButton";
import { ProductOrderDrawer } from "../app/products/components/ProductOrderDrawer";

export default function ProductCard({ product }) {
  const imageSrc =
    typeof product?.imageSrc === "string" && product.imageSrc.trim()
      ? product.imageSrc
      : typeof product?.image === "string" && product.image.trim()
        ? product.image
        : "/images/products/products.svg";

  const showGradientFallback = !imageSrc || !String(imageSrc).trim();

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/90 bg-surface-2 shadow-[0_8px_32px_-14px_rgba(13,43,30,0.14)] ring-1 ring-forest/[0.04] transition duration-200 ease-out before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-[1] before:h-[3px] before:bg-gradient-to-r before:from-mint before:to-forest-btn before:opacity-0 before:transition before:duration-300 hover:scale-[1.01] hover:border-border-hover hover:shadow-[0_22px_48px_-18px_rgba(13,43,30,0.2)] hover:ring-mint/20 hover:before:opacity-100 dark:border-border dark:bg-surface-2 dark:ring-white/[0.06]">
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-t-xl bg-[#F0F7F3] shadow-[inset_0_2px_12px_rgba(13,43,30,0.06)] dark:bg-forest/30">
          {showGradientFallback ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-forest-mid to-[#2A7A55]">
              <span className="px-3 text-center text-[13px] font-extrabold text-white">
                {product.name}
              </span>
            </div>
          ) : (
            <Image
              src={imageSrc}
              alt={product.name}
              width={400}
              height={300}
              quality={85}
              loading="lazy"
              className="max-h-full w-auto max-w-full object-contain p-3 transition duration-500 ease-out group-hover:scale-[1.03]"
            />
          )}
        </div>
        <div className="p-4">
          <div className="text-[13px] font-extrabold leading-snug text-forest dark:text-slate-100">
            {product.name}
          </div>
          <div className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-text-muted dark:text-slate-400">
            {product.description}
          </div>
        </div>
      </Link>
      <div className="flex flex-col gap-2 border-t border-border/80 bg-gradient-to-b from-surface-2 to-mint-soft/25 px-4 pb-4 pt-3 dark:border-border dark:from-surface-2 dark:to-forest/20 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="text-base font-extrabold text-forest dark:text-slate-100">
          ₱{product.price.toFixed(0)}
        </div>
        <div className="flex min-w-0 flex-1 justify-end gap-2 sm:max-w-[min(100%,20rem)]">
          <AddToCartButton
            product={product}
            className="inline-flex h-9 min-w-0 shrink items-center justify-center rounded-lg border border-border bg-surface-2 px-2.5 text-[11.5px] font-bold text-forest shadow-sm hover:bg-mint-soft sm:px-3 sm:text-[12.5px] dark:border-border dark:bg-surface dark:text-slate-100"
          />
          <ProductOrderDrawer
            product={product}
            triggerClassName="inline-flex h-9 min-w-0 shrink items-center justify-center rounded-lg bg-gradient-to-b from-forest-btn to-[#145a3f] px-2.5 text-[11.5px] font-bold text-white shadow-[0_3px_12px_rgba(26,107,74,0.3)] outline-none transition hover:brightness-105 hover:shadow-[0_4px_16px_rgba(26,107,74,0.38)] focus-visible:ring-2 focus-visible:ring-mint/45 sm:px-3 sm:text-[12.5px]"
            triggerLabel="Buy now"
          />
        </div>
      </div>
    </div>
  );
}
