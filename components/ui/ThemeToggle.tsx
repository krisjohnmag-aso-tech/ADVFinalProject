import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Platform, Pressable, StyleSheet, Switch, Text, View, useWindowDimensions } from "react-native";
import { elderType } from "@/constants/appTheme";
import { useTheme } from "@/context/ThemeProvider";
import { sx } from "@/lib/sx";

const webPointer: { cursor: "pointer" } | undefined = Platform.OS === "web" ? { cursor: "pointer" } : undefined;

type Props = {
  /** Compact pill in the site header. */
  variant?: "header" | "settings";
};

export function ThemeToggle({ variant = "header" }: Props) {
  const { isDark, toggleMode, setMode, colors } = useTheme();
  const { width } = useWindowDimensions();
  const showLabel = width >= 640;

  if (variant === "settings") {
    return (
      <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.settingsCopy}>
          <Text style={[styles.settingsTitle, { color: colors.text }]}>Dark mode</Text>
          <Text style={[styles.settingsHint, { color: colors.muted }]}>
            Easier on the eyes in low light. Text stays large and high-contrast for comfortable reading.
          </Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={(on) => setMode(on ? "dark" : "light")}
          trackColor={{ false: colors.border, true: colors.mint }}
          thumbColor={colors.white}
          accessibilityLabel="Dark mode"
          accessibilityHint="Turn on for a darker screen that is easier on the eyes at night"
        />
      </View>
    );
  }

  const label = isDark ? "Light mode" : "Dark mode";

  return (
    <Pressable
      onPress={toggleMode}
      accessibilityRole="button"
      accessibilityLabel={isDark ? "Switch to light mode" : "Switch to dark mode"}
      accessibilityHint="Changes screen brightness for easier reading"
      style={({ pressed }) =>
        sx(
          styles.headerBtn,
          {
            backgroundColor: colors.searchBg,
            borderColor: colors.border,
          },
          pressed ? styles.pressed : undefined,
          webPointer,
        )
      }
    >
      <FontAwesome name={isDark ? "sun-o" : "moon-o"} size={18} color={colors.forest} />
      {showLabel ? (
        <Text style={[styles.headerLabel, { color: colors.forest }]} numberOfLines={1}>
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 48,
    minWidth: 48,
    justifyContent: "center",
  },
  headerLabel: {
    fontSize: elderType.nav,
    fontWeight: "800",
    maxWidth: 100,
  },
  pressed: { opacity: 0.88 },
  settingsCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  settingsCopy: { flex: 1, minWidth: 0 },
  settingsTitle: {
    fontSize: elderType.section,
    fontWeight: "800",
  },
  settingsHint: {
    marginTop: 8,
    fontSize: elderType.body,
    lineHeight: 24,
  },
});
