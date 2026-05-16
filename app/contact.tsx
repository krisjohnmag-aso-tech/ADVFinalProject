import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { ui } from "@/constants/ui";
import { pharmacy } from "@/constants/pharmacyTheme";

export default function ContactScreen() {
  return (
    <PharmacyShell subheaderTitle="Contact us">
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.p}>
          We’re here for prescription questions, product availability, and delivery support.
        </Text>
        <View style={styles.card}>
          <Text style={styles.label}>Phone</Text>
          <Text style={styles.value}>(02) 0000-0000</Text>
          <Text style={[styles.label, styles.labelGap]}>Email</Text>
          <Text style={styles.value}>care@301eastdrugstore.example</Text>
          <Text style={[styles.label, styles.labelGap]}>Hours</Text>
          <Text style={styles.value}>Mon–Sun · 7:00 AM – 10:00 PM</Text>
        </View>
        <Link href="/" asChild>
          <Pressable style={styles.back}>
            <Text style={styles.backText}>← Back to home</Text>
          </Pressable>
        </Link>
        <SiteFooter />
      </ScrollView>
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: ui.pagePadTop, paddingBottom: ui.pagePadBottom, flexGrow: 1 },
  p: { fontSize: 16, color: ui.colors.muted, lineHeight: 24 },
  card: {
    marginTop: 20,
    backgroundColor: ui.colors.card,
    borderRadius: ui.cardRadius,
    padding: 20,
    borderWidth: 1,
    borderColor: ui.colors.border,
  },
  label: { fontSize: 11, fontWeight: "800", color: ui.colors.muted, letterSpacing: 0.8, textTransform: "uppercase" },
  labelGap: { marginTop: 16 },
  value: { marginTop: 4, fontSize: 16, fontWeight: "600", color: ui.colors.text },
  back: { marginTop: 24, alignSelf: "flex-start", paddingVertical: 10 },
  backText: { fontSize: 15, fontWeight: "700", color: pharmacy.forest },
});
