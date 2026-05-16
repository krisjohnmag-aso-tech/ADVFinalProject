/** App-wide color tokens — high contrast, comfortable for all ages. */
export type AppColors = {
  pageBg: string;
  card: string;
  border: string;
  text: string;
  muted: string;
  forest: string;
  forestOnDark: string;
  forestBtn: string;
  mint: string;
  mintOn: string;
  white: string;
  headerBg: string;
  searchBg: string;
  inputBg: string;
  pillBg: string;
  danger: string;
  dangerSoft: string;
  success: string;
  tabBarBg: string;
  footerBg: string;
  footerText: string;
  footerMuted: string;
  placeholder: string;
};

/** Comfortable light theme (default). */
export const lightColors: AppColors = {
  pageBg: "#f4f7f5",
  card: "#ffffff",
  border: "#c5d6ce",
  text: "#0a1612",
  muted: "#4a5c55",
  forest: "#0f2922",
  forestOnDark: "#0f2922",
  forestBtn: "#1e4036",
  mint: "#5eead4",
  mintOn: "#0a1f1a",
  white: "#ffffff",
  headerBg: "#ffffff",
  searchBg: "#eef3f1",
  inputBg: "#ffffff",
  pillBg: "#ecfdf5",
  danger: "#dc2626",
  dangerSoft: "#fffbfb",
  success: "#15803d",
  tabBarBg: "#ffffff",
  footerBg: "#0f2922",
  footerText: "#ffffff",
  footerMuted: "rgba(255,255,255,0.78)",
  placeholder: "#6b7f78",
};

/**
 * Soft dark grays (not pure black) — easier on the eyes.
 * Main #1E1E1E · cards #2A2A2A · inputs/nav #333333
 */
export const darkColors: AppColors = {
  pageBg: "#1E1E1E",
  card: "#2A2A2A",
  border: "#4A4A4A",
  text: "#F5F5F5",
  muted: "#B8B8B8",
  forest: "#7de8d4",
  forestOnDark: "#0f2922",
  forestBtn: "#1e4036",
  mint: "#5eead4",
  mintOn: "#0a1f1a",
  white: "#ffffff",
  headerBg: "#333333",
  searchBg: "#333333",
  inputBg: "#333333",
  pillBg: "#333333",
  danger: "#f87171",
  dangerSoft: "#3a2a2a",
  success: "#4ade80",
  tabBarBg: "#333333",
  footerBg: "#0f2922",
  footerText: "#f5f5f5",
  footerMuted: "rgba(245,245,245,0.78)",
  placeholder: "#9E9E9E",
};

/** Slightly larger type scale for easier reading. */
export const elderType = {
  caption: 14,
  body: 17,
  label: 16,
  title: 28,
  section: 20,
  button: 17,
  nav: 15,
} as const;

export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "pharmalink_theme_mode_v1";
