import { colors as tokens } from "@pww/design-tokens";
import type { DiscoveryStatus } from "@pww/shared";
import { ArrowLeft } from "lucide-react-native";
import type { ComponentType, ReactNode, Ref } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text as RNText,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  TextInput,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  View,
  type ViewProps,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, Fonts, Radius, ScreenGutter, Spacing, TabBarHeight } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { initials } from "@/lib/format";
import { statusLabel } from "@/lib/labels";

export type IconComponent = ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

type Tone = "neutral" | "progress" | "verified" | "warning" | "danger" | "teal" | "ink";

const TONE: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: "#F1F2F2", fg: "#5F6666" },
  progress: { bg: "#EAF1FB", fg: "#2F6DB5" },
  verified: { bg: "#E7F7F4", fg: "#00796F" },
  warning: { bg: "#FDF4E3", fg: "#9A6A00" },
  danger: { bg: "#FDECEC", fg: "#B3261E" },
  teal: { bg: "#E4FAF7", fg: "#00897D" },
  ink: { bg: "#101010", fg: "#FFFFFF" },
};

const STATUS_TONE: Record<DiscoveryStatus, Tone> = {
  draft: "neutral",
  registered: "neutral",
  evidence_provided: "progress",
  under_review: "warning",
  verified: "verified",
  buyer_confirmed: "verified",
  needs_update: "danger",
  rejected: "danger",
};

/** Ecrã com scroll, safe area no topo e espaço para a barra de separadores. */
export function Screen({
  children,
  contentStyle,
  bottom = "tabs",
  scrollRef,
}: {
  children: ReactNode;
  contentStyle?: ViewProps["style"];
  bottom?: "tabs" | "stack";
  scrollRef?: Ref<ScrollViewInstance>;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const paddingBottom =
    (bottom === "tabs" ? TabBarHeight + insets.bottom : insets.bottom) + Spacing.five;

  return (
    <SafeAreaView edges={["top"]} style={[styles.flex, { backgroundColor: theme.background }]}>
      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          {
            paddingHorizontal: ScreenGutter,
            paddingTop: Spacing.one,
            paddingBottom,
            gap: Spacing.four,
          },
          contentStyle,
        ]}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

type TextVariant =
  | "display"
  | "title"
  | "heading"
  | "cardTitle"
  | "body"
  | "bodyStrong"
  | "small"
  | "smallStrong"
  | "caption"
  | "kicker"
  | "mono"
  | "button";

export function Txt({
  variant = "body",
  color,
  style,
  ...rest
}: TextProps & { variant?: TextVariant; color?: string }) {
  const theme = useTheme();
  return <RNText style={[TEXT_STYLES[variant], { color: color ?? theme.text }, style]} {...rest} />;
}

export function Kicker({ children, color }: { children: ReactNode; color?: string }) {
  const theme = useTheme();
  return (
    <Txt variant="kicker" color={color ?? theme.muted}>
      {children}
    </Txt>
  );
}

export function Card({
  children,
  style,
  variant = "default",
  ...rest
}: ViewProps & { variant?: "default" | "surface" | "ink" | "accent" }) {
  const theme = useTheme();
  const backgroundColor =
    variant === "ink"
      ? theme.ink
      : variant === "surface"
        ? theme.surface
        : variant === "accent"
          ? theme.accentSoft
          : theme.card;
  const borderColor = variant === "ink" ? theme.ink : theme.border;

  return (
    <View style={[styles.card, { backgroundColor, borderColor }, style]} {...rest}>
      {children}
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon: Icon,
  disabled = false,
  loading = false,
  full = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "teal" | "secondary" | "ghost" | "danger";
  size?: "md" | "sm";
  icon?: IconComponent;
  disabled?: boolean;
  loading?: boolean;
  full?: boolean;
  style?: ViewProps["style"];
}) {
  const theme = useTheme();
  const palette =
    variant === "primary"
      ? { bg: theme.text, fg: theme.background, border: theme.text }
      : variant === "teal"
        ? { bg: theme.accent, fg: theme.ink, border: theme.accent }
        : variant === "danger"
          ? { bg: TONE.danger.bg, fg: TONE.danger.fg, border: TONE.danger.bg }
          : variant === "secondary"
            ? { bg: theme.card, fg: theme.text, border: theme.border }
            : { bg: "transparent", fg: theme.text, border: "transparent" };
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        size === "sm" && styles.buttonSm,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: inactive ? 0.45 : pressed ? 0.8 : 1,
          alignSelf: full ? "stretch" : "flex-start",
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.fg} />
      ) : (
        <>
          {Icon ? <Icon size={18} color={palette.fg} strokeWidth={2} /> : null}
          <Txt variant="button" color={palette.fg} style={size === "sm" && styles.buttonLabelSm}>
            {label}
          </Txt>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon: Icon,
  label,
  onPress,
  variant = "surface",
  size = 40,
}: {
  icon: IconComponent;
  label: string;
  onPress?: () => void;
  variant?: "surface" | "plain" | "ink";
  size?: number;
}) {
  const theme = useTheme();
  const background =
    variant === "ink" ? theme.ink : variant === "plain" ? "transparent" : theme.surface;
  const color = variant === "ink" ? theme.inkForeground : theme.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: background,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Icon size={Math.round(size * 0.45)} color={color} strokeWidth={2} />
    </Pressable>
  );
}

