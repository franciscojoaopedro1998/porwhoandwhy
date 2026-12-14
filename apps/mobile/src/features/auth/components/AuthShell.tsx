import { ArrowLeft } from "lucide-react-native";
import type { ReactNode, Ref } from "react";
import { Pressable, type ScrollViewInstance, StyleSheet, View } from "react-native";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Badge, IconButton, Kicker, Screen, Txt } from "@/ui";
import { BrandLockup, BrandMark } from "@/ui/brand-mark";

/** Moldura comum dos ecrãs de acesso: marca, título e conteúdo. */
export function AuthShell({
  kicker,
  title,
  subtitle,
  onBack,
  children,
  footer,
  scrollRef,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  scrollRef?: Ref<ScrollViewInstance>;
}) {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <Screen bottom="stack" scrollRef={scrollRef}>
      <View style={styles.topRow}>
        {onBack ? (
          <IconButton icon={ArrowLeft} label={t("action_back")} onPress={onBack} />
        ) : (
          <BrandLockup size={26} category />
        )}
        {onBack ? <BrandMark size={28} /> : <Badge label={t("app_member_area")} tone="neutral" />}
      </View>

      <View style={styles.heading}>
        <Kicker>{kicker}</Kicker>
        <Txt variant="title">{title}</Txt>
        <Txt variant="body" color={theme.textSecondary}>
          {subtitle}
        </Txt>
      </View>

      {children}
      {footer}
    </Screen>
  );
}

export function AuthError({ message }: { message: string }) {
  return (
    <View style={styles.error}>
      <Txt variant="smallStrong" color="#B3261E">
        {message}
      </Txt>
    </View>
  );
}

export function AuthLinkRow({
  prompt,
  action,
  onPress,
}: {
  prompt: string;
  action: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.linkRow}>
      <Txt variant="small" color={theme.textSecondary}>
        {prompt}
      </Txt>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        hitSlop={8}
        style={({ pressed }) => [styles.linkAction, pressed && styles.linkPressed]}
      >
        <Txt variant="smallStrong" color={theme.accentInk}>
          {action}
        </Txt>
      </Pressable>
    </View>
  );
}

export function AuthDivider({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.dividerRow}>
      <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
      <Txt variant="caption" color={theme.muted}>
        {label}
      </Txt>
      <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heading: { gap: Spacing.two },
  error: {
    backgroundColor: "#FDECEC",
    borderRadius: 12,
    padding: Spacing.three,
  },
  linkRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  linkAction: { minHeight: 44, justifyContent: "center", paddingHorizontal: 2 },
  linkPressed: { opacity: 0.6 },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth },
});
