import {
  LOGO_DOT_R,
  LOGO_DOT_Y,
  LOGO_LEFT_X,
  LOGO_RIGHT_X,
  LOGO_STROKE,
  LOGO_VIEWBOX,
  palette,
  questionPath,
  threadPath,
} from "@pww/design-tokens";
import { BRAND_NAME } from "@pww/shared";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";

import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

/**
 * "O Fio" — símbolo da marca em React Native. Geometria partilhada com web e landing
 * (`@pww/design-tokens`), desenhada com react-native-svg.
 */
export function BrandMark({
  size = 32,
  tone = "default",
  label = BRAND_NAME,
}: {
  size?: number;
  tone?: "default" | "inverted" | "mono";
  label?: string;
}) {
  const theme = useTheme();
  const ink = tone === "inverted" ? palette.white : theme.text;
  const accent = tone === "mono" ? ink : palette.teal;

  return (
    <Svg
      width={size}
      height={size}
      viewBox={LOGO_VIEWBOX}
      accessibilityRole="image"
      accessibilityLabel={label}
    >
      <G
        fill="none"
        stroke={ink}
        strokeWidth={LOGO_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {[LOGO_LEFT_X, LOGO_RIGHT_X].map((x) => (
          <Path key={x} d={questionPath(x)} />
        ))}
      </G>
      <Path d={threadPath} fill={accent} />
      {[LOGO_LEFT_X, LOGO_RIGHT_X].map((x) => (
        <Circle key={`dot-${x}`} cx={x} cy={LOGO_DOT_Y} r={LOGO_DOT_R} fill={accent} />
      ))}
    </Svg>
  );
}

/** Símbolo + nome da marca. O nome escreve-se sempre "POR WHO? & WHY?". */
export function BrandLockup({
  size = 26,
  tone = "default",
  category = false,
}: {
  size?: number;
  tone?: "default" | "inverted";
  category?: boolean;
}) {
  const theme = useTheme();
  const ink = tone === "inverted" ? palette.white : theme.text;
  return (
    <View style={styles.lockup}>
      <BrandMark size={size} tone={tone} />
      <View>
        <Text
          style={[styles.wordmark, { color: ink, fontSize: Math.max(11, Math.round(size * 0.46)) }]}
        >
          {BRAND_NAME}
        </Text>
        {category ? (
          <Text style={[styles.category, { color: tone === "inverted" ? "#9AA0A0" : "#858B8B" }]}>
            Discovery Intelligence Network
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: { flexDirection: "row", alignItems: "center", gap: 9 },
  wordmark: { fontFamily: Fonts.heading, letterSpacing: -0.3 },
  category: {
    fontFamily: Fonts.mono,
    fontSize: 7,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    marginTop: 1,
  },
});
