const items = [
  {
    title: "Same-day delivery",
    subtitle: "Metro areas when in stock",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M13 3L4 14h7v7l9-11h-7V3z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "FDA registered",
    subtitle: "Sourced with compliance in mind",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M12 3l7 4v6c0 5-3 9-7 10-4-1-7-5-7-10V7l7-4z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M9 12l2 2 4-4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    title: "Licensed pharmacists",
    subtitle: "Guidance you can trust",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M12 11a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    title: "Secure checkout",
    subtitle: "Encrypted payments",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
        <rect
          x="5"
          y="11"
          width="14"
          height="10"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M8 11V8a4 4 0 018 0v3"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export function TrustBar() {
  return (
    <div
      className="home-section-animate rounded-[15px] bg-gradient-to-br from-mint/50 via-white to-forest-btn/25 p-px shadow-[0_14px_48px_-18px_rgba(13,43,30,0.18)] dark:from-mint/15 dark:via-surface-2 dark:to-forest-mid/40 dark:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.5)]"
      style={{ animationDelay: "60ms" }}
    >
      <section className="pharma-surface-deep rounded-[14px] border border-white/60 bg-surface-2 px-5 py-5 dark:border-white/5 dark:bg-surface-2">
        <div className="mx-auto grid max-w-7xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <div
              key={item.title}
              className={`flex gap-3 ${i > 0 ? "lg:border-l lg:border-border/70 lg:pl-8 dark:lg:border-border" : ""}`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-mint-soft to-white text-forest-btn shadow-[0_2px_8px_rgba(26,107,74,0.12)] ring-1 ring-forest-btn/10 dark:from-forest-mid/50 dark:to-forest/30 dark:text-mint dark:ring-white/10">
                {item.icon}
              </span>
              <div>
                <p className="text-[13px] font-bold leading-tight text-forest dark:text-slate-100">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-text-muted dark:text-slate-400">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
