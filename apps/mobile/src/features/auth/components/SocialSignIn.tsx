import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { type MessageKey, useI18n } from "@/i18n";
import { Txt } from "@/ui";

import { type AuthProvider, DEMO_ACCOUNT, useAuth } from "../session";

function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <Path
        fill="#FBBC05"
        d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4.01-3.11z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77z"
      />
    </Svg>
  );
}

function AppleIcon({ size = 18, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"
      />
    </Svg>
  );
}

function TikTokIcon({ size = 18, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"
      />
    </Svg>
  );
}

const PROVIDERS: { id: AuthProvider; label: MessageKey }[] = [
  { id: "google", label: "auth_provider_google" },
  { id: "apple", label: "auth_provider_apple" },
  { id: "tiktok", label: "auth_provider_tiktok" },
];

const PROVIDER_NAME: Record<AuthProvider, string> = {
  email: DEMO_ACCOUNT.name,
  google: DEMO_ACCOUNT.name,
  apple: DEMO_ACCOUNT.name,
  tiktok: DEMO_ACCOUNT.name,
};

/**
 * Entrada com Google, Apple e TikTok (demonstração local, como na web).
 * Com o Better Auth passa a chamar `signIn.social({ provider })` — os ecrãs não mudam.
 */
export function SocialSignIn() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const { signIn } = useAuth();
  const [pending, setPending] = useState<AuthProvider | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const start = (provider: AuthProvider) => {
    if (pending) return;
    setPending(provider);
    timer.current = setTimeout(() => {
      signIn({ provider, name: PROVIDER_NAME[provider], email: DEMO_ACCOUNT.email });
      setPending(null);
      router.replace("/");
    }, 700);
  };

  return (
    <View style={styles.root}>
      <Txt variant="kicker" color={theme.muted} style={styles.kicker}>
        {t("auth_social_title")}
      </Txt>
      <View style={styles.row}>
        {PROVIDERS.map(({ id, label }) => {
          const busy = pending === id;
          return (
            <Pressable
              key={id}
              onPress={() => start(id)}
              disabled={pending !== null}
              accessibilityRole="button"
              accessibilityLabel={t(label)}
              accessibilityState={{ disabled: pending !== null, busy }}
              style={({ pressed }) => [
                styles.button,
                {
                  borderColor: theme.border,
                  backgroundColor: theme.card,
                  opacity: pending !== null && !busy ? 0.5 : pressed ? 0.8 : 1,
                },
              ]}
            >
              {busy ? (
                <ActivityIndicator size="small" color={theme.text} />
              ) : id === "google" ? (
                <GoogleIcon />
              ) : id === "apple" ? (
                <AppleIcon color={theme.text} />
              ) : (
                <TikTokIcon color={theme.text} />
              )}
              <Txt variant="smallStrong" color={theme.text} numberOfLines={1}>
                {t(label)}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.two },
  kicker: { textAlign: "center" },
  row: { flexDirection: "row", gap: Spacing.two },
  button: {
    flex: 1,
    minHeight: 52,
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: Spacing.two,
  },
});
