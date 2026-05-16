import { type FirebaseApp, type FirebaseOptions, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";

function buildFirebaseOptions(): FirebaseOptions {
  const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
  const storageBucket = process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
  const appId = process.env.EXPO_PUBLIC_FIREBASE_APP_ID;
  const databaseURL = process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL?.trim();
  const measurementId = process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim();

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
    ["EXPO_PUBLIC_FIREBASE_API_KEY", firebaseOptions.apiKey],
    ["EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN", firebaseOptions.authDomain],
    ["EXPO_PUBLIC_FIREBASE_PROJECT_ID", firebaseOptions.projectId],
    ["EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET", firebaseOptions.storageBucket],
    ["EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", firebaseOptions.messagingSenderId],
    ["EXPO_PUBLIC_FIREBASE_APP_ID", firebaseOptions.appId],
  ] as const;
  return required.filter(([, v]) => !v || String(v).trim() === "").map(([k]) => k);
}

let app: FirebaseApp | undefined;

export function getFirebaseApp(): FirebaseApp {
  if (app) return app;
  const missing = missingCoreKeys();
  if (missing.length > 0) {
    throw new Error(
      `Firebase is not configured. Add to .env: ${missing.join(", ")} (see .env.example).`,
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

export function getFirebaseFirestore() {
  const a = getFirebaseApp();
  const databaseId = process.env.EXPO_PUBLIC_FIREBASE_FIRESTORE_DATABASE_ID?.trim();
  if (databaseId) {
    return getFirestore(a, databaseId);
  }
  return getFirestore(a);
}

export function getFirebaseRealtimeDB() {
  const url = process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "Realtime Database needs EXPO_PUBLIC_FIREBASE_DATABASE_URL in .env (Firebase Console → Realtime Database).",
    );
  }
  return getDatabase(getFirebaseApp());
}

export function isRealtimeDatabaseConfigured(): boolean {
  return Boolean(process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL?.trim());
}

export function isFirebaseConfigured(): boolean {
  return missingCoreKeys().length === 0;
}
