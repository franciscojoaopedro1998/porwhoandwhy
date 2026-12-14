import { palette } from "@pww/design-tokens";
import {
  answerErrors,
  estimatedMinutes,
  type FormAnswer,
  type FormQuestion,
  isVoiceAnswer,
  minSeconds,
} from "@pww/shared";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, ArrowRight, Check, ShieldAlert, X } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated, { FadeInRight, ZoomIn } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Fonts, ScreenGutter, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA } from "@/lib/format";
import { Button, IconButton, Input, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import { Ledger, Overline, Stamp, ThreadMark } from "@/ui/dossier";

import { PhotoAnswer, VoiceRecorder } from "./media";
import { useForms } from "./store";

const ATTENTION_ID = "__attention__";

const haptic = () => {
  if (Platform.OS !== "web") void Haptics.selectionAsync();
};

function hash(text: string) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/** Responder a um formulário pago: uma pergunta por ecrã, pergunta de atenção e tempo mínimo (ADR 0013). */
export function FormFillScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t, locale } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    getForm,
    verified,
    myResponseTo,
    submit,
    spotsLeft,
    progressOf,
    saveProgress,
    clearProgress,
  } = useForms();
  const form = id ? getForm(id) : undefined;
  const [step, setStep] = useState(-1); // -1 = apresentação
  const [answers, setAnswers] = useState<Record<string, FormAnswer>>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const startedAt = useRef(0);

  const words = t("ff_attention_words").split("|");
  const target = words[hash(form?.id ?? "") % words.length] ?? words[0] ?? "";

  /** Perguntas do formulário com a pergunta de atenção no meio. */
  const steps = useMemo<FormQuestion[]>(() => {
    if (!form) return [];
    const attention: FormQuestion = {
      id: ATTENTION_ID,
      type: "single_choice",
      title: t("ff_attention", { w: target }),
      required: true,
      options: words,
    };
    const list = [...form.questions];
    list.splice(Math.ceil(list.length / 2), 0, attention);
    return list;
  }, [form, t, target, words]);

  // Guarda o progresso enquanto responde: se sair da app, continua onde parou.
  const saveRef = useRef(saveProgress);
  saveRef.current = saveProgress;
  const formKey = form?.id;
  useEffect(() => {
    if (!formKey || step < 0 || done) return;
    const timer = setTimeout(
      () => saveRef.current(formKey, { answers, step, startedAt: startedAt.current }),
      400,
    );
    return () => clearTimeout(timer);
  }, [formKey, answers, step, done]);

  const exit = () => (router.canGoBack() ? router.back() : router.replace("/forms"));

  if (!form) {
    return <Gate onClose={exit} text="—" />;
  }

  const mine = myResponseTo(form.id);
  if (done || mine) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }]}>
        <View style={styles.center}>
          <Animated.View entering={ZoomIn.springify().damping(12)}>
            <Stamp
              label={mine && !done ? t(`resp_status_${mine.status}`) : t("ff_done_title")}
              tone="teal"
              solid
              tilt={-6}
            />
          </Animated.View>
          <Txt style={[styles.display, styles.textCenter, { color: theme.text }]}>
            {done ? t("ff_done_title") : t("ff_already")}
          </Txt>
          <Txt variant="body" color={theme.textSecondary} style={styles.textCenter}>
            {t("ff_done_body", { v: formatAOA(form.reward, locale) })}
          </Txt>
        </View>
        <View style={[styles.dock, { paddingBottom: insets.bottom + Spacing.three }]}>
          <Button label={t("ff_back")} full onPress={() => router.replace("/forms")} />
        </View>
      </SafeAreaView>
    );
  }

  if (form.owner === "me") return <Gate onClose={exit} text={t("ff_own")} />;
  if (form.status !== "published") return <Gate onClose={exit} text={t("ff_closed")} />;
  if (spotsLeft(form) < 1) return <Gate onClose={exit} text={t("ff_full")} />;

  if (!verified) {
    return (
      <Gate onClose={exit} text={t("ff_need_verify")}>
        <Button
          label={t("ff_verify")}
          icon={ArrowRight}
          full
          onPress={() => router.push("/verify")}
        />
      </Gate>
    );
  }

  const saved = progressOf(form.id);
  const question = step >= 0 ? steps[step] : undefined;
  const last = step === steps.length - 1;

  const next = () => {
    if (!question) return;
    const value = answers[question.id];
    if (question.id !== ATTENTION_ID) {
      const errors = answerErrors([question], answers);
      if (errors[question.id]) {
        setError(t("ff_required"));
        return;
      }
    } else if (value === undefined || value === null) {
      setError(t("ff_required"));
      return;
    }
    setError(null);
    if (!last) {
      setStep(step + 1);
      return;
    }
    if (answers[ATTENTION_ID] !== target) {
      setError(t("ff_attention_failed"));
      return;
    }
    const seconds = Math.round((Date.now() - startedAt.current) / 1000);
    if (seconds < minSeconds(form.questions.length)) {
      setError(t("ff_too_fast"));
      return;
    }
    const { [ATTENTION_ID]: _attention, ...clean } = answers;
    submit(form.id, clean, seconds);
    if (Platform.OS !== "web")
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setDone(true);
  };

  return (
    <SafeAreaView edges={["top"]} style={[styles.flex, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        <IconButton icon={X} label={t("fc_close")} onPress={exit} />
        <Txt variant="mono" style={styles.counter}>
          {step >= 0
            ? `${String(step + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`
            : form.code}
        </Txt>
        <Txt variant="bodyStrong">{formatAOA(form.reward, locale)}</Txt>
      </View>
      <View style={styles.progress}>
        {steps.map((q, index) => (
          <View
            key={q.id}
            style={[styles.segment, { backgroundColor: index <= step ? theme.text : theme.border }]}
          />
        ))}
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {step < 0 ? (
            <View style={styles.intro}>
              <Overline>{t("forms_by", { name: form.ownerName })}</Overline>
              <Txt style={[styles.display, { color: theme.text }]}>{form.title}</Txt>
              {form.description ? (
                <Txt variant="body" color={theme.textSecondary}>
                  {form.description}
                </Txt>
              ) : null}
              <Ledger
                cells={[
                  { value: formatAOA(form.reward, locale), label: t("pub_reward"), accent: true },
                  { value: form.questions.length, label: t("forms_questions", { n: "" }).trim() },
                  { value: `~${estimatedMinutes(form.questions)}`, label: "min" },
                ]}
              />
              <Txt variant="small" color={theme.textSecondary}>
                {t("ff_saved_hint")}
              </Txt>
              <View style={[styles.rule, { borderColor: theme.danger }]}>
                <ShieldAlert size={20} color={theme.danger} />
                <Txt variant="small" style={styles.flex}>
                  {t("ff_rule")}
                </Txt>
              </View>
            </View>
          ) : question ? (
            <Animated.View
              key={question.id}
              entering={FadeInRight.springify().damping(20)}
              style={styles.question}
            >
              {question.id === ATTENTION_ID ? <ThreadMark width={46} /> : null}
              <Txt style={[styles.display, { color: theme.text }]}>{question.title}</Txt>
              {question.help ? (
                <Txt variant="body" color={theme.textSecondary}>
                  {question.help}
                </Txt>
              ) : null}
              <AnswerInput
                question={question}
                value={answers[question.id]}
                onChange={(value) => {
                  setAnswers((prev) => ({ ...prev, [question.id]: value }));
                  if (error) setError(null);
                }}
              />
              {error ? (
                <Txt variant="smallStrong" color={theme.danger}>
                  {error}
                </Txt>
              ) : null}
            </Animated.View>
          ) : null}
        </ScrollView>

        <View
          style={[
            styles.dock,
            { paddingBottom: insets.bottom + Spacing.three, borderTopColor: theme.border },
          ]}
        >
          {step < 0 && saved ? (
            <View style={styles.resume}>
              <Button
                label={t("ff_resume", {
                  n: Math.min(saved.step + 1, steps.length),
                  total: steps.length,
                })}
                icon={ArrowRight}
                full
                onPress={() => {
                  startedAt.current = saved.startedAt || Date.now();
                  setAnswers(saved.answers);
                  setStep(Math.min(saved.step, steps.length - 1));
                }}
              />
              <Button
                label={t("ff_restart")}
                variant="secondary"
                full
                onPress={() => {
                  clearProgress(form.id);
                  setAnswers({});
                  startedAt.current = Date.now();
                  setStep(0);
                }}
              />
            </View>
          ) : step < 0 ? (
            <Button
              label={t("ff_start")}
              icon={ArrowRight}
              full
              onPress={() => {
                startedAt.current = Date.now();
                setStep(0);
              }}
            />
          ) : (
            <View style={styles.dockRow}>
              {step > 0 ? (
                <IconButton
                  icon={ArrowLeft}
                  label={t("action_back")}
                  size={52}
                  onPress={() => {
                    setError(null);
                    setStep(step - 1);
                  }}
                />
              ) : null}
              <Button
                label={last ? t("ff_send") : t("ff_next")}
                icon={last ? Check : ArrowRight}
                variant={last ? "teal" : "primary"}
                onPress={next}
                style={styles.flex}
              />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function AnswerInput({
  question,
  value,
  onChange,
}: {
  question: FormQuestion;
  value: FormAnswer | undefined;
  onChange: (value: FormAnswer) => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();

  if (question.type === "short_text" || question.type === "long_text") {
    // Pode escrever ou falar: com áudio gravado, o áudio é a resposta.
    if (isVoiceAnswer(value)) {
      return <VoiceRecorder value={value} onChange={(next) => onChange(next)} />;
    }
    return (
      <View style={styles.textOrVoice}>
        <Input
          value={typeof value === "string" ? value : ""}
          onChangeText={onChange}
          placeholder={t("ff_answer_ph")}
          multiline={question.type === "long_text"}
          maxLength={question.type === "short_text" ? 300 : 3000}
          style={styles.textAnswer}
          accessibilityLabel={question.title}
        />
        <View style={styles.or}>
          <View style={[styles.orLine, { backgroundColor: theme.border }]} />
          <Txt variant="caption" color={theme.muted}>
            {t("voice_or_type")}
          </Txt>
          <View style={[styles.orLine, { backgroundColor: theme.border }]} />
        </View>
        <VoiceRecorder value={undefined} onChange={(next) => onChange(next)} />
      </View>
    );
  }
  if (question.type === "photo") {
    return (
      <PhotoAnswer value={Array.isArray(value) ? value : []} onChange={(next) => onChange(next)} />
    );
  }
  if (question.type === "number") {
    return (
      <Input
        value={typeof value === "number" ? String(value) : ""}
        onChangeText={(text) => {
          const n = Number(text.replace(",", ".").replace(/[^\d.-]/g, ""));
          onChange(text.trim() === "" || !Number.isFinite(n) ? null : n);
        }}
        placeholder={t("ff_number_ph")}
        keyboardType="decimal-pad"
        autoFocus
        style={[styles.textAnswer, styles.numberAnswer]}
        accessibilityLabel={question.title}
      />
    );
  }

  const options =
    question.type === "yes_no"
      ? [
          { key: "yes", label: t("ff_yes"), value: true as FormAnswer },
          { key: "no", label: t("ff_no"), value: false as FormAnswer },
        ]
      : question.options.map((option) => ({
          key: option,
          label: option,
          value: option as FormAnswer,
        }));
  const multi = question.type === "multi_choice";

  return (
    <View style={styles.options}>
      {options.map((option, index) => {
        const selected = multi
          ? Array.isArray(value) && value.includes(option.label)
          : value === option.value;
        return (
          <Pressable
            key={option.key}
            onPress={() => {
              haptic();
              if (multi) {
                const list = Array.isArray(value) ? value : [];
                onChange(
                  list.includes(option.label)
                    ? list.filter((item) => item !== option.label)
                    : [...list, option.label],
                );
              } else onChange(option.value);
            }}
            accessibilityRole={multi ? "checkbox" : "radio"}
            accessibilityState={multi ? { checked: selected } : { selected }}
            style={({ pressed }) => [
              styles.option,
              {
                borderColor: selected ? theme.text : theme.border,
                backgroundColor: selected ? theme.text : theme.card,
              },
              pressed && styles.pressed,
            ]}
          >
            <Txt
              variant="mono"
              color={selected ? palette.teal : theme.muted}
              style={styles.optionKey}
            >
              {String.fromCharCode(65 + index)}
            </Txt>
            <Txt
              variant="bodyStrong"
              color={selected ? theme.background : theme.text}
              style={styles.flex}
            >
              {option.label}
            </Txt>
            {selected ? <Check size={18} color={palette.teal} strokeWidth={2.6} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function Gate({
  onClose,
  text,
  children,
}: {
  onClose: () => void;
  text: string;
  children?: React.ReactNode;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  return (
    <SafeAreaView edges={["top"]} style={[styles.flex, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        <IconButton icon={X} label={t("fc_close")} onPress={onClose} />
      </View>
      <View style={styles.center}>
        <BrandMark size={64} />
        <Txt variant="bodyStrong" style={styles.textCenter}>
          {text}
        </Txt>
      </View>
      {children ? (
        <View style={[styles.dock, { paddingBottom: insets.bottom + Spacing.three }]}>
          {children}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  textCenter: { textAlign: "center" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.four,
    padding: ScreenGutter,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
    minHeight: 52,
  },
  counter: { fontSize: 13, letterSpacing: 1 },
  progress: { flexDirection: "row", gap: 3, paddingHorizontal: ScreenGutter },
  segment: { flex: 1, height: 3 },
  body: { padding: ScreenGutter, paddingTop: Spacing.five, gap: Spacing.four },
  intro: { gap: Spacing.four },
  question: { gap: Spacing.four },
  display: { fontFamily: Fonts.heading, fontSize: 28, lineHeight: 33, letterSpacing: -0.8 },
  rule: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderRadius: 8,
  },
  textOrVoice: { gap: Spacing.three },
  or: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  orLine: { flex: 1, height: StyleSheet.hairlineWidth },
  textAnswer: { minHeight: 56, fontSize: 17 },
  numberAnswer: { fontFamily: Fonts.heading, fontSize: 28 },
  options: { gap: Spacing.two },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 60,
    paddingHorizontal: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 8,
  },
  optionKey: { width: 16, fontSize: 13 },
  dock: {
    paddingHorizontal: ScreenGutter,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  resume: { gap: Spacing.two },
  dockRow: { flexDirection: "row", gap: Spacing.three, alignItems: "center" },
});
