import Image from "next/image";
import Link from "next/link";

export default function CategoryCard({ category }) {
  const imageSrc =
    typeof category?.image === "string" && category.image.trim()
      ? category.image
      : "/images/categories/wellness.svg";

  return (
    <Link
      href={`/category/${category.slug}`}
      className="group relative block overflow-hidden rounded-2xl border border-border/90 bg-surface-2 shadow-[0_8px_32px_-14px_rgba(13,43,30,0.12)] ring-1 ring-forest/[0.04] transition duration-200 ease-out hover:scale-[1.01] hover:border-border-hover hover:shadow-[0_22px_48px_-18px_rgba(13,43,30,0.18)] hover:ring-mint/15 dark:border-border dark:bg-surface-2 dark:ring-white/[0.06]"
    >
      <div className="relative h-36 w-full overflow-hidden rounded-t-xl bg-mint-soft dark:bg-forest/25">
        <Image
          src={imageSrc}
          alt={category.name}
          fill
          sizes="(max-width:768px) 100vw, 400px"
          quality={80}
          loading="lazy"
          className="object-cover transition duration-500 ease-out group-hover:scale-[1.07]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/50 via-forest/10 to-transparent opacity-80 transition duration-300 group-hover:opacity-95"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay transition duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 80% 20%, rgba(74,210,149,0.25), transparent 55%)",
          }}
        />
      </div>
      <div className="relative p-4">
        <div className="text-[14px] font-bold text-forest dark:text-slate-100">{category.name}</div>
        <div className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-text-muted dark:text-slate-400">
          {category.description}
        </div>
      </div>
    </Link>
  );
}