export function Chip({
  label,
  active = false,
  onPress,
  icon: Icon,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: IconComponent;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? theme.text : theme.card,
          borderColor: active ? theme.text : theme.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      {Icon ? <Icon size={14} color={active ? theme.background : theme.textSecondary} /> : null}
      <Txt
        variant="smallStrong"
        color={active ? theme.background : theme.textSecondary}
        style={styles.chipLabel}
      >
        {label}
      </Txt>
    </Pressable>
  );
}

export function Badge({
  label,
  tone = "neutral",
  dot = false,
}: {
  label: string;
  tone?: Tone;
  dot?: boolean;
}) {
  const palette = TONE[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      {dot ? <View style={[styles.badgeDot, { backgroundColor: palette.fg }]} /> : null}
      <Txt variant="caption" color={palette.fg} style={styles.badgeLabel}>
        {label}
      </Txt>
    </View>
  );
}

export function StatusBadge({ status }: { status: DiscoveryStatus }) {
  const { t } = useI18n();
  return <Badge label={statusLabel(t, status)} tone={STATUS_TONE[status]} dot />;
}

export function ProgressBar({ value, tone = "teal" }: { value: number; tone?: "teal" | "ink" }) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
      <View
        style={[
          styles.progressFill,
          {
            width: `${clamped}%`,
            backgroundColor: tone === "teal" ? theme.accent : theme.text,
          },
        ]}
      />
    </View>
  );
}

