"use client";

import { type FirebaseApp, type FirebaseOptions, getApps, initializeApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";

/**
 * Configure Firebase via `.env.local` (see `.env.local.example`).
 * Do not commit real keys — use env vars only.
 */

function buildFirebaseOptions(): FirebaseOptions {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  const databaseURL = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.trim();
  const measurementId = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim();

  const opts: FirebaseOptions = {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };
  if (databaseURL) opts.databaseURL = databaseURL;
  if (measurementId) opts.measurementId = measurementId;
  return opts;
}

const firebaseOptions = buildFirebaseOptions();

function missingCoreKeys(): string[] {
  const required = [
    ["NEXT_PUBLIC_FIREBASE_API_KEY", firebaseOptions.apiKey],
    ["NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", firebaseOptions.authDomain],
    ["NEXT_PUBLIC_FIREBASE_PROJECT_ID", firebaseOptions.projectId],
    ["NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", firebaseOptions.storageBucket],
    ["NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", firebaseOptions.messagingSenderId],
    ["NEXT_PUBLIC_FIREBASE_APP_ID", firebaseOptions.appId],
  ] as const;
  return required.filter(([, v]) => !v || String(v).trim() === "").map(([k]) => k);
}

let app: FirebaseApp | undefined;

export function getFirebaseApp(): FirebaseApp {
  if (app) return app;
  const missing = missingCoreKeys();
  if (missing.length > 0) {
    throw new Error(
      `Firebase is not configured. Add to .env.local: ${missing.join(", ")} (see .env.local.example)`,
    );
  }
  if (!getApps().length) {
    app = initializeApp(firebaseOptions);
  } else {
    app = getApps()[0]!;
  }
  return app;
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseApp());
}

/**
 * Cloud Firestore (not Realtime Database). The SDK uses database id `(default)` unless you set
 * `NEXT_PUBLIC_FIREBASE_FIRESTORE_DATABASE_ID` to a named database from the console.
 */
export function getFirebaseFirestore() {
  const app = getFirebaseApp();
  const databaseId = process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_DATABASE_ID?.trim();
  if (databaseId) {
    return getFirestore(app, databaseId);
  }
  return getFirestore(app);
}

export function getFirebaseRealtimeDB() {
  const url = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "Realtime Database needs NEXT_PUBLIC_FIREBASE_DATABASE_URL in .env.local (Firebase Console → Realtime Database).",
    );
  }
  return getDatabase(getFirebaseApp());
}

/** True when `NEXT_PUBLIC_FIREBASE_DATABASE_URL` is set (orders sync to Realtime Database). */
export function isRealtimeDatabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.trim());
}

/** Google Analytics — only works in the browser; call from `useEffect`. */
export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === "undefined") return null;
  if (!(await isSupported())) return null;
  const mid = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim();
  if (!mid) return null;
  return getAnalytics(getFirebaseApp());
}

export function isFirebaseConfigured(): boolean {
  return missingCoreKeys().length === 0;
}
