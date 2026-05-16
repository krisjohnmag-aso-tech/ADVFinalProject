import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateEmail,
  updatePassword,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { onValue, ref, remove, set, update } from "firebase/database";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  getFirebaseAuth,
  getFirebaseFirestore,
  getFirebaseRealtimeDB,
  isFirebaseConfigured,
  isRealtimeDatabaseConfigured,
} from "@/lib/firebase";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  address: string;
  createdAt: number;
};

export type OrderLineSnapshot = {
  productId: string;
  productName: string;
  quantity: number;
  packagingLabel: string;
  unitPrice: number;
  lineTotal: number;
};

export type UserOrder = {
  id: string;
  createdAt: number;
  itemCount: number;
  total: number;
  lines: OrderLineSnapshot[];
};

type AuthContextValue = {
  user: Omit<StoredUser, "password"> | null;
  authReady: boolean;
  orders: UserOrder[];
  register: (input: { name: string; email: string; password: string; address?: string }) => Promise<{
    ok: boolean;
    error?: string;
  }>;
  login: (input: { email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (input: {
    name: string;
    email: string;
    address: string;
    currentPassword?: string;
    newPassword?: string;
    newPasswordConfirm?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  deleteAccount: (password: string) => Promise<{ ok: boolean; error?: string }>;
  createOrder: (input: {
    lines: OrderLineSnapshot[];
    total: number;
  }) => Promise<{ ok: boolean; error?: string; orderId?: string }>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const ORDERS_KEY = "pharmalink_orders_v1";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function safeParseOrders(raw: string | null): Record<string, UserOrder[]> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const entries = Object.entries(parsed as Record<string, unknown>).map(([userId, value]) => {
      if (!Array.isArray(value)) return [userId, []] as const;
      const valid = value
        .map((x) => x as Partial<UserOrder>)
        .filter(
          (o) =>
            typeof o.id === "string" &&
            typeof o.createdAt === "number" &&
            typeof o.itemCount === "number" &&
            typeof o.total === "number" &&
            Array.isArray(o.lines),
        ) as UserOrder[];
      return [userId, valid] as const;
    });
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

function parseOrdersFromRtdbSnapshot(val: unknown): UserOrder[] {
  if (!val || typeof val !== "object") return [];
  const entries = Object.values(val as Record<string, unknown>);
  const valid = entries
    .map((x) => x as Partial<UserOrder>)
    .filter(
      (o) =>
        typeof o.id === "string" &&
        typeof o.createdAt === "number" &&
        typeof o.itemCount === "number" &&
        typeof o.total === "number" &&
        Array.isArray(o.lines),
    ) as UserOrder[];
  return valid.sort((a, b) => b.createdAt - a.createdAt);
}

function firebaseAuthErrorMessage(code: string | undefined): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "That email is already registered.";
    case "auth/invalid-email":
      return "Invalid email address.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 6 characters.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";
    case "auth/requires-recent-login":
      return "Please sign out and sign in again, then try this action.";
    default:
      return "Something went wrong. Try again.";
  }
}

type UserProfileDoc = {
  uid?: string;
  name?: string;
  address?: string;
  email?: string;
};

async function loadUserProfile(uid: string): Promise<UserProfileDoc> {
  if (!isFirebaseConfigured()) return {};
  try {
    const snap = await getDoc(doc(getFirebaseFirestore(), "users", uid));
    if (!snap.exists()) return {};
    return (snap.data() as UserProfileDoc) ?? {};
  } catch {
    return {};
  }
}

function buildPublicUser(fb: FirebaseUser, profile: UserProfileDoc): Omit<StoredUser, "password"> {
  const name =
    (typeof profile.name === "string" && profile.name.trim()) ||
    fb.displayName?.trim() ||
    fb.email?.split("@")[0] ||
    "User";
  const email = normalizeEmail(fb.email ?? profile.email ?? "");
  const address = typeof profile.address === "string" ? profile.address : "";
  const createdAt = fb.metadata.creationTime
    ? new Date(fb.metadata.creationTime).getTime()
    : Date.now();
  return { id: fb.uid, name, email, address, createdAt };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profileDoc, setProfileDoc] = useState<UserProfileDoc>({});
  const [ordersByUser, setOrdersByUser] = useState<Record<string, UserOrder[]>>({});
  const [hasHydratedOrders, setHasHydratedOrders] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const rtdbMigrationDone = useRef(false);

  const useRtdbOrders = isRealtimeDatabaseConfigured();

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setAuthReady(true);
      return;
    }
    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (u) {
        const p = await loadUserProfile(u.uid);
        setProfileDoc(p);
        const docUid = typeof p.uid === "string" ? p.uid.trim() : "";
        if (!docUid || docUid !== u.uid) {
          try {
            await setDoc(doc(getFirebaseFirestore(), "users", u.uid), { uid: u.uid }, { merge: true });
            setProfileDoc((prev) => ({ ...prev, uid: u.uid }));
          } catch {
            /* offline or rules */
          }
        }
      } else {
        setProfileDoc({});
        if (isRealtimeDatabaseConfigured()) setOrdersByUser({});
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (useRtdbOrders) {
      setOrdersByUser({});
      setHasHydratedOrders(true);
      return;
    }
    let cancelled = false;
    (async () => {
      const raw = await AsyncStorage.getItem(ORDERS_KEY);
      if (!cancelled) {
        setOrdersByUser(safeParseOrders(raw));
        setHasHydratedOrders(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [useRtdbOrders]);

  useEffect(() => {
    if (!hasHydratedOrders || useRtdbOrders) return;
    void AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(ordersByUser));
  }, [hasHydratedOrders, useRtdbOrders, ordersByUser]);

  useEffect(() => {
    if (!useRtdbOrders || !isFirebaseConfigured() || !firebaseUser) return;
    const uid = firebaseUser.uid;
    rtdbMigrationDone.current = false;
    const db = getFirebaseRealtimeDB();
    const ordersRef = ref(db, `orders/${uid}`);
    const unsub = onValue(ordersRef, (snap) => {
      void (async () => {
        const val = snap.val();
        const empty = val == null || (typeof val === "object" && Object.keys(val as object).length === 0);
        if (empty && !rtdbMigrationDone.current) {
          const allLsRaw = await AsyncStorage.getItem(ORDERS_KEY);
          const allLs = safeParseOrders(allLsRaw);
          const fromLs = allLs[uid] ?? [];
          if (fromLs.length > 0) {
            try {
              const patch: Record<string, unknown> = {};
              for (const o of fromLs) {
                patch[`orders/${uid}/${o.id}`] = o;
              }
              await update(ref(db), patch);
              const next = { ...allLs };
              delete next[uid];
              await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(next));
            } catch {
              /* rules or offline */
            }
            rtdbMigrationDone.current = true;
            return;
          }
          rtdbMigrationDone.current = true;
        }
        const list = parseOrdersFromRtdbSnapshot(val);
        setOrdersByUser((prev) => ({ ...prev, [uid]: list }));
      })();
    });
    return () => unsub();
  }, [firebaseUser, useRtdbOrders]);

  const user = useMemo(() => {
    if (!firebaseUser) return null;
    return buildPublicUser(firebaseUser, profileDoc);
  }, [firebaseUser, profileDoc]);

  const orders = useMemo(() => {
    if (!user) return [];
    return ordersByUser[user.id] ?? [];
  }, [ordersByUser, user]);

  const register = useCallback(async ({ name, email, password, address }: { name: string; email: string; password: string; address?: string }) => {
    if (!isFirebaseConfigured()) {
      return {
        ok: false as const,
        error: "Firebase is not configured. Add keys to .env and restart Expo.",
      };
    }
    const trimmedName = name.trim();
    const normalized = normalizeEmail(email);
    const pw = password;
    const addr = (address ?? "").trim();

    if (!trimmedName) return { ok: false as const, error: "Name is required." };
    if (!normalized || !normalized.includes("@")) return { ok: false as const, error: "Enter a valid email address." };
    if (pw.length < 6) return { ok: false as const, error: "Password must be at least 6 characters." };

    try {
      const auth = getFirebaseAuth();
      const cred = await createUserWithEmailAndPassword(auth, normalized, pw);
      await updateProfile(cred.user, { displayName: trimmedName });
      await setDoc(
        doc(getFirebaseFirestore(), "users", cred.user.uid),
        {
          uid: cred.user.uid,
          name: trimmedName,
          email: normalized,
          address: addr,
          createdAt: serverTimestamp(),
        },
        { merge: true },
      );
      return { ok: true as const };
    } catch (e: unknown) {
      const code = typeof e === "object" && e !== null && "code" in e ? String((e as { code: string }).code) : undefined;
      return { ok: false as const, error: firebaseAuthErrorMessage(code) };
    }
  }, []);

  const login = useCallback(async ({ email, password }: { email: string; password: string }) => {
    if (!isFirebaseConfigured()) {
      return {
        ok: false as const,
        error: "Firebase is not configured. Add keys to .env and restart Expo.",
      };
    }
    const normalized = normalizeEmail(email);
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), normalized, password);
      return { ok: true as const };
    } catch (e: unknown) {
      const code = typeof e === "object" && e !== null && "code" in e ? String((e as { code: string }).code) : undefined;
      return { ok: false as const, error: firebaseAuthErrorMessage(code) };
    }
  }, []);

  const logout = useCallback(async () => {
    if (!isFirebaseConfigured()) return;
    await signOut(getFirebaseAuth());
  }, []);

  const updateProfileFn = useCallback(
    async ({
      name,
      email,
      address,
      currentPassword,
      newPassword,
      newPasswordConfirm,
    }: {
      name: string;
      email: string;
      address: string;
      currentPassword?: string;
      newPassword?: string;
      newPasswordConfirm?: string;
    }) => {
      const fb = getFirebaseAuth().currentUser;
      if (!fb || !user) return { ok: false as const, error: "Please sign in to update your profile." };

      const trimmedName = name.trim();
      const normalized = normalizeEmail(email);
      const addr = address.trim();

      if (!trimmedName) return { ok: false as const, error: "Name is required." };
      if (!normalized || !normalized.includes("@")) return { ok: false as const, error: "Enter a valid email address." };

      const np = newPassword?.trim() ?? "";
      const emailChanging = normalized !== normalizeEmail(fb.email ?? "");

      try {
        const needsReauth = np.length > 0 || emailChanging;
        if (needsReauth) {
          if (!currentPassword?.trim()) {
            return { ok: false as const, error: "Enter your current password to change email or password." };
          }
          const cred = EmailAuthProvider.credential(fb.email!, currentPassword);
          await reauthenticateWithCredential(fb, cred);
        }

        if (np.length > 0) {
          if (np.length < 6) return { ok: false as const, error: "New password must be at least 6 characters." };
          if (np !== (newPasswordConfirm ?? "").trim()) {
            return { ok: false as const, error: "New password and confirmation do not match." };
          }
          await updatePassword(fb, np);
        }

        if (emailChanging) {
          await updateEmail(fb, normalized);
        }

        await updateProfile(fb, { displayName: trimmedName });
        await setDoc(
          doc(getFirebaseFirestore(), "users", fb.uid),
          {
            uid: fb.uid,
            name: trimmedName,
            email: normalized,
            address: addr,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
        setProfileDoc((prev) => ({ ...prev, uid: fb.uid, name: trimmedName, email: normalized, address: addr }));
        return { ok: true as const };
      } catch (e: unknown) {
        const code = typeof e === "object" && e !== null && "code" in e ? String((e as { code: string }).code) : undefined;
        if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
          return { ok: false as const, error: "Current password is incorrect." };
        }
        return { ok: false as const, error: firebaseAuthErrorMessage(code) };
      }
    },
    [user],
  );

  const deleteAccount = useCallback(async (password: string) => {
    const fb = getFirebaseAuth().currentUser;
    if (!fb || !user) return { ok: false as const, error: "Not signed in." };
    try {
      const cred = EmailAuthProvider.credential(fb.email!, password);
      await reauthenticateWithCredential(fb, cred);
      if (isRealtimeDatabaseConfigured()) {
        try {
          await remove(ref(getFirebaseRealtimeDB(), `orders/${fb.uid}`));
        } catch {
          /* offline or rules */
        }
      }
      await deleteDoc(doc(getFirebaseFirestore(), "users", fb.uid));
      await deleteUser(fb);
      setOrdersByUser((prev) => {
        const next = { ...prev };
        delete next[user.id];
        return next;
      });
      return { ok: true as const };
    } catch (e: unknown) {
      const code = typeof e === "object" && e !== null && "code" in e ? String((e as { code: string }).code) : undefined;
      if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        return { ok: false as const, error: "Incorrect password." };
      }
      return { ok: false as const, error: firebaseAuthErrorMessage(code) };
    }
  }, [user]);

  const createOrder = useCallback(
    async ({ lines, total }: { lines: OrderLineSnapshot[]; total: number }) => {
      if (!user) return { ok: false as const, error: "Please create or login to an account before ordering." };
      if (!Array.isArray(lines) || lines.length === 0) return { ok: false as const, error: "Your order is empty." };
      const cleanLines = lines
        .map((line) => ({
          productId: line.productId,
          productName: line.productName,
          quantity: Math.max(1, Math.floor(line.quantity)),
          packagingLabel: line.packagingLabel || "1 piece",
          unitPrice: Math.max(0, line.unitPrice),
          lineTotal: Math.max(0, line.lineTotal),
        }))
        .filter((line) => !!line.productId && !!line.productName);
      if (cleanLines.length === 0) return { ok: false as const, error: "Order items are invalid." };
      const nextOrder: UserOrder = {
        id: `o_${Math.random().toString(16).slice(2)}_${Date.now()}`,
        createdAt: Date.now(),
        itemCount: cleanLines.reduce((sum, line) => sum + line.quantity, 0),
        total: Math.max(0, total),
        lines: cleanLines,
      };
      if (useRtdbOrders && isFirebaseConfigured()) {
        try {
          await set(ref(getFirebaseRealtimeDB(), `orders/${user.id}/${nextOrder.id}`), nextOrder);
          return { ok: true as const, orderId: nextOrder.id };
        } catch {
          return {
            ok: false as const,
            error: "Could not save order to Realtime Database. Check Rules and that you are signed in.",
          };
        }
      }
      setOrdersByUser((prev) => ({
        ...prev,
        [user.id]: [nextOrder, ...(prev[user.id] ?? [])],
      }));
      return { ok: true as const, orderId: nextOrder.id };
    },
    [user, useRtdbOrders],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      orders,
      register,
      login,
      updateProfile: updateProfileFn,
      deleteAccount,
      createOrder,
      logout,
    }),
    [user, authReady, orders, register, login, updateProfileFn, deleteAccount, createOrder, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