export function Avatar({ name, size = 38 }: { name: string; size?: number }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.ink },
      ]}
    >
      <Txt
        color={theme.inkForeground}
        style={{ fontFamily: Fonts.headingBold, fontSize: size * 0.34 }}
      >
        {initials(name)}
      </Txt>
    </View>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <Txt variant="heading">{title}</Txt>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Txt variant="smallStrong" color={theme.muted}>
            {actionLabel}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ScreenHeader({
  kicker,
  title,
  subtitle,
  onBack,
  right,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  return (
    <View style={styles.screenHeader}>
      {onBack ? (
        <View style={styles.headerTopRow}>
          <IconButton icon={ArrowLeft} label={t("action_back")} onPress={onBack} />
          {right}
        </View>
      ) : right ? (
        <View style={styles.headerTopRow}>
          <View />
          {right}
        </View>
      ) : null}
      <View style={styles.headerText}>
        {kicker ? <Kicker>{kicker}</Kicker> : null}
        <Txt variant="title">{title}</Txt>
        {subtitle ? (
          <Txt variant="body" color={theme.textSecondary}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
    </View>
  );
}

export function Field({
  label,
  optional,
  hint,
  error,
  children,
}: {
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  return (
    <View style={styles.field}>
      <View style={styles.fieldLabelRow}>
        <Txt variant="smallStrong">{label}</Txt>
        {optional ? (
          <Txt variant="caption" color={theme.muted}>
            {t("common_optional")}
          </Txt>
        ) : null}
      </View>
      {children}
      {error ? (
        <Txt variant="caption" color={TONE.danger.fg}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt variant="caption" color={theme.muted}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}

export function Input({ style, multiline, ...rest }: TextInputProps & { multiline?: boolean }) {
  const theme = useTheme();
  return (
    <TextInput
      placeholderTextColor={theme.muted}
      multiline={multiline}
      style={[
        styles.input,
        multiline && styles.inputMultiline,
        { backgroundColor: theme.card, borderColor: theme.border, color: theme.text },
        style,
      ]}
      {...rest}
    />
  );
}

export function Divider() {
  const theme = useTheme();
  return <View style={[styles.divider, { backgroundColor: theme.border }]} />;
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon?: IconComponent;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.empty}>
      {Icon ? (
        <View style={[styles.emptyIcon, { backgroundColor: theme.surface }]}>
          <Icon size={22} color={theme.muted} strokeWidth={1.8} />
        </View>
      ) : null}
      <Txt variant="bodyStrong" style={styles.centerText}>
        {title}
      </Txt>
      <Txt variant="small" color={theme.textSecondary} style={styles.centerText}>
        {body}
      </Txt>
      {action}
    </View>
  );
}

/** Cor de estado para uso fora dos componentes (ex.: pontos de legenda). */
export function statusColor(status: DiscoveryStatus) {
  return tokens.status[status];
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  text_display: { fontFamily: Fonts.heading, fontSize: 34, lineHeight: 38, letterSpacing: -0.8 },
  text_title: { fontFamily: Fonts.heading, fontSize: 27, lineHeight: 32, letterSpacing: -0.5 },
  text_heading: {
    fontFamily: Fonts.headingBold,
    fontSize: 19,
    lineHeight: 25,
    letterSpacing: -0.25,
  },
  text_cardTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.15,
  },
  text_body: { fontFamily: Fonts.body, fontSize: 15, lineHeight: 23 },
  text_bodyStrong: { fontFamily: Fonts.bodySemi, fontSize: 15, lineHeight: 22 },
  text_small: { fontFamily: Fonts.body, fontSize: 13, lineHeight: 19 },
  text_smallStrong: { fontFamily: Fonts.bodySemi, fontSize: 13, lineHeight: 18 },
  text_caption: { fontFamily: Fonts.bodyMedium, fontSize: 11, lineHeight: 15 },
  text_kicker: {
    fontFamily: Fonts.headingBold,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.6,
    textTransform: "uppercase",
  },
  text_mono: { fontFamily: Fonts.mono, fontSize: 12, lineHeight: 17, letterSpacing: 0.3 },
  text_button: { fontFamily: Fonts.bodySemi, fontSize: 15, lineHeight: 20 },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.three + 2,
    gap: Spacing.two,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
  },
  buttonSm: { minHeight: 38, paddingHorizontal: Spacing.three },
  buttonLabelSm: { fontSize: 13 },
  iconButton: { alignItems: "center", justifyContent: "center" },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  chipLabel: { fontSize: 12 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    alignSelf: "flex-start",
  },
  badgeDot: { width: 5, height: 5, borderRadius: 3 },
  badgeLabel: { fontSize: 10, letterSpacing: 0.2 },
  progressTrack: { height: 4, borderRadius: 2, overflow: "hidden", width: "100%" },
  progressFill: { height: "100%", borderRadius: 2 },
  avatar: { alignItems: "center", justifyContent: "center" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: Spacing.three,
  },
  screenHeader: { gap: Spacing.three },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerText: { gap: 6 },
  field: { gap: Spacing.two },
  fieldLabelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 21,
  },
  inputMultiline: { minHeight: 104, textAlignVertical: "top" },
  divider: { height: StyleSheet.hairlineWidth },
  empty: {
    alignItems: "center",
    gap: Spacing.two,
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.four,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.one,
  },
  centerText: { textAlign: "center" },
});

const TEXT_STYLES: Record<TextVariant, TextStyle> = {
  display: styles.text_display,
  title: styles.text_title,
  heading: styles.text_heading,
  cardTitle: styles.text_cardTitle,
  body: styles.text_body,
  bodyStrong: styles.text_bodyStrong,
  small: styles.text_small,
  smallStrong: styles.text_smallStrong,
  caption: styles.text_caption,
  kicker: styles.text_kicker,
  mono: styles.text_mono,
  button: styles.text_button,
};
