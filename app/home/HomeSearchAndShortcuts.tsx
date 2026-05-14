"use client";

import Link from "next/link";
import { useMemo } from "react";
import { products } from "../lib/products";
import { useSearch } from "../search/SearchProvider";

export function HomeSearchAndShortcuts() {
  const { query, setQuery } = useSearch();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [query]);

  return (
    <section className="pharma-surface-deep overflow-hidden rounded-2xl border border-border/90 bg-surface-2 ring-1 ring-forest/[0.05] dark:border-border dark:ring-white/[0.06]">
      <div className="grid lg:grid-cols-[1fr_260px]">
        <div className="relative border-b border-border p-5 sm:p-6 lg:border-b-0 lg:border-r dark:border-border">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-mint-soft/80 via-transparent to-transparent opacity-90 dark:from-forest/20"
          />
          <div className="relative">
            <div className="text-[15px] font-extrabold tracking-tight text-forest dark:text-slate-100">
            Search medicines
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-text-muted dark:text-slate-400">
            Type to filter the catalog in real time.
          </p>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for medications, health products…"
            className="mt-4 h-11 w-full rounded-[10px] border-[1.5px] border-input-border bg-input-bg px-3 text-[13px] text-forest shadow-[inset_0_1px_2px_rgba(255,255,255,0.7),0_1px_3px_rgba(13,43,30,0.05)] outline-none placeholder:text-text-faint focus:border-forest-btn focus:ring-2 focus:ring-mint/30 dark:bg-surface dark:text-slate-100 dark:shadow-inner"
          />

          {matches.length > 0 ? (
            <div className="mt-4 space-y-2">
              {matches.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  className="flex items-center justify-between rounded-[10px] border border-border bg-page-bg px-3 py-2.5 text-[13px] shadow-sm transition duration-150 ease-out hover:border-border-hover hover:bg-mint-soft hover:shadow-md dark:border-border dark:bg-surface dark:hover:bg-forest/30"
                >
                  <span className="font-bold text-forest dark:text-slate-100">{p.name}</span>
                  <span className="font-extrabold text-forest dark:text-slate-200">
                    ₱{p.price.toFixed(0)}
                  </span>
                </Link>
              ))}
            </div>
          ) : query.trim() ? (
            <div className="mt-4 rounded-[10px] border border-border bg-mint-soft px-3 py-2.5 text-[13px] text-forest dark:border-border dark:bg-surface dark:text-slate-300">
              No matching products.
            </div>
          ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-2 bg-gradient-to-b from-mint-soft/50 to-surface-2 p-5 sm:p-6 dark:from-forest/25 dark:to-surface-2 lg:border-l lg:border-border dark:lg:border-border">
          <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted dark:text-slate-400">
            Category shortcuts
          </div>
          <Link
            href="/category/otc"
            className="rounded-[10px] border border-border bg-input-bg px-3 py-2.5 text-[13px] font-bold text-forest shadow-sm transition duration-150 ease-out hover:border-border-hover hover:bg-mint-soft hover:shadow-md dark:border-border dark:bg-surface dark:text-slate-100 dark:hover:bg-forest/40"
          >
            OTC
            <div className="mt-0.5 text-[11.5px] font-normal text-text-muted dark:text-slate-400">
              Cough, cold, pain
            </div>
          </Link>
          <Link
            href="/category/wellness"
            className="rounded-[10px] border border-border bg-input-bg px-3 py-2.5 text-[13px] font-bold text-forest shadow-sm transition duration-150 ease-out hover:border-border-hover hover:bg-mint-soft hover:shadow-md dark:border-border dark:bg-surface dark:text-slate-100 dark:hover:bg-forest/40"
          >
            Wellness
            <div className="mt-0.5 text-[11.5px] font-normal text-text-muted dark:text-slate-400">
              Vitamins &amp; supplements
            </div>
          </Link>
          <Link
            href="/category/prescription"
            className="rounded-[10px] border border-border bg-input-bg px-3 py-2.5 text-[13px] font-bold text-forest shadow-sm transition duration-150 ease-out hover:border-border-hover hover:bg-mint-soft hover:shadow-md dark:border-border dark:bg-surface dark:text-slate-100 dark:hover:bg-forest/40"
          >
            Prescription
            <div className="mt-0.5 text-[11.5px] font-normal text-text-muted dark:text-slate-400">
              Rx medicines
            </div>
          </Link>
          <Link
            href="/category/first-aid"
            className="rounded-[10px] border border-border bg-input-bg px-3 py-2.5 text-[13px] font-bold text-forest shadow-sm transition duration-150 ease-out hover:border-border-hover hover:bg-mint-soft hover:shadow-md dark:border-border dark:bg-surface dark:text-slate-100 dark:hover:bg-forest/40"
          >
            First Aid
            <div className="mt-0.5 text-[11.5px] font-normal text-text-muted dark:text-slate-400">
              Bandages &amp; wound care
            </div>
          </Link>
          <Link
            href="/category/baby-care"
            className="rounded-[10px] border border-border bg-input-bg px-3 py-2.5 text-[13px] font-bold text-forest shadow-sm transition duration-150 ease-out hover:border-border-hover hover:bg-mint-soft hover:shadow-md dark:border-border dark:bg-surface dark:text-slate-100 dark:hover:bg-forest/40"
          >
            Baby Care
            <div className="mt-0.5 text-[11.5px] font-normal text-text-muted dark:text-slate-400">
              Diapers &amp; gentle care
            </div>
          </Link>
          <Link
            href="/category/personal-care"
            className="rounded-[10px] border border-border bg-input-bg px-3 py-2.5 text-[13px] font-bold text-forest shadow-sm transition duration-150 ease-out hover:border-border-hover hover:bg-mint-soft hover:shadow-md dark:border-border dark:bg-surface dark:text-slate-100 dark:hover:bg-forest/40"
          >
            Personal Care
            <div className="mt-0.5 text-[11.5px] font-normal text-text-muted dark:text-slate-400">
              Skin &amp; hygiene essentials
            </div>
          </Link>
          <Link
            href="/products"
            className="mt-1 inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-gradient-to-b from-forest-btn to-[#145a3f] text-[13px] font-bold text-white shadow-[0_4px_18px_rgba(26,107,74,0.35)] transition hover:brightness-105 hover:shadow-[0_6px_22px_rgba(26,107,74,0.42)]"
          >
            View all products
          </Link>
        </div>
      </div>
    </section>
  );
}
