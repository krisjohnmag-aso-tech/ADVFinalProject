/**
 * Product data uses paths like `/images/products/Foo.png` (legacy Next `public/` URLs).
 * - Web: served from project `public/` (same origin as the dev server).
 * - Native: set `EXPO_PUBLIC_WEB_ASSET_ORIGIN` to a host that serves `/images/...`.
 * - Otherwise: deterministic Picsum placeholder per path.
 */

import { Platform } from "react-native";

function hashToSeed(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) + h) ^ input.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}

/** Join path to a configured origin; returns null if origin missing. */
export function webPathToAbsoluteUri(path: string): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = process.env.EXPO_PUBLIC_WEB_ASSET_ORIGIN?.replace(/\/$/, "");
  if (!base) return null;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Always returns a loadable `https:` URI for product thumbnails.
 * Prefer your own asset host when set; otherwise deterministic Picsum photos per path.
 */
export function resolveProductImageUri(imagePath: string): string {
  if (!imagePath) {
    return "https://picsum.photos/seed/pharmalink-default/512/512";
  }
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }
  const fromEnv = webPathToAbsoluteUri(imagePath);
  if (fromEnv) return fromEnv;
  if (Platform.OS === "web" && imagePath.startsWith("/")) {
    if (typeof window !== "undefined" && window.location?.origin) {
      return `${window.location.origin}${imagePath}`;
    }
    return imagePath;
  }
  const seed = hashToSeed(imagePath);
  return `https://picsum.photos/seed/${seed}/512/512`;
}
