import FontAwesome from "@expo/vector-icons/FontAwesome";
import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useMemo } from "react";
import { Platform } from "react-native";
import "react-native-reanimated";

import { CartPeekDrawer } from "@/components/cart/CartPeekDrawer";
import { AuthProvider } from "@/context/AuthProvider";
import { CartProvider } from "@/context/CartProvider";
import { SearchProvider } from "@/context/SearchProvider";
import { ThemeProvider, useTheme } from "@/context/ThemeProvider";

export { ErrorBoundary } from "expo-router";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <RootLayoutNav />
    </ThemeProvider>
  );
}

function RootLayoutNav() {
  const { colors, isDark } = useTheme();

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.pageBg,
        card: colors.card,
        border: colors.border,
        text: colors.text,
        primary: colors.forest,
      },
    };
  }, [isDark, colors]);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    document.body.style.backgroundColor = colors.pageBg;
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }, [colors.pageBg, isDark]);

  return (
    <AuthProvider>
      <SearchProvider>
        <CartProvider>
          <NavThemeProvider value={navTheme}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.pageBg },
              }}
            >
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="login" />
              <Stack.Screen name="register" />
              <Stack.Screen name="checkout" />
              <Stack.Screen name="product/[id]" />
              <Stack.Screen name="category/[slug]" />
              <Stack.Screen name="contact" />
              <Stack.Screen name="account/settings" />
            </Stack>
            <CartPeekDrawer />
          </NavThemeProvider>
        </CartProvider>
      </SearchProvider>
    </AuthProvider>
  );
}
