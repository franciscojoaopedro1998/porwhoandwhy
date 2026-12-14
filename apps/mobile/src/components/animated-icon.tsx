import { palette } from "@pww/design-tokens";
import { BRAND_NAME } from "@pww/shared";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";
import { Fonts } from "@/constants/theme";
import { BrandMark } from "@/ui/brand-mark";

/** Overlay de arranque com o símbolo "O Fio" sobre obsidiana. */
export function AnimatedSplashOverlay() {
  const [visible, setVisible] = useState(true);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    const timer = setTimeout(() => setVisible(false), 600);
    return () => clearTimeout(timer);
  }, [started]);

  if (!visible) return null;

  return (
    <Animated.View
      exiting={FadeOut.duration(350)}
      onLayout={() => {
        void SplashScreen.hideAsync();
        setStarted(true);
      }}
      style={styles.overlay}
    >
      <View style={styles.center}>
        <BrandMark size={76} tone="inverted" />
        <Text style={styles.wordmark}>{BRAND_NAME}</Text>
        <Text style={styles.category}>DISCOVERY INTELLIGENCE NETWORK</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: palette.obsidian,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  center: { alignItems: "center", gap: 14 },
  wordmark: {
    color: palette.white,
    fontFamily: Fonts.heading,
    fontSize: 17,
    letterSpacing: -0.3,
    marginTop: 6,
  },
  category: {
    color: "#9AA0A0",
    fontFamily: Fonts.mono,
    fontSize: 8,
    letterSpacing: 1.6,
  },
});
