import { useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Button, Field, Input, Txt } from "@/ui";

import { AuthDivider, AuthError, AuthLinkRow, AuthShell } from "./components/AuthShell";
import { PasswordInput } from "./components/PasswordInput";
import { SocialSignIn } from "./components/SocialSignIn";
import { DEMO_ACCOUNT, nameFromEmail, useAuth } from "./session";
import { isEmail, isPassword } from "./validation";

export function LoginScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const emailInvalid = submitted && !isEmail(email);
  const passwordInvalid = submitted && !isPassword(password);

  const enter = (input?: { email: string; name?: string }) => {
    signIn({ provider: "email", hasPassword: true, ...input });
    router.replace("/");
  };

  const submit = () => {
    setSubmitted(true);
    if (!isEmail(email) || !isPassword(password)) return;
    enter({ email: email.trim(), name: nameFromEmail(email) });
  };

  return (
    <AuthShell
      kicker={t("auth_kicker")}
      title={t("auth_login_title")}
      subtitle={t("auth_login_subtitle")}
      footer={
        <>
          <AuthLinkRow
            prompt={t("auth_no_account")}
            action={t("auth_create_account")}
            onPress={() => router.push("/(auth)/register")}
          />
          <Txt variant="caption" color={theme.muted} style={styles.demoNote}>
            {t("auth_demo_note")}
          </Txt>
        </>
      }
    >
      <SocialSignIn />
      <AuthDivider label={t("auth_or_email")} />

      <View style={styles.form}>
        <Field
          label={t("auth_email_label")}
          error={emailInvalid ? t("auth_error_email") : undefined}
        >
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
            style={styles.input}
          />
        </Field>

        <Field
          label={t("auth_password_label")}
          error={passwordInvalid ? t("auth_error_password") : undefined}
        >
          <PasswordInput
            value={password}
            onChangeText={setPassword}
            placeholder={t("auth_password_placeholder")}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            accessibilityLabel={t("auth_password_label")}
            onSubmitEditing={submit}
            returnKeyType="go"
          />
        </Field>

        <Pressable
          onPress={() => router.push("/(auth)/recover")}
          accessibilityRole="button"
          hitSlop={6}
          style={({ pressed }) => [styles.forgot, pressed && styles.pressed]}
        >
          <Txt variant="smallStrong" color={theme.accentInk}>
            {t("auth_forgot")}
          </Txt>
        </Pressable>

        {submitted && (emailInvalid || passwordInvalid) ? (
          <AuthError message={t("auth_error_fix")} />
        ) : null}

        <Button
          label={t("auth_login_cta")}
          icon={ArrowRight}
          full
          onPress={submit}
          style={styles.submit}
        />
      </View>

      <Pressable
        onPress={() => enter({ email: DEMO_ACCOUNT.email, name: DEMO_ACCOUNT.name })}
        accessibilityRole="button"
        style={({ pressed }) => [styles.demoButton, pressed && styles.pressed]}
      >
        <Txt variant="smallStrong" color={theme.muted}>
          {t("auth_login_demo")}
        </Txt>
      </Pressable>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  input: { minHeight: 52 },
  forgot: { alignSelf: "flex-end", minHeight: 44, justifyContent: "center", marginTop: -8 },
  pressed: { opacity: 0.6 },
  submit: { minHeight: 54, marginTop: 2 },
  demoButton: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  demoNote: { textAlign: "center" },
});
