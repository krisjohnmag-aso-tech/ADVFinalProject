"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  "/images/hero/0.png",
  "/images/hero/2.png",
  "/images/hero/3.png",
];

const stats = [
  { label: "Products", value: "5K+" },
  { label: "Available", value: "24/7" },
  { label: "Rating", value: "4.9★" },
];

export default function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      className="home-section-animate relative mx-[20px] mt-[20px] overflow-hidden rounded-[20px] border border-white/10 bg-forest shadow-[0_24px_70px_-24px_rgba(13,43,30,0.45)] ring-1 ring-forest-btn/20 dark:border-white/[0.08] dark:bg-zinc-950 dark:shadow-[0_24px_70px_-28px_rgba(0,0,0,0.75)] dark:ring-white/[0.06]"
      style={{ animationDelay: "0ms" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute right-6 top-6 z-20 hidden h-24 w-24 rounded-full border border-white/15 sm:block lg:h-32 lg:w-32"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-16 top-12 z-20 hidden h-14 w-14 rounded-full border border-white/10 sm:block"
      />

      <div className="relative min-h-[380px] w-full sm:min-h-[420px] lg:min-h-[440px]">
        {slides.map((src, idx) => (
          <div
            key={src}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${idx === active ? "opacity-100" : "opacity-0"}`}
          >
            <Image
              src={src}
              alt={`Hero slide ${idx + 1}`}
              fill
              sizes="(max-width:768px) 100vw, 1200px"
              className="object-cover"
              priority={idx === 0}
              loading={idx === 0 ? "eager" : "lazy"}
              quality={85}
            />
          </div>
        ))}

        <div
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "linear-gradient(135deg, rgba(13,43,30,0.88) 0%, rgba(26,77,53,0.72) 55%, rgba(42,107,74,0.55) 100%)",
          }}
        />

        <div
          className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_90%_65%_at_50%_100%,rgba(13,43,30,0.55),transparent_58%)]"
          aria-hidden
        />

        <div className="absolute inset-0 z-10 flex flex-col justify-end gap-6 p-5 pb-16 sm:p-7 sm:pb-14 lg:flex-row lg:items-end lg:justify-between lg:pb-10">
          <div
            className="max-w-xl rounded-[14px] border border-white/15 p-6 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.35)] sm:p-7"
            style={{
              background: "rgba(13, 43, 30, 0.78)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
            }}
          >
            <p className="inline-flex items-center gap-2 rounded-md border border-mint/35 bg-mint/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-mint shadow-[0_0_20px_rgba(74,210,149,0.15)]">
              <span className="hero-eyebrow-dot h-1.5 w-1.5 rounded-full bg-mint" />
              Trusted pharmacy care
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_28px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[2.5rem]">
              Your health, our priority
            </h1>
            <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-white/85">
              Fast, reliable care for prescriptions, OTC medicines, and wellness
              essentials—with a storefront built for clarity and speed.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-[9px] bg-mint px-5 py-2.5 text-[13px] font-extrabold text-forest shadow-[0_4px_28px_rgba(74,210,149,0.45)] transition hover:brightness-105 hover:shadow-[0_6px_32px_rgba(74,210,149,0.55)]"
              >
                Shop products
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-[9px] border border-white/40 bg-white/[0.07] px-5 py-2.5 text-[13px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-sm hover:bg-white/15"
              >
                Contact us
              </Link>
            </div>
          </div>

          <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-2 lg:mt-0 lg:flex lg:max-w-[220px] lg:flex-col lg:gap-3">
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex flex-1 flex-col rounded-[14px] border border-white/15 bg-white/[0.08] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_24px_-12px_rgba(0,0,0,0.25)] backdrop-blur-sm sm:flex-1"
              >
                <span className="text-2xl font-extrabold tracking-tight text-mint drop-shadow-[0_0_14px_rgba(74,210,149,0.35)] sm:text-[26px]">
                  {s.value}
                </span>
                <span className="text-[12px] font-semibold leading-tight text-white/80">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-5"
        role="tablist"
        aria-label="Hero slides"
      >
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Show slide ${i + 1}`}
            onClick={() => setActive(i)}
            className={`h-2 rounded-full transition-all duration-300 ease-out ${
              i === active ? "w-8 bg-mint" : "w-2 bg-white/35 hover:bg-white/55"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
