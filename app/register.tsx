import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { pharmacy } from "@/constants/pharmacyTheme";
import { cardLiftStyle, palette } from "@/constants/theme";
import { useAuth } from "@/context/AuthProvider";
import { useContentWidth } from "@/lib/layout";

export default function RegisterScreen() {
  const router = useRouter();
  const { register, user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const contentW = useContentWidth();

  if (user) {
    return (
      <PharmacyShell subheaderTitle="Register">
        <ScrollView contentContainerStyle={[styles.centerScroll, Platform.OS === "web" && styles.centerWeb]}>
          <View style={[styles.card, cardLiftStyle, contentW != null && { maxWidth: 440, width: "100%" }]}>
            <Text style={styles.title}>You’re registered</Text>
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

  return (
    <PharmacyShell subheaderTitle="Register">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.centerScroll, Platform.OS === "web" && styles.centerWeb]}
      >
        <View style={[styles.card, cardLiftStyle, contentW != null && { maxWidth: 440, width: "100%" }]}>
          <Text style={styles.title}>Register</Text>
          <Text style={styles.sub}>Create an account with email and password (Firebase).</Text>
          <Field label="Name" value={name} onChangeText={setName} placeholder="Your name" />
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
          <Text style={styles.label}>Delivery address (optional)</Text>
          <TextInput
            style={[styles.input, { minHeight: 80 }]}
            value={address}
            onChangeText={setAddress}
            placeholder="Street, city…"
            placeholderTextColor="#94a3b8"
            multiline
          />
          {error ? <Text style={styles.err}>{error}</Text> : null}
          <Pressable
            style={[styles.primary, submitting && styles.disabled]}
            disabled={submitting}
            onPress={async () => {
              setError(null);
              setSubmitting(true);
              try {
                const res = await register({ name, email, password, address });
                if (!res.ok) {
                  setError(res.error ?? "Registration failed.");
                  return;
                }
                router.replace("/(tabs)/account");
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <Text style={styles.primaryText}>{submitting ? "Creating…" : "Create account"}</Text>
          </Pressable>
          <Link href="/login" asChild>
            <Pressable style={styles.link}>
              <Text style={styles.linkText}>
                Already have an account? <Text style={styles.linkBold}>Login</Text>
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </PharmacyShell>
  );
}

function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#94a3b8" {...props} />
    </>
  );
}

const styles = StyleSheet.create({
  centerScroll: { flexGrow: 1, padding: 20, paddingBottom: 40 },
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
  label: { marginTop: 14, fontSize: 13, fontWeight: "700", color: palette.text },
  input: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: palette.text,
  },
  err: { marginTop: 12, color: "#dc2626", fontSize: 14 },
  primary: { marginTop: 20, backgroundColor: pharmacy.forest, paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  disabled: { opacity: 0.6 },
  link: { marginTop: 16, alignItems: "center" },
  linkText: { fontSize: 14, color: palette.muted, textAlign: "center" },
  linkBold: { fontWeight: "800", color: pharmacy.forest, textDecorationLine: "underline" },
});
