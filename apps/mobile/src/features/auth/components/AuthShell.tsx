import { ArrowLeft } from "lucide-react-native";
import type { ReactNode, Ref } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Fonts, ScreenGutter, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { IconButton, Txt } from "@/ui";
import { BrandLockup, BrandMark } from "@/ui/brand-mark";
import { Overline } from "@/ui/dossier";

/**
 * Moldura dos ecrãs de acesso, desenhada para o polegar:
 * só o título fica em cima; campos, botão principal e redes sociais vivem na metade de baixo.
 * O espaço livre entre os dois cresce para empurrar a acção para a zona do polegar.
 */
export function AuthShell({
  kicker,
  title,
  subtitle,
  onBack,
  children,
  social,
  footer,
  scrollRef,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  onBack?: () => void;
  children: ReactNode;
  /** Bloco de redes sociais: fica sempre no fundo, junto ao polegar. */
  social?: ReactNode;
  footer?: ReactNode;
  scrollRef?: Ref<ScrollViewInstance>;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView edges={["top"]} style={[styles.flex, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.three }]}
        >
          <View style={styles.topRow}>
            {onBack ? (
              <IconButton icon={ArrowLeft} label={t("action_back")} onPress={onBack} />
            ) : (
              <BrandLockup size={24} />
            )}
            {onBack ? <BrandMark size={28} /> : null}
          </View>

          <View style={styles.heading}>
            <Overline>{kicker}</Overline>
            <Txt style={[styles.title, { color: theme.text }]}>{title}</Txt>
            <Txt variant="body" color={theme.textSecondary}>
              {subtitle}
            </Txt>
          </View>

          {/* Empurra a acção para a metade de baixo do ecrã. */}
          <View style={styles.spacer} />

          <View style={styles.action}>{children}</View>

          {social ? (
            <View style={styles.social}>
              <AuthDivider label={t("auth_social_title")} />
              {social}
            </View>
          ) : null}

          {footer}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthError({ message }: { message: string }) {
  const theme = useTheme();
  return (
    <View style={styles.error} accessibilityRole="alert">
      <View style={[styles.errorBar, { backgroundColor: theme.danger }]} />
      <Txt variant="smallStrong" color={theme.danger} style={styles.flex}>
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
        <Txt variant="smallStrong" color={theme.text} style={styles.linkText}>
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
      <Txt variant="mono" color={theme.muted} style={styles.dividerLabel}>
        {label}
      </Txt>
      <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: ScreenGutter,
    paddingTop: Spacing.one,
    gap: Spacing.four,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
  },
  heading: { gap: Spacing.two, marginTop: Spacing.three },
  title: { fontFamily: Fonts.heading, fontSize: 34, lineHeight: 38, letterSpacing: -1 },
  spacer: { flexGrow: 1, minHeight: Spacing.two },
  action: { gap: Spacing.three },
  social: { gap: Spacing.three },
  error: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  errorBar: { width: 3, alignSelf: "stretch", borderRadius: 2 },
  linkRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  linkAction: { minHeight: 44, justifyContent: "center", paddingHorizontal: 2 },
  linkText: { textDecorationLine: "underline" },
  linkPressed: { opacity: 0.6 },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth },
  dividerLabel: { fontSize: 10, letterSpacing: 1.2, textTransform: "uppercase" },
});
