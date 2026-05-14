"use client";

import Link from "next/link";
import { useAuth } from "../auth/AuthProvider";
import { isRealtimeDatabaseConfigured } from "../lib/firebase";

export default function AccountPage() {
  const { user, orders } = useAuth();

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-6 md:px-6 md:py-10">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Account</h1>
          <p className="mt-2 text-sm text-slate-600">Please login to view your account and purchase history.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-2xl bg-brand px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#5b21b6]"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center rounded-2xl border border-border bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 md:px-6 md:py-10">
      <div className="rounded-3xl border border-border bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Account</h1>
        <p className="mt-2 text-sm text-slate-600">Welcome, {user.name}. Manage your orders and continue shopping.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/account/settings"
            className="inline-flex h-11 items-center justify-center rounded-2xl bg-brand px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#5b21b6]"
          >
            Account settings
          </Link>
          <Link
            href="/products"
            className="inline-flex h-11 items-center justify-center rounded-2xl border border-border bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
          >
            Browse products
          </Link>
          <Link
            href="/cart"
            className="inline-flex h-11 items-center justify-center rounded-2xl border border-border bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
          >
            View cart
          </Link>
        </div>
      </div>

      <section className="mt-6 rounded-3xl border border-border bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
        <h2 className="text-lg font-semibold text-slate-900">Purchase history</h2>
        <p className="mt-1 text-sm text-slate-600">
          {isRealtimeDatabaseConfigured()
            ? "Your orders load from Firebase Realtime Database for this account."
            : "Your previous orders are saved per account on this device."}
        </p>
        {orders.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-border bg-surface p-4 text-sm text-slate-700">
            No purchases yet. Your completed checkout orders will appear here.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-900">{new Date(order.createdAt).toLocaleString()}</div>
                  <div className="text-sm font-semibold text-brand">₱{order.total.toFixed(0)}</div>
                </div>
                <div className="mt-1 text-xs text-slate-600">Order {order.id} • {order.itemCount} item(s)</div>
                <div className="mt-3 space-y-1">
                  {order.lines.map((line, idx) => (
                    <div key={`${order.id}-${idx}`} className="flex items-start justify-between gap-3 text-sm">
                      <div className="text-slate-700">
                        {line.productName} ({line.packagingLabel}) x{line.quantity}
                      </div>
                      <div className="font-semibold text-slate-900">₱{line.lineTotal.toFixed(0)}</div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

