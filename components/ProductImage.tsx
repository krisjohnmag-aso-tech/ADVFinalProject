import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { resolveProductImageUri } from "@/lib/imageUri";

type Props = {
  imageSrc: string;
  name: string;
  size?: number;
  borderRadius?: number;
};

export function ProductImage({ imageSrc, name, size = 72, borderRadius = 12 }: Props) {
  const [failed, setFailed] = useState(false);
  const uri = resolveProductImageUri(imageSrc);

  useEffect(() => {
    setFailed(false);
  }, [imageSrc]);

  if (failed) {
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
    return (
      <View style={[styles.ph, { width: size, height: size, borderRadius }]}>
        <Text style={styles.phText}>{initials || "?"}</Text>
      </View>
    );
  }

  return (
    <Image
      key={uri}
      source={{ uri }}
      style={{ width: size, height: size, borderRadius }}
      contentFit="cover"
      transition={120}
      onError={() => setFailed(true)}
    />
  );
}

const styles = StyleSheet.create({
  ph: {
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  phText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f766e",
  },
});
