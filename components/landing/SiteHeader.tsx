import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Link, useRouter, type Href } from "expo-router";
import { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { ui } from "@/constants/ui";
import { useAuth } from "@/context/AuthProvider";
import { useCart } from "@/context/CartProvider";
import { useSearch } from "@/context/SearchProvider";
import { useTheme } from "@/context/ThemeProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useContentWidth } from "@/lib/layout";
import { sx } from "@/lib/sx";

const webPointer: { cursor: "pointer" } | undefined = Platform.OS === "web" ? { cursor: "pointer" } : undefined;

type Props = {
  onSearchSubmit?: (q: string) => void;
};

function HeaderNavButton({
  href,
  label,
  children,
  variant = "ghost",
  colors,
  styles,
}: {
  href: Href;
  label: string;
  children: React.ReactNode;
  variant?: "ghost" | "outline" | "pill";
  colors: AppColors;
  styles: ReturnType<typeof makeHeaderStyles>;
}) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        style={({ pressed }) =>
          sx(
            variant === "outline" ? styles.iconOutline : variant === "pill" ? styles.userPill : styles.iconGhost,
            pressed ? styles.pressed : undefined,
            webPointer,
          )
        }
      >
        <View pointerEvents="none" style={variant === "pill" ? styles.pillInner : styles.iconInner}>
          {children}
        </View>
      </Pressable>
    </Link>
  );
}

