"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "../app/auth/AuthProvider";
import { CartPeekBuyNowContent } from "../app/cart/CartPeekBuyNowContent";
import { useCart } from "../app/cart/CartProvider";
import { getProductById } from "../app/lib/products";
import { useSearch } from "../app/search/SearchProvider";
import { useTheme } from "./ThemeProvider";
import { SunMoonIcon } from "./ThemeIcons";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/category/otc", label: "OTC" },
  { href: "/category/prescription", label: "Prescription" },
  { href: "/category/wellness", label: "Wellness" },
  { href: "/category/first-aid", label: "First Aid" },
  { href: "/category/baby-care", label: "Baby Care" },
  { href: "/category/personal-care", label: "Personal Care" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const {
    count,
    lines,
    subtotal,
    peekOpen,
    peekPanel,
    buyNowProductId,
    closeCartPeek,
    openCartPeek,
    peekShowCart,
  } = useCart();
  const { query, setQuery } = useSearch();
  const { resolved, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const buyNowProduct = buyNowProductId ? getProductById(buyNowProductId) : null;

  useEffect(() => {
    if (!peekOpen || peekPanel !== "buy-now" || !buyNowProductId) return;
    if (!getProductById(buyNowProductId)) peekShowCart();
  }, [peekOpen, peekPanel, buyNowProductId, peekShowCart]);

  useEffect(() => {
    if (!peekOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCartPeek();
    };
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.removeEventListener("keydown", onKey);
    };
  }, [peekOpen, closeCartPeek]);

  return (
    <header className="sticky top-0 z-50 bg-surface-2/90 shadow-[0_6px_32px_-14px_rgba(13,43,30,0.14)] backdrop-blur-md dark:bg-surface-2/95 dark:shadow-[0_8px_36px_-12px_rgba(0,0,0,0.55)]">
      <div className="flex h-14 items-center border-b border-border/90 px-4 md:px-7">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 text-[13px] font-bold tracking-tight text-forest dark:text-forest"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-forest-btn to-forest-mid text-[15px] font-bold leading-none text-white shadow-[0_3px_12px_rgba(26,107,74,0.35)] ring-2 ring-white/25">
              +
            </span>
            <span className="hidden min-[400px]:inline">301 EAST Drugstore</span>
          </Link>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search medicines, products..."
            className="ml-1 h-9 min-w-0 flex-1 max-w-lg rounded-lg border border-input-border bg-input-bg px-3 text-[13px] text-forest shadow-[inset_0_1px_2px_rgba(255,255,255,0.65),0_1px_3px_rgba(13,43,30,0.04)] outline-none placeholder:text-text-faint focus:border-forest-btn focus:ring-2 focus:ring-mint/35 dark:bg-surface dark:text-slate-100 dark:shadow-inner"
          />
          <button
            type="button"
            onClick={toggle}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ghost-border bg-surface-2/80 text-forest shadow-sm outline-none hover:border-border-hover hover:bg-mint-soft focus-visible:ring-2 focus-visible:ring-forest-btn/25 dark:border-border dark:bg-surface dark:text-slate-200"
            aria-label={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            <SunMoonIcon mode={resolved} />
          </button>
          {user ? (
            <>
              <Link
                href="/account"
                className="rounded-lg border border-ghost-border px-3 py-2 text-[12.5px] font-medium text-forest hover:bg-mint-soft dark:border-border dark:text-slate-100"
              >
                {user.name}
              </Link>
              <Link
                href="/account/settings"
                className={`rounded-lg border px-3 py-2 text-[12.5px] font-medium hover:bg-mint-soft dark:border-border dark:text-slate-100 ${
                  pathname === "/account/settings"
                    ? "border-forest-btn bg-mint-soft font-bold text-forest-btn dark:bg-forest/40 dark:text-mint"
                    : "border-ghost-border text-forest dark:border-border"
                }`}
              >
                Settings
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="rounded-lg border border-ghost-border px-3 py-2 text-[12.5px] font-medium text-forest hover:bg-mint-soft dark:border-border dark:text-slate-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-ghost-border px-3 py-2 text-[12.5px] font-medium text-[#5a7a6a] hover:bg-mint-soft dark:border-border dark:text-slate-300"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-gradient-to-b from-forest-btn to-[#145a3f] px-3 py-2 text-[12.5px] font-bold text-white shadow-[0_2px_10px_rgba(26,107,74,0.35)] hover:brightness-105 active:translate-y-px"
              >
                Register
              </Link>
            </>
          )}
          <Link
            href="/cart"
            onClick={(e) => {
              if (count === 0) return;
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              openCartPeek();
            }}
            className="rounded-lg border border-input-border bg-input-bg px-3 py-2 text-[12.5px] font-medium text-forest hover:border-border-hover dark:border-border dark:bg-surface dark:text-slate-100"
            aria-expanded={peekOpen}
            aria-controls="cart-peek-panel"
            aria-label={
              count === 0
                ? "View cart"
                : `Cart preview (${count} items). Open full cart in a new tab with modifier + click.`
            }
          >
            Cart ({count})
          </Link>
        </div>
      </div>
      <nav
        className="h-10 border-b border-border bg-gradient-to-b from-mint-soft/40 to-surface-2 dark:from-forest/30 dark:to-surface-2"
        aria-label="Store categories"
      >
        <div className="mx-auto flex h-full w-full max-w-7xl items-center gap-1 overflow-x-auto px-4 md:px-7">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex h-full shrink-0 items-center border-b-2 px-3 text-[12.5px] ${
                  active
                    ? "border-forest-btn font-bold text-forest-btn dark:text-mint"
                    : "border-transparent font-medium text-[#5a7a6a] hover:text-forest dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {mounted && peekOpen
        ? createPortal(
            <div className="fixed inset-0 z-[200] isolate">
              <button
                type="button"
                className="absolute inset-0 bg-slate-900/45 backdrop-blur-[1px]"
                aria-label="Close cart preview"
                onClick={() => closeCartPeek()}
              />
              <aside
                id="cart-peek-panel"
                role="dialog"
                aria-modal="true"
                aria-label={peekPanel === "buy-now" ? "Buy now" : "Cart preview"}
                className="absolute right-0 top-0 z-10 flex h-screen max-h-[100dvh] w-full max-w-md flex-col border-l border-border bg-page-bg shadow-2xl dark:border-border dark:bg-surface"
              >
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-5 py-4 dark:border-border">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-[13px] font-extrabold text-forest dark:text-slate-100">
                      {peekPanel === "buy-now" ? "Buy now" : "Your cart"}
                    </span>
                    {peekPanel === "buy-now" && count > 0 ? (
                      <button
                        type="button"
                        onClick={() => peekShowCart()}
                        className="w-fit text-left text-[11px] font-bold uppercase tracking-wide text-forest-btn underline-offset-2 hover:underline dark:text-mint"
                      >
                        View your cart ({count})
                      </button>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => closeCartPeek()}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-surface-2 text-forest shadow-sm hover:bg-mint-soft dark:border-border dark:bg-surface dark:text-slate-100"
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
                {peekPanel === "buy-now" && buyNowProduct ? (
                  <CartPeekBuyNowContent product={buyNowProduct} onClose={closeCartPeek} />
                ) : (
                  <>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                      {lines.length === 0 ? (
                        <p className="text-[13px] text-text-muted dark:text-slate-400">Your cart is empty.</p>
                      ) : (
                        <ul className="space-y-3">
                          {lines.map((line) => {
                            const p = getProductById(line.productId);
                            const title = p?.name ?? line.productId;
                            return (
                              <li
                                key={line.id}
                                className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-[13px] dark:border-border dark:bg-surface-2"
                              >
                                <div className="font-bold text-forest dark:text-slate-100">{title}</div>
                                <div className="mt-0.5 text-text-muted dark:text-slate-400">
                                  {line.packagingLabel} × {line.quantity}
                                </div>
                                <div className="mt-1 font-semibold text-forest-btn dark:text-mint">
                                  ₱{(line.unitPrice * line.quantity).toFixed(0)}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                    <div className="shrink-0 border-t border-border bg-surface-2/95 p-5 backdrop-blur dark:border-border dark:bg-surface-2/95">
                      <div className="mb-3 flex items-center justify-between text-[13px]">
                        <span className="text-text-muted dark:text-slate-400">Subtotal</span>
                        <span className="font-extrabold text-forest dark:text-slate-100">₱{subtotal.toFixed(0)}</span>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Link
                          href="/cart"
                          className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-surface-2 text-[13px] font-bold text-forest shadow-sm hover:bg-mint-soft dark:border-border dark:bg-surface dark:text-slate-100"
                          onClick={() => closeCartPeek()}
                        >
                          View full cart
                        </Link>
                        <Link
                          href="/checkout"
                          className="inline-flex h-11 items-center justify-center rounded-lg bg-forest-btn text-[13px] font-bold text-white shadow-sm hover:opacity-95"
                          onClick={() => closeCartPeek()}
                        >
                          Checkout
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </aside>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}
