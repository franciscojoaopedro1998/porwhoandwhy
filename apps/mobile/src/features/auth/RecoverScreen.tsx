import { useRouter } from "expo-router";
import { CheckCircle2, Mail } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Button, Card, Field, Input, Txt } from "@/ui";

import { AuthError, AuthShell } from "./components/AuthShell";
import { isEmail } from "./validation";

export function RecoverScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState(false);

  const invalid = submitted && !isEmail(email);

  const submit = () => {
    setSubmitted(true);
    if (!isEmail(email)) return;
    setSent(true);
  };

  if (sent) {
    return (
      <AuthShell
        kicker={t("auth_recover_kicker")}
        title={t("auth_recover_sent_title")}
        subtitle={t("auth_recover_sent_body", { email: email.trim() })}
        onBack={() => router.replace("/(auth)/login")}
      >
        <Card variant="accent" style={styles.sentCard}>
          <View style={[styles.sentIcon, { backgroundColor: theme.background }]}>
            <CheckCircle2 size={24} color={theme.accentInk} />
          </View>
          <Txt variant="small" color={theme.textSecondary} style={styles.sentText}>
            {t("auth_recover_demo")}
          </Txt>
        </Card>
        <Button
          label={t("auth_recover_back")}
          full
          onPress={() => router.replace("/(auth)/login")}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      kicker={t("auth_recover_kicker")}
      title={t("auth_recover_title")}
      subtitle={t("auth_recover_subtitle")}
      onBack={() => router.replace("/(auth)/login")}
    >
      <View style={styles.form}>
        <Field label={t("auth_email_label")} error={invalid ? t("auth_error_email") : undefined}>
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder={t("auth_email_placeholder")}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            accessibilityLabel={t("auth_email_label")}
            onSubmitEditing={submit}
            returnKeyType="send"
            style={styles.input}
          />
        </Field>

        {invalid ? <AuthError message={t("auth_error_fix")} /> : null}

        <Button
          label={t("auth_recover_cta")}
          icon={Mail}
          full
          onPress={submit}
          style={styles.submit}
        />
      </View>

      <Button
        label={t("auth_recover_back")}
        variant="ghost"
        full
        onPress={() => router.replace("/(auth)/login")}
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  input: { minHeight: 52 },
  submit: { minHeight: 54 },
  sentCard: { gap: Spacing.two, borderRadius: Radius.lg },
  sentIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  sentText: { lineHeight: 21 },
});