export function SiteHeader({ onSearchSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const compact = width < 720;
  const contentW = useContentWidth();
  const { colors } = useTheme();
  const styles = useMemo(() => makeHeaderStyles(colors), [colors]);
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { query, setQuery } = useSearch();
  const [localSearch, setLocalSearch] = useState(query);

  const go = (href: Href) => {
    router.push(href);
  };

  const submitSearch = () => {
    const q = localSearch.trim();
    setQuery(q);
    onSearchSubmit?.(q);
    router.push("/(tabs)/products");
  };

  return (
    <View style={sx(styles.wrap, { paddingTop: Math.max(insets.top, 10) })}>
      <View style={sx(styles.inner, contentW != null ? { maxWidth: contentW, alignSelf: "center" } : undefined)}>
        <View style={styles.row1}>
          <Pressable
            onPress={() => go("/")}
            accessibilityRole="link"
            accessibilityLabel="Home"
            style={({ pressed }) => sx(styles.logoRow, pressed ? styles.pressed : undefined, webPointer)}
          >
            <View style={styles.logoMark}>
              <FontAwesome name="plus" size={17} color={colors.white} />
            </View>
            {!compact ? <Text style={styles.logoText}>301 EAST Drugstore</Text> : null}
          </Pressable>

          <View style={styles.row1Actions}>
            <ThemeToggle variant="header" />

            <Pressable
              onPress={() => go("/(tabs)/cart")}
              accessibilityRole="button"
              accessibilityLabel="Cart"
              style={({ pressed }) => sx(styles.cartBtn, pressed ? styles.pressed : undefined, webPointer)}
            >
              <FontAwesome name="shopping-cart" size={16} color={colors.forest} />
              <Text style={styles.cartBtnText}>Cart ({count})</Text>
            </Pressable>

            {user ? (
              <>
                <View style={styles.accountGroup}>
                  <HeaderNavButton
                    href="/account/settings"
                    label="Account settings"
                    variant="outline"
                    colors={colors}
                    styles={styles}
                  >
                    <FontAwesome name="cog" size={18} color={colors.forest} />
                  </HeaderNavButton>
                  <HeaderNavButton
                    href="/(tabs)/account"
                    label="My account"
                    variant="pill"
                    colors={colors}
                    styles={styles}
                  >
                    <FontAwesome name="user" size={14} color={colors.forest} />
                    <Text style={styles.userName} numberOfLines={1}>
                      {user.name.split(" ")[0]}
                    </Text>
                  </HeaderNavButton>
                </View>
                {!compact ? (
                  <Pressable
                    onPress={() => {
                      void logout();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Log out"
                    style={({ pressed }) => sx(styles.logoutBtn, pressed ? styles.pressed : undefined, webPointer)}
                  >
                    <Text style={styles.logoutText}>Logout</Text>
                  </Pressable>
                ) : null}
              </>
            ) : (
              <>
                <Pressable
                  onPress={() => go("/login")}
                  style={({ pressed }) => sx(styles.loginBtn, pressed ? styles.pressed : undefined, webPointer)}
                >
                  <Text style={styles.loginText}>Login</Text>
                </Pressable>
                <Pressable
                  onPress={() => go("/register")}
                  style={({ pressed }) => sx(styles.registerBtn, pressed ? styles.pressed : undefined, webPointer)}
                >
                  <Text style={styles.registerText}>Register</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>

        <View style={styles.searchWrap}>
          <FontAwesome name="search" size={16} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search medicines, products…"
            placeholderTextColor={colors.placeholder}
            value={localSearch}
            onChangeText={setLocalSearch}
            onSubmitEditing={submitSearch}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Pressable
            onPress={submitSearch}
            accessibilityRole="button"
            accessibilityLabel="Search"
            style={({ pressed }) => sx(styles.searchGo, pressed ? styles.pressed : undefined, webPointer)}
          >
            <Text style={styles.searchGoText}>Search</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function makeHeaderStyles(c: AppColors) {
  return StyleSheet.create({
    wrap: {
      backgroundColor: c.headerBg,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
      paddingBottom: 14,
      zIndex: 20,
    },
    inner: {
      width: "100%",
      paddingHorizontal: ui.pagePadX,
      gap: 12,
    },
    row1: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    row1Actions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      flexShrink: 1,
      flexWrap: "wrap",
      justifyContent: "flex-end",
      position: "relative",
      zIndex: 30,
      ...(Platform.OS === "web" ? { pointerEvents: "auto" as const } : {}),
    },
    accountGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      flexShrink: 0,
    },
    logoRow: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
    logoMark: {
      width: 42,
      height: 42,
      borderRadius: 11,
      backgroundColor: c.forestOnDark,
      alignItems: "center",
      justifyContent: "center",
    },
    logoText: {
      fontSize: elderType.section,
      fontWeight: "800",
      color: c.forest,
      letterSpacing: -0.3,
    },
    cartBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.card,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: ui.btnRadius,
      minHeight: 48,
    },
    cartBtnText: { color: c.forest, fontSize: elderType.nav, fontWeight: "700" },
    iconGhost: {
      padding: 9,
      borderRadius: ui.btnRadius,
      minWidth: 48,
      minHeight: 48,
      justifyContent: "center",
      alignItems: "center",
    },
    iconOutline: {
      padding: 9,
      borderRadius: ui.btnRadius,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.card,
      minWidth: 48,
      minHeight: 48,
      justifyContent: "center",
      alignItems: "center",
    },
    iconInner: { alignItems: "center", justifyContent: "center" },
    pillInner: { flexDirection: "row", alignItems: "center", gap: 6 },
    userPill: {
      backgroundColor: c.pillBg,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 999,
      maxWidth: 140,
      minHeight: 48,
      borderWidth: 1,
      borderColor: c.border,
      justifyContent: "center",
    },
    userName: { fontSize: elderType.nav, fontWeight: "800", color: c.forest },
    logoutBtn: {
      borderWidth: 1,
      borderColor: c.border,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: ui.btnRadius,
      backgroundColor: c.card,
      minHeight: 48,
      justifyContent: "center",
    },
    logoutText: { fontSize: elderType.nav, fontWeight: "700", color: c.forest },
    loginBtn: { paddingVertical: 10, paddingHorizontal: 8, minHeight: 48, justifyContent: "center" },
    loginText: {
      fontSize: elderType.body,
      fontWeight: "700",
      color: c.forest,
      textDecorationLine: "underline",
    },
    registerBtn: {
      backgroundColor: c.forestOnDark,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: ui.btnRadius,
      minHeight: 48,
      justifyContent: "center",
    },
    registerText: { color: c.white, fontSize: elderType.nav, fontWeight: "800" },
    searchWrap: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: c.searchBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: c.border,
      paddingLeft: 12,
      paddingRight: 6,
      paddingVertical: Platform.OS === "web" ? 4 : 2,
    },
    searchIcon: { marginRight: 8 },
    searchInput: {
      flex: 1,
      height: 46,
      fontSize: elderType.body,
      color: c.text,
      minWidth: 0,
    },
    searchGo: {
      backgroundColor: c.forestOnDark,
      paddingHorizontal: 16,
      paddingVertical: 11,
      borderRadius: 10,
      minHeight: 44,
      justifyContent: "center",
    },
    searchGoText: { color: c.white, fontWeight: "800", fontSize: elderType.nav },
    pressed: { opacity: 0.88 },
  });
}
