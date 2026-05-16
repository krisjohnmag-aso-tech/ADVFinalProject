import { Link, useRouter } from "expo-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ui } from "@/constants/ui";
import { useAuth } from "@/context/AuthProvider";
import { useTheme } from "@/context/ThemeProvider";
import type { AppColors } from "@/constants/appTheme";
import { elderType } from "@/constants/appTheme";
import { sx, sxText } from "@/lib/sx";

const webPointer: { cursor: "pointer" } | undefined = Platform.OS === "web" ? { cursor: "pointer" } : undefined;

function Field({
  label,
  children,
  first,
  styles,
}: {
  label: string;
  children: ReactNode;
  first?: boolean;
  styles: ReturnType<typeof makeSettingsStyles>;
}) {
  return (
    <View style={sx(styles.field, first ? styles.fieldFirst : undefined)}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export default function AccountSettingsScreen() {
  const router = useRouter();
  const { user, updateProfile, deleteAccount } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => makeSettingsStyles(colors), [colors]);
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
      <PharmacyShell subheaderTitle="Settings">
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll}>
          <View style={styles.guestCard}>
            <Text style={styles.guestTitle}>Sign in required</Text>
            <Text style={styles.lead}>Sign in to manage your profile.</Text>
            <ThemeToggle variant="settings" />
            <Link href="/login" asChild>
              <Pressable style={sx(styles.primaryBtn, webPointer)}>
                <Text style={styles.primaryBtnText}>Login</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </PharmacyShell>
    );
  }

  return (
    <PharmacyShell subheaderTitle="Account settings">
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={Platform.OS === "web"}
      >
        <Text style={styles.lead}>
          Update your profile and password. Changes are saved to Firebase for your account.
        </Text>

        <Text style={styles.displayHeading}>Display</Text>
        <ThemeToggle variant="settings" />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Profile</Text>

          <Field label="Full name" first styles={styles}>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" />
          </Field>
          <Field label="Email" styles={styles}>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@example.com"
            />
          </Field>
          <Field label="Delivery address" styles={styles}>
            <TextInput
              style={sxText(styles.input, styles.inputMultiline)}
              value={address}
              onChangeText={setAddress}
              multiline
              placeholder="Street, city, postal code"
            />
          </Field>

          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>Change password</Text>
          <Text style={styles.hint}>Leave new password blank to keep your current password.</Text>

          <Field label="Current password" first styles={styles}>
            <TextInput
              style={styles.input}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry
              placeholder="••••••••"
            />
          </Field>
          <Field label="New password" styles={styles}>
            <TextInput
              style={styles.input}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              placeholder="••••••••"
            />
          </Field>
          <Field label="Confirm new password" styles={styles}>
            <TextInput
              style={styles.input}
              value={newPasswordConfirm}
              onChangeText={setNewPasswordConfirm}
              secureTextEntry
              placeholder="••••••••"
            />
          </Field>

          {profileMessage ? (
            <Text style={profileMessage.type === "ok" ? styles.ok : styles.err}>{profileMessage.text}</Text>
          ) : null}

          <Pressable
            style={sx(styles.primaryBtn, savingProfile ? styles.disabled : undefined, webPointer)}
            disabled={savingProfile}
            onPress={async () => {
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
            <Text style={styles.primaryBtnText}>{savingProfile ? "Saving…" : "Save changes"}</Text>
          </Pressable>
        </View>

        <View style={sx(styles.card, styles.cardDanger)}>
          <Text style={styles.sectionTitle}>Delete account</Text>
          <Text style={styles.hint}>This removes your Firestore profile and Firebase Auth user.</Text>

          <Field label="Password" first styles={styles}>
            <TextInput
              style={styles.input}
              value={deletePassword}
              onChangeText={setDeletePassword}
              secureTextEntry
              placeholder="••••••••"
            />
          </Field>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>I understand this cannot be undone</Text>
            <Switch value={deleteConfirm} onValueChange={setDeleteConfirm} />
          </View>

          {deleteMessage ? (
            <Text style={deleteMessage.type === "ok" ? styles.ok : styles.err}>{deleteMessage.text}</Text>
          ) : null}

          <Pressable
            style={sx(styles.dangerBtn, !deleteConfirm || deletingAccount ? styles.disabled : undefined, webPointer)}
            disabled={!deleteConfirm || deletingAccount}
            onPress={async () => {
              setDeleteMessage(null);
              setDeletingAccount(true);
              try {
                const res = await deleteAccount(deletePassword);
                if (!res.ok) {
                  setDeleteMessage({ type: "err", text: res.error ?? "Could not delete." });
                  return;
                }
                setDeleteMessage({ type: "ok", text: "Account deleted." });
                router.replace("/(tabs)/account");
              } finally {
                setDeletingAccount(false);
              }
            }}
          >
            <Text style={styles.dangerBtnText}>{deletingAccount ? "Deleting…" : "Delete account"}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </PharmacyShell>
  );
}

function makeSettingsStyles(c: AppColors) {
  return StyleSheet.create({
    scrollView: { flex: 1, width: "100%", maxWidth: "100%" },
    scroll: {
      flexGrow: 1,
      width: "100%",
      maxWidth: "100%",
      paddingTop: ui.pagePadTop,
      paddingBottom: ui.pagePadBottom,
    },
    lead: {
      fontSize: elderType.body,
      color: c.muted,
      lineHeight: 24,
      width: "100%",
      marginBottom: ui.sectionGap,
    },
    displayHeading: {
      fontSize: elderType.section,
      fontWeight: "800",
      color: c.text,
      marginBottom: 10,
    },
    card: {
      width: "100%",
      maxWidth: "100%",
      backgroundColor: c.card,
      borderRadius: ui.cardRadius,
      padding: 22,
      borderWidth: 1,
      borderColor: c.border,
      marginTop: ui.sectionGap,
    },
    cardDanger: {
      borderColor: "rgba(220, 38, 38, 0.35)",
      backgroundColor: c.dangerSoft,
    },
    guestCard: {
      width: "100%",
      maxWidth: 440,
      alignSelf: "center",
      backgroundColor: c.card,
      borderRadius: ui.cardRadius,
      padding: 22,
      borderWidth: 1,
      borderColor: c.border,
    },
    guestTitle: { fontSize: elderType.title, fontWeight: "800", color: c.text },
    sectionTitle: {
      fontSize: elderType.section,
      fontWeight: "800",
      color: c.text,
      marginBottom: 4,
    },
    hint: {
      marginTop: 4,
      marginBottom: 8,
      fontSize: elderType.body,
      color: c.muted,
      lineHeight: 22,
    },
    field: { marginTop: 18, width: "100%" },
    fieldFirst: { marginTop: 12 },
    label: {
      fontSize: elderType.label,
      fontWeight: "700",
      color: c.text,
      marginBottom: 8,
    },
    input: {
      width: "100%",
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: Platform.OS === "web" ? 12 : 10,
      fontSize: elderType.body,
      color: c.text,
      backgroundColor: c.inputBg,
    },
    inputMultiline: {
      minHeight: 96,
      textAlignVertical: "top",
      paddingTop: 12,
    },
    divider: {
      height: 1,
      backgroundColor: c.border,
      marginVertical: 24,
      width: "100%",
    },
    ok: { marginTop: 16, color: c.success, fontSize: elderType.body, fontWeight: "600" },
    err: { marginTop: 16, color: c.danger, fontSize: elderType.body, fontWeight: "600" },
    primaryBtn: {
      marginTop: 24,
      backgroundColor: c.forestOnDark,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: "center",
      width: "100%",
      minHeight: 48,
      justifyContent: "center",
    },
    primaryBtnText: { color: c.white, fontWeight: "800", fontSize: elderType.button },
    dangerBtn: {
      marginTop: 20,
      backgroundColor: c.danger,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: "center",
      width: "100%",
      minHeight: 48,
      justifyContent: "center",
    },
    dangerBtnText: { color: c.white, fontWeight: "800", fontSize: elderType.button },
    disabled: { opacity: 0.5 },
    switchRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 20,
      width: "100%",
    },
    switchLabel: { flex: 1, fontSize: elderType.body, color: c.text, lineHeight: 24, marginRight: 12 },
  });
}
