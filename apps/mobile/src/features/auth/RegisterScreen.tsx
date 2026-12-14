import { useRouter } from "expo-router";
import { ArrowRight, ChevronRight } from "lucide-react-native";
import { useRef, useState } from "react";
import { Linking, Pressable, type ScrollViewInstance, StyleSheet, View } from "react-native";
import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Button, Field, Input, Txt } from "@/ui";
import { Overline } from "@/ui/dossier";

import { AuthError, AuthLinkRow, AuthShell } from "./components/AuthShell";
import { PasswordInput } from "./components/PasswordInput";
import { SocialSignIn } from "./components/SocialSignIn";
import { type AccountType, useAuth } from "./session";
import { isEmail, isPassword } from "./validation";

type Step = "type" | "form";

export function RegisterScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const { signUp } = useAuth();
  const scrollRef = useRef<ScrollViewInstance>(null);

  const [step, setStep] = useState<Step>("type");
  const [accountType, setAccountType] = useState<AccountType>("person");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const orgInvalid = submitted && accountType === "organization" && organization.trim().length < 2;
  const nameInvalid = submitted && fullName.trim().length < 2;
  const emailInvalid = submitted && !isEmail(email);
  const passwordInvalid = submitted && !isPassword(password);
  const invalid = orgInvalid || nameInvalid || emailInvalid || passwordInvalid;

  const choose = (value: AccountType) => {
    setAccountType(value);
    setStep("form");
    setSubmitted(false);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const back = () => {
    if (step === "form") {
      setStep("type");
      setSubmitted(false);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      return;
    }
    router.replace("/(auth)/login");
  };

  const submit = () => {
    setSubmitted(true);
    if (invalid) return;
    signUp({
      name: fullName.trim(),
      email: email.trim(),
      password,
      accountType,
      organization: accountType === "organization" ? organization : undefined,
    });
    router.replace("/");
  };

  if (step === "type") {
    return (
      <AuthShell
        kicker={t("auth_signup_kicker")}
        title={t("auth_signup_title")}
        subtitle={t("auth_signup_subtitle")}
        onBack={back}
        social={<SocialSignIn />}
        footer={
          <AuthLinkRow
            prompt={t("auth_have_account")}
            action={t("auth_login_cta")}
            onPress={() => router.replace("/(auth)/login")}
          />
        }
      >
        <Overline>{t("auth_signup_fast")}</Overline>
        <TypeChoice
          letter="A"
          title={t("auth_person")}
          hint={t("auth_person_hint")}
          onPress={() => choose("person")}
        />
        <TypeChoice
          letter="B"
          title={t("auth_organization")}
          hint={t("auth_organization_hint")}
          onPress={() => choose("organization")}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      kicker={t("auth_signup_kicker")}
      title={accountType === "organization" ? t("auth_org_title") : t("auth_person_title")}
      subtitle={t("auth_signup_form_subtitle")}
      onBack={back}
      scrollRef={scrollRef}
      footer={
        <AuthLinkRow
          prompt={t("auth_have_account")}
          action={t("auth_login_cta")}
          onPress={() => router.replace("/(auth)/login")}
        />
      }
    >
      <View style={styles.progressRow}>
        <View style={[styles.progressBar, { backgroundColor: theme.text }]} />
        <View style={[styles.progressBar, { backgroundColor: theme.text }]} />
        <Txt variant="mono" color={theme.muted}>
          {t("auth_step", { n: 2 })}
        </Txt>
      </View>

      <View style={styles.form}>
        {accountType === "organization" ? (
          <Field label={t("auth_org_name")} error={orgInvalid ? t("auth_error_org") : undefined}>
            <Input
              value={organization}
              onChangeText={setOrganization}
              placeholder={t("auth_org_name_placeholder")}
              autoCapitalize="words"
              accessibilityLabel={t("auth_org_name")}
              style={styles.input}
            />
          </Field>
        ) : null}

        <Field
          label={accountType === "organization" ? t("auth_your_name") : t("auth_full_name")}
          error={nameInvalid ? t("auth_error_name") : undefined}
        >
          <Input
            value={fullName}
            onChangeText={setFullName}
            placeholder={t("auth_full_name_placeholder")}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            accessibilityLabel={t("auth_full_name")}
            style={styles.input}
          />
        </Field>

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
          hint={t("auth_password_hint")}
          error={passwordInvalid ? t("auth_error_password") : undefined}
        >
          <PasswordInput
            value={password}
            onChangeText={setPassword}
            placeholder={t("auth_password_placeholder")}
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            accessibilityLabel={t("auth_password_label")}
          />
        </Field>

        {invalid ? <AuthError message={t("auth_error_fix")} /> : null}

        <Button
          label={t("auth_signup_cta")}
          icon={ArrowRight}
          full
          onPress={submit}
          style={styles.submit}
        />
      </View>

      <Txt variant="caption" color={theme.muted} style={styles.consent}>
        {t("auth_consent_prefix")}{" "}
        <Txt
          variant="caption"
          color={theme.accentInk}
          accessibilityRole="link"
          onPress={() => void Linking.openURL("https://porwhowhy.ao/terms")}
        >
          {t("auth_terms")}
        </Txt>{" "}
        {t("auth_consent_and")}{" "}
        <Txt
          variant="caption"
          color={theme.accentInk}
          accessibilityRole="link"
          onPress={() => void Linking.openURL("https://porwhowhy.ao/privacy")}
        >
          {t("auth_privacy")}
        </Txt>
        .
      </Txt>
    </AuthShell>
  );
}

/** Escolha do tipo de conta: ficha tipográfica com letra, como no registo de campo. */
function TypeChoice({
  letter,
  title,
  hint,
  onPress,
}: {
  letter: string;
  title: string;
  hint: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.typeCard,
        { borderColor: theme.text, backgroundColor: theme.card },
        pressed && styles.pressed,
      ]}
    >
      <Txt style={[styles.typeLetter, { color: theme.text }]}>{letter}</Txt>
      <View style={styles.typeBody}>
        <Txt variant="cardTitle">{title}</Txt>
        <Txt variant="small" color={theme.textSecondary}>
          {hint}
        </Txt>
      </View>
      <ChevronRight size={18} color={theme.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  typeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 84,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 8,
  },
  typeLetter: { fontFamily: Fonts.heading, fontSize: 32, width: 30, letterSpacing: -1 },
  typeBody: { flex: 1, gap: 2 },
  pressed: { opacity: 0.75 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  progressBar: { flex: 1, height: 4, borderRadius: 2 },
  form: { gap: 16 },
  input: { minHeight: 52 },
  submit: { minHeight: 54, marginTop: 2 },
  consent: { textAlign: "center", lineHeight: 19 },
});
