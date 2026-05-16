import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { pharmacy } from "@/constants/pharmacyTheme";
import { cardLiftStyle, palette } from "@/constants/theme";
import { useAuth } from "@/context/AuthProvider";
import { isRealtimeDatabaseConfigured } from "@/lib/firebase";
export default function AccountTab() {
  const { user, orders, logout } = useAuth();

  if (!user) {
    return (
      <PharmacyShell>
            <View style={[styles.card, cardLiftStyle]}>
              <Text style={styles.title}>Account</Text>
              <Text style={styles.sub}>Please login to view your account and purchase history.</Text>
              <Link href="/login" asChild>
                <Pressable style={styles.primary}>
                  <Text style={styles.primaryText}>Login</Text>
                </Pressable>
              </Link>
              <Link href="/register" asChild>
                <Pressable style={styles.secondary}>
                  <Text style={styles.secondaryText}>Create account</Text>
                </Pressable>
              </Link>
            </View>
      </PharmacyShell>
    );
  }

  return (
    <PharmacyShell>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={[styles.card, cardLiftStyle]}>
            <Text style={styles.title}>Account</Text>
            <Text style={styles.sub}>Welcome, {user.name}. Manage your orders and continue shopping.</Text>
            <Link href="/(tabs)/products" asChild>
              <Pressable style={styles.primary}>
                <Text style={styles.primaryText}>Browse products</Text>
              </Pressable>
            </Link>
            <Link href="/(tabs)/cart" asChild>
              <Pressable style={styles.outline}>
                <Text style={styles.outlineText}>View cart</Text>
              </Pressable>
            </Link>
            <Link href="/account/settings" asChild>
              <Pressable style={styles.ghost}>
                <Text style={styles.ghostText}>Account settings</Text>
              </Pressable>
            </Link>
            <Pressable
              style={styles.logout}
              onPress={() => {
                void logout();
              }}
            >
              <Text style={styles.logoutText}>Log out</Text>
            </Pressable>
          </View>

          <View style={[styles.card, cardLiftStyle, { marginTop: 16 }]}>
            <Text style={styles.sectionTitle}>Purchase history</Text>
            <Text style={styles.hint}>
              {isRealtimeDatabaseConfigured()
                ? "Orders load from Firebase Realtime Database."
                : "Your previous orders are saved per account on this device."}
            </Text>
            {orders.length === 0 ? (
              <Text style={styles.none}>No purchases yet.</Text>
            ) : (
              orders.map((order) => (
                <View key={order.id} style={styles.order}>
                  <View style={styles.orderHead}>
                    <Text style={styles.orderDate}>{new Date(order.createdAt).toLocaleString()}</Text>
                    <Text style={styles.orderTotal}>₱{order.total.toFixed(0)}</Text>
                  </View>
                  <Text style={styles.orderId}>
                    Order {order.id.slice(0, 12)}… · {order.itemCount} item(s)
                  </Text>
                  {order.lines.map((line, idx) => (
                    <View key={`${order.id}-${idx}`} style={styles.lineRow}>
                      <Text style={styles.line} numberOfLines={2}>
                        {line.productName} ({line.packagingLabel}) ×{line.quantity}
                      </Text>
                      <Text style={styles.linePrice}>₱{line.lineTotal.toFixed(0)}</Text>
                    </View>
                  ))}
                </View>
              ))
            )}
          </View>
      </ScrollView>
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: 16, paddingBottom: 32, flexGrow: 1 },
  card: { backgroundColor: palette.card, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: palette.border },
  title: { fontSize: 24, fontWeight: "800", color: palette.text },
  sub: { marginTop: 8, fontSize: 15, color: palette.muted, lineHeight: 22 },
  primary: { marginTop: 16, backgroundColor: pharmacy.forest, paddingVertical: 14, borderRadius: 14, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "800" },
  secondary: { marginTop: 12, alignItems: "center", paddingVertical: 12 },
  secondaryText: { color: palette.brandLight, fontWeight: "700" },
  outline: { marginTop: 10, borderWidth: 1, borderColor: palette.border, paddingVertical: 12, borderRadius: 14, alignItems: "center" },
  outlineText: { fontWeight: "700", color: palette.text },
  ghost: { marginTop: 10, alignItems: "center", paddingVertical: 10 },
  ghostText: { fontWeight: "700", color: palette.brandLight },
  logout: { marginTop: 14, alignItems: "center", paddingVertical: 10 },
  logoutText: { color: "#dc2626", fontWeight: "700" },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: palette.text },
  hint: { marginTop: 6, fontSize: 13, color: palette.muted, lineHeight: 18 },
  none: { marginTop: 12, color: palette.muted },
  order: { marginTop: 14, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.pageBg },
  orderHead: { flexDirection: "row", justifyContent: "space-between" },
  orderDate: { fontSize: 13, fontWeight: "700", color: palette.text },
  orderTotal: { fontSize: 13, fontWeight: "800", color: palette.brandLight },
  orderId: { marginTop: 4, fontSize: 11, color: palette.muted },
  lineRow: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
  },
  line: { flex: 1, fontSize: 13, color: palette.text, lineHeight: 18 },
  linePrice: { fontSize: 13, fontWeight: "800", color: palette.brandLight },
});
