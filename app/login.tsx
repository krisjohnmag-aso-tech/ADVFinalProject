import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { pharmacy } from "@/constants/pharmacyTheme";
import { cardLiftStyle, palette } from "@/constants/theme";
import { useAuth } from "@/context/AuthProvider";
import { useContentWidth } from "@/lib/layout";

export default function LoginScreen() {
  const router = useRouter();
  const { login, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const contentW = useContentWidth();

  if (user) {
    return (
      <PharmacyShell subheaderTitle="Login">
        <ScrollView contentContainerStyle={[styles.centerScroll, Platform.OS === "web" && styles.centerWeb]}>
          <View style={[styles.card, cardLiftStyle, contentW != null && { maxWidth: 440, width: "100%" }]}>
            <Text style={styles.title}>You’re logged in</Text>
            <Link href="/(tabs)/account" asChild>
              <Pressable style={styles.primary}>
                <Text style={styles.primaryText}>Go to account</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </PharmacyShell>
    );
  }

  const form = (
    <View style={[styles.card, cardLiftStyle, contentW != null && { maxWidth: 440, width: "100%" }]}>
      <Text style={styles.title}>Login</Text>
      <Text style={styles.sub}>Sign in to continue checkout and manage your cart.</Text>
      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="you@example.com"
        placeholderTextColor="#94a3b8"
      />
      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="••••••••"
        placeholderTextColor="#94a3b8"
      />
      {error ? <Text style={styles.err}>{error}</Text> : null}
      <Pressable
        style={[styles.primary, submitting && styles.disabled]}
        disabled={submitting}
        onPress={async () => {
          setError(null);
          setSubmitting(true);
          try {
            const res = await login({ email, password });
            if (!res.ok) {
              setError(res.error ?? "Login failed.");
              return;
            }
            router.replace("/(tabs)/account");
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <Text style={styles.primaryText}>{submitting ? "Signing in…" : "Login"}</Text>
      </Pressable>
      <View style={styles.footerRow}>
        <Text style={styles.footerMuted}>No account? </Text>
        <Link href="/register" asChild>
          <Pressable>
            <Text style={styles.footerLink}>Create one</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );

  return (
    <PharmacyShell subheaderTitle="Login">
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.centerScroll, Platform.OS === "web" && styles.centerWeb]}
        >
          {form}
        </ScrollView>
      </KeyboardAvoidingView>
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centerScroll: { flexGrow: 1, padding: 20, paddingBottom: 40, justifyContent: "center" },
  centerWeb: { alignItems: "center" },
  card: {
    width: "100%",
    alignSelf: "center",
    backgroundColor: palette.card,
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: palette.border,
  },
  title: { fontSize: 24, fontWeight: "800", color: palette.text },
  sub: { marginTop: 8, fontSize: 14, color: palette.muted, lineHeight: 20 },
  label: { marginTop: 16, fontSize: 13, fontWeight: "700", color: palette.text },
  input: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: palette.text,
  },
  err: { marginTop: 12, color: "#dc2626", fontSize: 14 },
  primary: { marginTop: 20, backgroundColor: pharmacy.forest, paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  disabled: { opacity: 0.6 },
  footerRow: { marginTop: 18, flexDirection: "row", justifyContent: "center", alignItems: "center", flexWrap: "wrap" },
  footerMuted: { fontSize: 14, color: palette.muted },
  footerLink: { fontSize: 14, fontWeight: "800", color: pharmacy.forest, textDecorationLine: "underline" },
});
