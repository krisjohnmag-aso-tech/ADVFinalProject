  "use client";

import { useEffect, useState } from "react";

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={`lp-skeleton rounded-xl ${className ?? ""}`}
      aria-hidden
    />
  );
}

export function DashboardPreview() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section id="dashboard" className="scroll-mt-24 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
            Dashboard
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-lp-text sm:text-4xl">
            A premium workspace shell—loading states included.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-lp-muted">
            Watch the skeleton hand off to live UI. This pattern keeps perceived
            performance high while data streams in.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-3xl border border-lp-border bg-lp-surface/50 shadow-[var(--lp-shadow)] backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lp-border px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
            </div>
            <div className="flex flex-1 items-center justify-center sm:justify-end">
              <div className="hidden h-9 w-full max-w-md rounded-full border border-lp-border bg-lp-bg/70 px-4 text-xs leading-9 text-lp-muted sm:block">
                Search projects, people, or shortcuts…
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden h-9 w-9 rounded-full border border-lp-border bg-lp-bg/70 sm:inline-block" />
              <span className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-md ring-2 ring-white/30 dark:ring-zinc-900/40" />
            </div>
          </div>

          <div className="grid gap-0 lg:grid-cols-[240px_1fr]">
            <aside className="hidden border-r border-lp-border bg-lp-bg/40 p-4 lg:block">
              <div className="space-y-2">
                {["Overview", "Automations", "Insights", "Team", "Settings"].map(
                  (label, i) => (
                    <div
                      key={label}
                      className={`rounded-xl px-3 py-2 text-sm font-medium ${
                        i === 0
                          ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                          : "text-lp-muted hover:bg-lp-surface/70"
                      }`}
                    >
                      {label}
                    </div>
                  ),
                )}
              </div>
            </aside>

            <div className="p-4 sm:p-6">
              {!ready ? (
                <div className="space-y-4" aria-busy="true" aria-label="Loading preview">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <SkeletonBlock className="h-8 w-48" />
                    <SkeletonBlock className="h-9 w-full sm:w-40" />
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <SkeletonBlock className="h-24" />
                    <SkeletonBlock className="h-24" />
                    <SkeletonBlock className="h-24" />
                  </div>
                  <SkeletonBlock className="h-56 w-full" />
                </div>
              ) : (
                <div className="space-y-4 pharma-fade-up">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-lp-muted">
                        Today
                      </p>
                      <h3 className="text-xl font-semibold tracking-tight text-lp-text">
                        Fulfillment health
                      </h3>
                    </div>
                    <button
                      type="button"
                      className="rounded-full border border-lp-border bg-lp-bg/70 px-4 py-2 text-sm font-semibold text-lp-text shadow-sm outline-none ring-lp-ring transition hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2"
                    >
                      Export report
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {[
                      { label: "Throughput", value: "98.4%", hint: "+2.1% vs last week" },
                      { label: "Latency p95", value: "412ms", hint: "Within SLO" },
                      { label: "Queue depth", value: "128", hint: "Stable" },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-2xl border border-lp-border bg-lp-bg/50 p-4 shadow-inner backdrop-blur-md transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <p className="text-xs font-medium text-lp-muted">{kpi.label}</p>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-lp-text">
                          {kpi.value}
                        </p>
                        <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                          {kpi.hint}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-lp-border bg-gradient-to-br from-lp-bg/80 via-lp-surface/40 to-indigo-500/5 p-4 backdrop-blur-md sm:p-5">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-lp-text">
                          Incidents · last 14 days
                        </p>
                        <p className="text-xs text-lp-muted">
                          Hover states, soft gradients, and crisp type scales.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-zinc-800 shadow-sm dark:bg-zinc-900/70 dark:text-zinc-100">
                          Live
                        </span>
                        <span className="rounded-full border border-lp-border bg-lp-bg/70 px-3 py-1 text-xs font-semibold text-lp-muted">
                          Annotations
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 grid h-40 grid-cols-12 items-end gap-1">
                      {[
                        40, 55, 48, 62, 50, 70, 66, 58, 74, 68, 72, 64,
                      ].map((h, i) => (
                        <div
                          key={i}
                          className="group relative flex flex-col justify-end"
                        >
                          <div
                            className="w-full rounded-md bg-gradient-to-t from-indigo-600/30 to-cyan-400/60 transition group-hover:from-indigo-600/50 group-hover:to-cyan-300/80 dark:from-indigo-400/25 dark:to-cyan-300/40"
                            style={{ height: `${h}%` }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
