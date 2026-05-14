import Link from "next/link";
import HeroCarousel from "../components/HeroCarousel";
import ProductCard from "../components/ProductCard";
import CategoryCard from "../components/CategoryCard";
import { TrustBar } from "../components/TrustBar";
import { categories } from "../data/categories";
import { products } from "./lib/products";
import { HomeSearchAndShortcuts } from "./home/HomeSearchAndShortcuts";

const ghostBtn =
  "inline-flex shrink-0 items-center justify-center rounded-[10px] border border-ghost-border bg-surface-2 px-4 py-2 text-[12.5px] font-bold text-forest-btn shadow-[0_1px_2px_rgba(13,43,30,0.05),0_4px_16px_-8px_rgba(13,43,30,0.08)] transition hover:-translate-y-0.5 hover:border-border-hover hover:bg-mint-soft hover:shadow-md dark:border-border dark:bg-surface dark:text-slate-100";

export default function Home() {
  return (
    <div className="min-h-full flex-1">
      <main className="relative mx-auto w-full max-w-7xl pb-8">
        <HeroCarousel />

        <div className="mx-7 my-5">
          <TrustBar />
        </div>

        <div className="space-y-5 px-7">
          <div className="home-section-animate" style={{ animationDelay: "120ms" }}>
            <HomeSearchAndShortcuts />
          </div>

          <section id="featured" className="home-section-animate scroll-mt-28 py-5" style={{ animationDelay: "180ms" }}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-forest-btn dark:text-mint">
                  Featured
                </p>
                <span className="mt-2 inline-block h-1 w-12 rounded-full bg-gradient-to-r from-mint to-forest-btn shadow-[0_0_12px_rgba(74,210,149,0.35)] dark:shadow-[0_0_16px_rgba(157,198,255,0.35)]" />
                <h2 className="mt-2 text-xl font-extrabold tracking-tight text-forest dark:text-slate-100">
                  <span className="bg-gradient-to-r from-forest via-forest-mid to-forest-btn bg-clip-text text-transparent dark:from-slate-50 dark:via-slate-100 dark:to-mint">
                    Featured products
                  </span>
                </h2>
                <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-text-muted dark:text-text-muted">
                  Sample catalog with real cart functionality—add items and checkout
                  anytime.
                </p>
              </div>
              <Link href="/products" className={ghostBtn}>
                View all products
              </Link>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.slice(0, 6).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          <section id="categories" className="home-section-animate scroll-mt-28 py-5 pb-8" style={{ animationDelay: "240ms" }}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-forest-btn dark:text-mint">
                  Browse
                </p>
                <span className="mt-2 inline-block h-1 w-12 rounded-full bg-gradient-to-r from-mint to-forest-btn shadow-[0_0_12px_rgba(74,210,149,0.35)] dark:shadow-[0_0_16px_rgba(157,198,255,0.35)]" />
                <h2 className="mt-2 text-xl font-extrabold tracking-tight text-forest dark:text-slate-100">
                  <span className="bg-gradient-to-r from-forest via-forest-mid to-forest-btn bg-clip-text text-transparent dark:from-slate-50 dark:via-slate-100 dark:to-mint">
                    Shop by category
                  </span>
                </h2>
                <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-text-muted dark:text-text-muted">
                  Everything you need—organized for fast, confident shopping.
                </p>
              </div>
              <Link href="/products" className={ghostBtn}>
                Browse all
              </Link>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => (
                <CategoryCard key={c.slug} category={c} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
