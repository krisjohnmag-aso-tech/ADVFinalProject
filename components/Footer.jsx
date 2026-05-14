import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/10 bg-gradient-to-b from-forest via-forest to-[#061912] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full border border-white/10 opacity-40"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 left-1/4 h-40 w-40 rounded-full border border-mint/20 opacity-30"
      />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-7 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-[13px] font-bold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/12 text-[15px] text-white shadow-[0_4px_16px_rgba(0,0,0,0.25)] ring-1 ring-white/20">
              +
            </span>
            <span>301 EAST Drugstore</span>
          </div>
          <p className="mt-3 text-[12px] text-white/35">
            © {new Date().getFullYear()} PharmaLink Inc. · FDA Licensed
          </p>
        </div>
        <div className="flex flex-wrap gap-6 text-[12.5px] font-medium">
          <Link href="/contact" className="text-white/45 transition hover:text-white/75">
            Contact
          </Link>
          <Link href="/products" className="text-white/45 transition hover:text-white/75">
            Products
          </Link>
          <Link href="/cart" className="text-white/45 transition hover:text-white/75">
            Cart
          </Link>
        </div>
      </div>
    </footer>
  );
}
