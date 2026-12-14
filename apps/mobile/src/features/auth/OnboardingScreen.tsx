import { useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Fonts, ScreenGutter, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { type MessageKey, useI18n } from "@/i18n";
import { Button, Txt } from "@/ui";
import { BrandLockup } from "@/ui/brand-mark";
import { ThreadMark } from "@/ui/dossier";

import { useAuth } from "./session";

const SLIDE_KEYS = [
  {
    kicker: "onboarding_1_kicker",
    title: "onboarding_1_title",
    body: "onboarding_1_body",
  },
  {
    kicker: "onboarding_2_kicker",
    title: "onboarding_2_title",
    body: "onboarding_2_body",
  },
  {
    kicker: "onboarding_3_kicker",
    title: "onboarding_3_title",
    body: "onboarding_3_body",
  },
] as const satisfies ReadonlyArray<{
  kicker: MessageKey;
  title: MessageKey;
  body: MessageKey;
}>;

/** Introdução de arranque (primeira abertura): três ideias, depois acesso. */
export function OnboardingScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const { completeOnboarding } = useAuth();
  const [index, setIndex] = useState(0);

  const last = index === SLIDE_KEYS.length - 1;
  const slide = SLIDE_KEYS[index];

  const enter = (to: "login" | "register") => {
    router.replace(to === "register" ? "/(auth)/register" : "/(auth)/login");
    completeOnboarding();
  };

  const next = () => {
    if (last) {
      enter("register");
      return;
    }
    setIndex((value) => value + 1);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.ink }]}>
      <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
        <View style={styles.header}>
          <BrandLockup size={25} tone="inverted" />
          <Pressable
            onPress={() => enter("login")}
            accessibilityRole="button"
            hitSlop={10}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Txt variant="smallStrong" color="#B9BEBE">
              {t("onboarding_skip")}
            </Txt>
          </Pressable>
        </View>

        <View style={styles.body}>
          <Txt style={styles.number}>{String(index + 1).padStart(2, "0")}</Txt>
          <View style={styles.kickerRow}>
            <ThreadMark width={40} />
            <Txt variant="mono" color={theme.accent} style={styles.kicker}>
              {t(slide.kicker)}
            </Txt>
          </View>
          <Txt variant="display" color={theme.inkForeground} style={styles.title}>
            {t(slide.title)}
          </Txt>
          <Txt variant="body" color="#B9BEBE" style={styles.text}>
            {t(slide.body)}
          </Txt>
        </View>

        <View style={styles.footer}>
          <View style={styles.progress}>
            {SLIDE_KEYS.map((item, position) => (
              <View
                key={item.kicker}
                style={[
                  styles.progressBar,
                  {
                    backgroundColor:
                      position === index
                        ? theme.accent
                        : position < index
                          ? `${theme.accent}66`
                          : "#3A3F3F",
                  },
                ]}
              />
            ))}
            <Txt variant="mono" color="#7E8484">
              {t("onboarding_step", { n: index + 1, total: SLIDE_KEYS.length })}
            </Txt>
          </View>

          <Button
            label={last ? t("onboarding_start") : t("onboarding_next")}
            icon={ArrowRight}
            variant="teal"
            full
            onPress={next}
          />

          <Pressable
            onPress={() => enter("login")}
            accessibilityRole="button"
            style={({ pressed }) => [styles.loginLink, pressed && styles.pressed]}
          >
            <Txt variant="smallStrong" color={theme.inkForeground}>
              {t("onboarding_have_account")}
            </Txt>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: ScreenGutter, paddingTop: Spacing.two },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  body: { flex: 1, justifyContent: "center", gap: Spacing.three },
  number: {
    fontFamily: Fonts.heading,
    fontSize: 96,
    lineHeight: 96,
    letterSpacing: -4,
    color: "rgba(255,255,255,0.12)",
  },
  kickerRow: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
  kicker: { fontSize: 11, letterSpacing: 1.4, textTransform: "uppercase" },
  title: { fontSize: 36, lineHeight: 42, maxWidth: "95%" },
  text: { fontSize: 16, lineHeight: 25, maxWidth: "92%" },
  footer: { gap: Spacing.three, paddingBottom: Spacing.three },
  progress: { flexDirection: "row", alignItems: "center", gap: 6 },
  progressBar: { flex: 1, height: 3, borderRadius: 0 },
  loginLink: { alignItems: "center", paddingVertical: Spacing.two },
  pressed: { opacity: 0.7 },
});
