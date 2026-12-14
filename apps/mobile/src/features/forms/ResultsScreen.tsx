import { palette } from "@pww/design-tokens";
import { FORM_SHARE_CODE, type FormQuestion, isVoiceAnswer } from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LockOpen } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Button, Field, Input, Screen, Txt } from "@/ui";
import { DetailBar, Ledger, Masthead, Overline, SectionRule } from "@/ui/dossier";

import { PhotoStrip, VoicePlayer } from "./media";
import { type FormResponse, type PaidForm, useForms } from "./store";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 10;
/** Tentativas por formulário nesta sessão (no servidor, o limite será por conta e por IP). */
const attempts = new Map<string, { count: number; until: number }>();

/** Resultados partilhados com código de 6 dígitos: só respostas aprovadas, sem quem respondeu. */
export function ResultsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ form?: string }>();
  const { findByCode, responsesOf } = useForms();
  const [formCode, setFormCode] = useState(params.form ?? "");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState<PaidForm | null>(null);

  const open = () => {
    const form = findByCode(formCode);
    if (!form) {
      setError(t("res_not_found"));
      return;
    }
    const key = form.id;
    const entry = attempts.get(key) ?? { count: 0, until: 0 };
    if (entry.until > Date.now()) {
      setError(t("res_locked", { m: Math.ceil((entry.until - Date.now()) / 60_000) }));
      return;
    }
    if (!form.share) {
      setError(t("res_off"));
      return;
    }
    if (!FORM_SHARE_CODE.test(code) || code !== form.share.code) {
      const count = entry.count + 1;
      attempts.set(key, {
        count: count >= MAX_ATTEMPTS ? 0 : count,
        until: count >= MAX_ATTEMPTS ? Date.now() + LOCK_MINUTES * 60_000 : 0,
      });
      setError(
        count >= MAX_ATTEMPTS
          ? t("res_locked", { m: LOCK_MINUTES })
          : t("res_wrong", { n: MAX_ATTEMPTS - count }),
      );
      return;
    }
    attempts.delete(key);
    setError(null);
    setOpened(form);
  };

  if (opened) {
    const approved = responsesOf(opened.id).filter((r) => r.status === "approved");
    return (
      <Screen bottom="stack">
        <DetailBar
          onBack={() => setOpened(null)}
          backLabel={t("action_back")}
          reference={opened.code}
        />
        <Masthead
          overline={t("res_by", { name: opened.ownerName || "POR WHO? & WHY?" })}
          title={opened.title}
          subtitle={t("res_answers", { n: approved.length })}
        />
        {approved.length === 0 ? (
          <Txt variant="small" color={theme.textSecondary}>
            {t("res_none")}
          </Txt>
        ) : (
          opened.questions.map((question, index) => (
            <View key={question.id} style={styles.block}>
              <SectionRule index={index + 1} title={question.title} />
              <QuestionSummary question={question} responses={approved} />
            </View>
          ))
        )}
      </Screen>
    );
  }

  return (
    <Screen bottom="stack">
      <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
      <Masthead overline={t("forms_title")} title={t("res_title")} subtitle={t("share_hint")} />
      <Field label={t("res_form_code")}>
        <Input
          value={formCode}
          onChangeText={setFormCode}
          placeholder={t("res_form_code_ph")}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={8}
          accessibilityLabel={t("res_form_code")}
        />
      </Field>
      <Field label={t("res_enter")}>
        <Input
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, ""))}
          keyboardType="number-pad"
          maxLength={6}
          style={styles.code}
          accessibilityLabel={t("res_enter")}
        />
      </Field>
      {error ? (
        <Txt variant="smallStrong" color={theme.danger}>
          {error}
        </Txt>
      ) : null}
      <Button
        label={t("res_open")}
        icon={LockOpen}
        full
        disabled={code.length !== 6 || formCode.trim().length < 4}
        onPress={open}
      />
    </Screen>
  );
}

function QuestionSummary({
  question,
  responses,
}: {
  question: FormQuestion;
  responses: FormResponse[];
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const values = responses
    .map((r) => r.answers[question.id])
    .filter((v) => v !== undefined && v !== null);

  if (
    question.type === "single_choice" ||
    question.type === "multi_choice" ||
    question.type === "yes_no"
  ) {
    const options = question.type === "yes_no" ? [t("ff_yes"), t("ff_no")] : question.options;
    const counts = options.map((option, index) => {
      const n = values.filter((v) =>
        question.type === "yes_no"
          ? v === (index === 0)
          : Array.isArray(v)
            ? v.includes(option)
            : v === option,
      ).length;
      return { option, n };
    });
    const total = Math.max(1, responses.length);
    return (
      <View style={styles.bars}>
        {counts.map(({ option, n }) => (
          <View key={option} style={styles.bar}>
            <View style={styles.barHead}>
              <Txt variant="small" style={styles.flex}>
                {option}
              </Txt>
              <Txt variant="mono">{`${n} · ${Math.round((n / total) * 100)}%`}</Txt>
            </View>
            <View style={[styles.track, { backgroundColor: theme.border }]}>
              <View style={[styles.fill, { width: `${(n / total) * 100}%` }]} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (question.type === "number") {
    const numbers = values.filter((v): v is number => typeof v === "number");
    const avg = numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 0;
    const fmt = (n: number) =>
      new Intl.NumberFormat(locale === "pt" ? "pt-AO" : "en").format(Math.round(n));
    return (
      <Ledger
        cells={[
          { value: fmt(avg), label: t("res_avg", { v: "" }).trim(), accent: true },
          { value: numbers.length ? fmt(Math.min(...numbers)) : "—", label: "min" },
          { value: numbers.length ? fmt(Math.max(...numbers)) : "—", label: "max" },
        ]}
      />
    );
  }

  if (question.type === "photo") {
    const photos = values.flatMap((v) => (Array.isArray(v) ? v : []));
    return (
      <View style={styles.block}>
        <Overline>{t("res_photos", { n: photos.length })}</Overline>
        <PhotoStrip uris={photos.slice(0, 9)} />
      </View>
    );
  }

  // Texto e voz.
  const voices = values.filter(isVoiceAnswer);
  const texts = values.filter((v): v is string => typeof v === "string" && v.trim() !== "");
  return (
    <View style={styles.block}>
      {texts.map((text, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: respostas anónimas sem id próprio
        <View key={index} style={[styles.quote, { borderLeftColor: palette.teal }]}>
          <Txt variant="small">{text}</Txt>
        </View>
      ))}
      {voices.length ? <Overline>{t("res_voice", { n: voices.length })}</Overline> : null}
      {voices.map((voice) => (
        <VoicePlayer key={voice.voice} uri={voice.voice} seconds={voice.seconds} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  block: { gap: Spacing.two },
  code: { fontSize: 28, letterSpacing: 10, textAlign: "center", minHeight: 60 },
  bars: { gap: Spacing.three },
  bar: { gap: 6 },
  barHead: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  track: { height: 8, borderRadius: 4, overflow: "hidden" },
  fill: { height: 8, backgroundColor: palette.teal },
  quote: { borderLeftWidth: 3, paddingLeft: Spacing.three, paddingVertical: 2 },
});
