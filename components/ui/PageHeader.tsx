import { useMemo } from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { elderType } from "@/constants/appTheme";
import type { AppColors } from "@/constants/appTheme";
import { useTheme } from "@/context/ThemeProvider";

type Props = {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  style?: ViewStyle;
};

export function PageHeader({ title, subtitle, right, style }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={[styles.row, style]}>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

function makeStyles(c: AppColors) {
  return StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      marginBottom: 16,
      flexWrap: "wrap",
    },
    text: { flex: 1, minWidth: 200 },
    right: { alignSelf: "flex-start" },
    title: {
      fontSize: elderType.title,
      fontWeight: "800",
      color: c.text,
      letterSpacing: -0.4,
    },
    sub: {
      marginTop: 8,
      fontSize: elderType.body,
      color: c.muted,
      lineHeight: 24,
    },
  });
}
