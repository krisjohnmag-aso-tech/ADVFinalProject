import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PharmacyShell } from "@/components/landing/PharmacyShell";
import { palette } from "@/constants/theme";

export default function NotFoundScreen() {
  return (
    <PharmacyShell subheaderTitle="Page not found">
      <View style={styles.container}>
        <Text style={styles.title}>This screen doesn’t exist.</Text>
        <Link href="/" asChild>
          <Pressable style={styles.link}>
            <Text style={styles.linkText}>Go to home</Text>
          </Pressable>
        </Link>
      </View>
    </PharmacyShell>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: palette.text,
    textAlign: "center",
  },
  link: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  linkText: {
    fontSize: 16,
    fontWeight: "700",
    color: palette.brandLight,
  },
});
