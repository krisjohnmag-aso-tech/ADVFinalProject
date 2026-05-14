"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthProvider";

const inputClass =
  "h-11 w-full rounded-2xl border border-border bg-white px-4 text-sm text-slate-900 shadow-sm outline-none focus:border-forest-btn/50 focus:ring-2 focus:ring-mint/30 dark:border-border dark:bg-surface dark:text-slate-100";

const labelClass = "grid gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200";

export default function AccountSettingsPage() {
  const router = useRouter();
  const { user, updateProfile, deleteAccount } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [profileMessage, setProfileMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setEmail(user.email);
    setAddress(user.address ?? "");
  }, [user]);

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-6 md:px-6 md:py-10">
        <div className="rounded-3xl border border-border bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.06)] dark:border-border dark:bg-surface-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Settings</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Sign in to manage your profile.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-2xl bg-forest-btn px-5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center rounded-2xl border border-border bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 dark:border-border dark:bg-surface dark:text-slate-100 dark:hover:bg-forest/30"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6 md:px-6 md:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Account settings</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Update your profile and password. Profile data is stored in Firebase (Auth + Firestore).
          </p>
        </div>
        <Link
          href="/account"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 dark:border-border dark:bg-surface dark:text-slate-100 dark:hover:bg-forest/30"
        >
          ← Back to account
        </Link>
      </div>

      <form
        className="rounded-3xl border border-border bg-white p-6 shadow-[0_12px_30px_rgba(15,23,42,0.06)] dark:border-border dark:bg-surface-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setProfileMessage(null);
          setSavingProfile(true);
          try {
            const res = await updateProfile({
              name,
              email,
              address,
              currentPassword: currentPassword.trim() || undefined,
              newPassword: newPassword.trim() || undefined,
              newPasswordConfirm: newPasswordConfirm.trim() || undefined,
            });
            if (!res.ok) {
              setProfileMessage({ type: "err", text: res.error ?? "Could not save." });
              return;
            }
            setProfileMessage({ type: "ok", text: "Profile saved." });
            setCurrentPassword("");
            setNewPassword("");
            setNewPasswordConfirm("");
          } finally {
            setSavingProfile(false);
          }
        }}
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Profile</h2>
        <div className="mt-4 grid gap-4">
          <label className={labelClass}>
            Full name
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
          </label>
          <label className={labelClass}>
            Email
            <input
              className={inputClass}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label className={labelClass}>
            Delivery address
            <textarea
              className={`${inputClass} min-h-[100px] resize-y py-3`}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, city, postal code…"
              rows={4}
              autoComplete="street-address"
            />
          </label>
        </div>

        <h2 className="mt-8 text-lg font-semibold text-slate-900 dark:text-slate-100">Change password</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Leave new password blank to keep your current password.</p>
        <div className="mt-4 grid gap-4">
          <label className={labelClass}>
            Current password
            <input
              className={inputClass}
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          <label className={labelClass}>
            New password
            <input
              className={inputClass}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
            />
          </label>
          <label className={labelClass}>
            Confirm new password
            <input
              className={inputClass}
              type="password"
              value={newPasswordConfirm}
              onChange={(e) => setNewPasswordConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </label>
        </div>

        {profileMessage ? (
          <p
            className={`mt-4 text-sm font-medium ${profileMessage.type === "ok" ? "text-emerald-700 dark:text-mint" : "text-red-600 dark:text-red-400"}`}
            role="status"
          >
            {profileMessage.text}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex h-11 items-center justify-center rounded-2xl bg-forest-btn px-6 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingProfile ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>

      <section className="mt-8 rounded-3xl border border-red-200 bg-red-50/80 p-6 dark:border-red-900/50 dark:bg-red-950/30">
        <h2 className="text-lg font-semibold text-red-900 dark:text-red-200">Delete account</h2>
        <p className="mt-1 text-sm text-red-800/90 dark:text-red-300/90">
          Permanently removes your Firebase account and profile. Local order history in this browser is cleared.
        </p>
        <div className="mt-4 grid gap-4">
          <label className={labelClass}>
            <span className="text-red-900 dark:text-red-200">Confirm with your password</span>
            <input
              className={inputClass}
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          <label className="flex cursor-pointer items-start gap-2 text-sm text-red-900 dark:text-red-200">
            <input
              type="checkbox"
              checked={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.checked)}
              className="mt-1 rounded border-red-300"
            />
            I understand this cannot be undone.
          </label>
        </div>
        {deleteMessage ? (
          <p
            className={`mt-3 text-sm font-medium ${deleteMessage.type === "ok" ? "text-emerald-800 dark:text-mint" : "text-red-700 dark:text-red-400"}`}
            role="status"
          >
            {deleteMessage.text}
          </p>
        ) : null}
        <button
          type="button"
          disabled={deletingAccount}
          className="mt-4 inline-flex h-11 items-center justify-center rounded-2xl border border-red-300 bg-white px-6 text-sm font-bold text-red-800 shadow-sm hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200 dark:hover:bg-red-900/40"
          onClick={async () => {
            setDeleteMessage(null);
            if (!deleteConfirm) {
              setDeleteMessage({ type: "err", text: "Check the confirmation box first." });
              return;
            }
            setDeletingAccount(true);
            try {
              const res = await deleteAccount(deletePassword);
              if (!res.ok) {
                setDeleteMessage({ type: "err", text: res.error ?? "Could not delete account." });
                return;
              }
              router.push("/");
            } finally {
              setDeletingAccount(false);
            }
          }}
        >
          {deletingAccount ? "Deleting…" : "Delete my account"}
        </button>
      </section>
    </main>
  );
}
