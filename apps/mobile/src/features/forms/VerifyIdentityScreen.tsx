import { palette } from "@pww/design-tokens";
import { AngolanBI, AngolanMobile, maskBI } from "@pww/shared";
import { useRouter } from "expo-router";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Button, Field, Input, Screen, Txt } from "@/ui";
import { DetailBar, Masthead, SectionRule, Stamp } from "@/ui/dossier";

import { useForms } from "./store";

/**
 * Confirmar identidade para responder e receber (ADR 0013): telefone por SMS e BI.
 * Modo de demonstração: qualquer código de 6 dígitos serve. Do BI guarda-se só a versão mascarada.
 */
export function VerifyIdentityScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const { identity, verifyPhone, verifyBI, verified } = useForms();
  const [phone, setPhone] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [bi, setBi] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = () => {
    if (!AngolanMobile.safeParse(phone).success) {
      setError(t("id_phone_invalid"));
      return;
    }
    setError(null);
    setCodeSent(true);
  };

  const confirmCode = () => {
    if (!/^\d{6}$/.test(code)) {
      setError(t("id_code_invalid"));
      return;
    }
    const parsed = AngolanMobile.parse(phone);
    setError(null);
    verifyPhone(`${parsed.slice(0, 3)} ••• ${parsed.slice(-3)}`);
  };

  const confirmBI = () => {
    const parsed = AngolanBI.safeParse(bi);
    if (!parsed.success) {
      setError(t("id_bi_invalid"));
      return;
    }
    setError(null);
    verifyBI(maskBI(parsed.data));
    setBi("");
  };

  return (
    <Screen bottom="stack">
      <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
      <Masthead overline={t("forms_title")} title={t("id_title")} subtitle={t("id_subtitle")} />

      <View style={styles.block}>
        <SectionRule index={1} title={t("id_phone")} />
        {identity.phoneVerifiedAt ? (
          <Done text={t("id_phone_ok", { v: identity.phone ?? "" })} />
        ) : !codeSent ? (
          <>
            <Field label={t("id_phone")}>
              <Input
                value={phone}
                onChangeText={setPhone}
                placeholder={t("id_phone_ph")}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                maxLength={16}
                accessibilityLabel={t("id_phone")}
              />
            </Field>
            <Button label={t("id_send_code")} full onPress={sendCode} />
          </>
        ) : (
          <>
            <Field label={t("id_code")} hint={t("id_code_demo")}>
              <Input
                value={code}
                onChangeText={(value) => setCode(value.replace(/\D/g, ""))}
                keyboardType="number-pad"
                autoComplete="sms-otp"
                textContentType="oneTimeCode"
                maxLength={6}
                accessibilityLabel={t("id_code")}
              />
            </Field>
            <Button label={t("id_confirm")} full onPress={confirmCode} />
          </>
        )}
      </View>

      <View style={styles.block}>
        <SectionRule index={2} title={t("id_bi")} />
        {identity.biVerifiedAt ? (
          <Done text={t("id_bi_ok", { v: identity.biMasked ?? "" })} />
        ) : (
          <>
            <Field label={t("id_bi")}>
              <Input
                value={bi}
                onChangeText={setBi}
                placeholder={t("id_bi_ph")}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={14}
                accessibilityLabel={t("id_bi")}
              />
            </Field>
            <Pressable
              onPress={() => setConsent(!consent)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: consent }}
              style={styles.consent}
            >
              <View
                style={[
                  styles.box,
                  {
                    borderColor: theme.text,
                    backgroundColor: consent ? theme.text : "transparent",
                  },
                ]}
              >
                {consent ? <Check size={14} color={theme.background} strokeWidth={3} /> : null}
              </View>
              <Txt variant="small" style={styles.flex}>
                {t("id_bi_consent")}
              </Txt>
            </Pressable>
            <Button label={t("id_confirm")} full disabled={!consent} onPress={confirmBI} />
          </>
        )}
      </View>

      {error ? (
        <Txt variant="smallStrong" color={theme.danger}>
          {error}
        </Txt>
      ) : null}

      {verified ? (
        <View style={styles.doneBlock}>
          <Stamp label={t("id_done")} tone="teal" solid tilt={-4} />
          <Button label={t("ff_back")} full onPress={() => router.back()} />
        </View>
      ) : null}
    </Screen>
  );
}

function Done({ text }: { text: string }) {
  return (
    <View style={styles.done}>
      <Check size={18} color={palette.teal} strokeWidth={2.6} />
      <Txt variant="bodyStrong" style={styles.flex}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  block: { gap: Spacing.three },
  consent: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.three, minHeight: 44 },
  box: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  done: { flexDirection: "row", alignItems: "center", gap: Spacing.two, minHeight: 44 },
  doneBlock: { gap: Spacing.three, alignItems: "flex-start" },
});
