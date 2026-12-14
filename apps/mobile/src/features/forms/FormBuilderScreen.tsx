import { palette } from "@pww/design-tokens";
import {
  CHOICE_TYPES,
  estimatedMinutes,
  FORM_LONG_QUESTIONS,
  FORM_MAX_OPTIONS,
  FORM_MAX_QUESTIONS,
  FORM_RECOMMENDED_QUESTIONS,
  type FormQuestion,
  FormQuestion as FormQuestionSchema,
  forbiddenContent,
  QUESTION_TYPES,
  type QuestionType,
} from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  AlignLeft,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Camera,
  CircleDot,
  Hash,
  ListChecks,
  type LucideIcon,
  Plus,
  ToggleLeft,
  Trash2,
  Type,
  X,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Alert, AppState, Pressable, StyleSheet, Switch, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Button, IconButton, Input, Screen, Txt } from "@/ui";
import { ActionDock, DetailBar, DOCK_SPACE, Overline } from "@/ui/dossier";
import { AiPanel } from "./AiPanel";
import type { GeneratedDraft } from "./ai";
import { newQuestion, useForms } from "./store";

export const TYPE_ICON: Record<QuestionType, LucideIcon> = {
  short_text: Type,
  long_text: AlignLeft,
  single_choice: CircleDot,
  multi_choice: ListChecks,
  number: Hash,
  yes_no: ToggleLeft,
  photo: Camera,
};

/** Editor de formulário: título, descrição e perguntas flexíveis. Grava o rascunho a cada alteração. */
export function FormBuilderScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ id: string }>();
  const { getForm, saveDraft, ready } = useForms();
  const routeId = params.id && params.id !== "new" ? params.id : undefined;
  const [formId, setFormId] = useState<string | undefined>(routeId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<FormQuestion[]>([newQuestion("single_choice")]);
  const [showErrors, setShowErrors] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [fromAi, setFromAi] = useState(false);
  const hydrated = useRef(!routeId);
  const latest = useRef({ title, description, questions, formId });
  latest.current = { title, description, questions, formId };
  // saveDraft muda a cada gravação; a ref evita que o auto-guardar se dispare a si próprio.
  const saveRef = useRef(saveDraft);
  saveRef.current = saveDraft;

  // Carregar o rascunho só depois de o armazenamento estar lido.
  useEffect(() => {
    if (hydrated.current || !ready || !routeId) return;
    hydrated.current = true;
    const form = getForm(routeId);
    if (form) {
      setTitle(form.title);
      setDescription(form.description);
      setQuestions(form.questions.length ? form.questions : [newQuestion("short_text")]);
    }
  }, [ready, routeId, getForm]);

  // Grava sozinho (rascunho), meio segundo depois da última alteração.
  useEffect(() => {
    if (!hydrated.current || !ready) return;
    if (!title.trim() && questions.every((q) => !q.title.trim())) return;
    const timer = setTimeout(() => {
      const id = saveRef.current({ title, description, questions }, formId);
      if (!formId) setFormId(id);
      setSavedAt(Date.now());
    }, 500);
    return () => clearTimeout(timer);
  }, [title, description, questions, formId, ready]);

  // Ao sair do ecrã ou mandar a app para segundo plano, grava já (não espera pelo meio segundo).
  useEffect(() => {
    const flush = () => {
      const draft = latest.current;
      if (!hydrated.current) return;
      if (!draft.title.trim() && draft.questions.every((q) => !q.title.trim())) return;
      const id = saveRef.current(
        { title: draft.title, description: draft.description, questions: draft.questions },
        draft.formId,
      );
      latest.current.formId = id;
    };
    const subscription = AppState.addEventListener("change", (status) => {
      if (status !== "active") flush();
    });
    return () => {
      subscription.remove();
      flush();
    };
  }, []);

  const applyAi = (form: GeneratedDraft) => {
    const apply = () => {
      setTitle(form.title);
      setDescription(form.description);
      setQuestions(form.questions);
      setFromAi(true);
      setShowErrors(false);
    };
    const hasContent = title.trim() || questions.some((q) => q.title.trim());
    if (!hasContent) return apply();
    Alert.alert(t("ai_replace_title"), t("ai_replace_body"), [
      { text: t("fc_cancel"), style: "cancel" },
      { text: t("ai_replace"), style: "destructive", onPress: apply },
    ]);
  };

  const patch = (id: string, change: Partial<FormQuestion>) =>
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...change } : q)));

  const move = (index: number, delta: -1 | 1) =>
    setQuestions((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target] as FormQuestion, next[index] as FormQuestion];
      return next;
    });

  const changeType = (q: FormQuestion, type: QuestionType) => {
    const choice = CHOICE_TYPES.includes(type);
    patch(q.id, {
      type,
      options: choice ? (q.options.length >= 2 ? q.options : ["", ""]) : [],
    });
  };

  const invalid = (q: FormQuestion) =>
    !FormQuestionSchema.safeParse({ ...q, options: q.options.map((o) => o.trim()) }).success;
  const titleOk = title.trim().length >= 3;
  const forbidden = forbiddenContent([
    title,
    description,
    ...questions.flatMap((q) => [q.title, q.help ?? "", ...q.options]),
  ]);
  const allOk =
    titleOk && questions.length > 0 && questions.every((q) => !invalid(q)) && !forbidden;

  const next = () => {
    setShowErrors(true);
    if (!allOk) return;
    const cleaned = questions.map((q) => ({ ...q, options: q.options.map((o) => o.trim()) }));
    const id = saveDraft(
      { title: title.trim(), description: description.trim(), questions: cleaned },
      formId,
    );
    setFormId(id);
    router.push({ pathname: "/form/publish/[id]", params: { id } });
  };

  return (
    <View style={styles.flex}>
      <Screen bottom="stack" contentStyle={{ paddingBottom: DOCK_SPACE + Spacing.five }}>
        <DetailBar
          onBack={() => router.back()}
          backLabel={t("action_back")}
          reference={`${t("forms_questions", { n: questions.length })} · ${t("forms_minutes", { n: estimatedMinutes(questions) })}`}
        />

        <AiPanel onResult={applyAi} />

        {fromAi ? (
          <View style={[styles.warn, { borderLeftColor: palette.teal }]}>
            <Txt variant="small">{t("ai_review")}</Txt>
          </View>
        ) : null}

        <View style={styles.head}>
          {savedAt ? (
            <Txt variant="caption" color={theme.muted}>
              {t("fb_saved")}
            </Txt>
          ) : null}
          <Input
            value={title}
            onChangeText={setTitle}
            placeholder={t("fb_title_ph")}
            maxLength={160}
            multiline
            style={[styles.titleInput, showErrors && !titleOk && { borderColor: theme.danger }]}
            accessibilityLabel={t("fb_title")}
          />
          <Input
            value={description}
            onChangeText={setDescription}
            placeholder={t("fb_description_ph")}
            maxLength={1000}
            multiline
            accessibilityLabel={t("fb_description")}
          />
        </View>

        {questions.length > FORM_RECOMMENDED_QUESTIONS ? (
          <View style={[styles.warn, { borderLeftColor: palette.teal }]}>
            <Txt variant="small">{t("fb_long_warning", { n: questions.length })}</Txt>
            {questions.length > FORM_LONG_QUESTIONS ? (
              <Txt variant="smallStrong">{t("fb_long_min")}</Txt>
            ) : null}
          </View>
        ) : null}

        {questions.map((q, index) => (
          <View
            key={q.id}
            style={[
              styles.card,
              {
                borderColor: showErrors && invalid(q) ? theme.danger : theme.text,
                backgroundColor: theme.card,
              },
            ]}
          >
            <View style={styles.cardHead}>
              <Txt variant="mono" color={palette.teal} style={styles.index}>
                {String(index + 1).padStart(2, "0")}
              </Txt>
              <Overline>{t(`qt_${q.type}`)}</Overline>
              <View style={styles.flex} />
              <IconButton
                icon={ArrowUp}
                label={t("fb_move_up")}
                size={36}
                onPress={() => move(index, -1)}
              />
              <IconButton
                icon={ArrowDown}
                label={t("fb_move_down")}
                size={36}
                onPress={() => move(index, 1)}
              />
              <IconButton
                icon={Trash2}
                label={t("fb_delete")}
                size={36}
                onPress={() => setQuestions((prev) => prev.filter((item) => item.id !== q.id))}
              />
            </View>

            <Input
              value={q.title}
              onChangeText={(value) => patch(q.id, { title: value })}
              placeholder={t("fb_question_ph")}
              maxLength={300}
              multiline
              style={styles.questionInput}
              accessibilityLabel={t("fb_question_ph")}
            />

            <View style={styles.types}>
              {QUESTION_TYPES.map((type) => {
                const Icon = TYPE_ICON[type];
                const active = q.type === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => changeType(q, type)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={t(`qt_${type}`)}
                    style={[
                      styles.type,
                      {
                        borderColor: active ? theme.text : theme.border,
                        backgroundColor: active ? theme.text : "transparent",
                      },
                    ]}
                  >
                    <Icon size={16} color={active ? theme.background : theme.text} />
                  </Pressable>
                );
              })}
            </View>

            {CHOICE_TYPES.includes(q.type) ? (
              <View style={styles.options}>
                {q.options.map((option, position) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: opções não têm id; os campos são controlados
                  <View key={`${q.id}-${position}`} style={styles.optionRow}>
                    <View
                      style={[
                        q.type === "single_choice" ? styles.radio : styles.check,
                        { borderColor: theme.muted },
                      ]}
                    />
                    <Input
                      value={option}
                      onChangeText={(value) =>
                        patch(q.id, {
                          options: q.options.map((o, i) => (i === position ? value : o)),
                        })
                      }
                      placeholder={t("fb_option_ph", { n: position + 1 })}
                      maxLength={120}
                      style={styles.flex}
                      accessibilityLabel={t("fb_option_ph", { n: position + 1 })}
                    />
                    {q.options.length > 2 ? (
                      <IconButton
                        icon={X}
                        label={t("fc_witness_remove")}
                        size={36}
                        onPress={() =>
                          patch(q.id, { options: q.options.filter((_, i) => i !== position) })
                        }
                      />
                    ) : null}
                  </View>
                ))}
                {q.options.length < FORM_MAX_OPTIONS ? (
                  <Pressable
                    onPress={() => patch(q.id, { options: [...q.options, ""] })}
                    accessibilityRole="button"
                    style={styles.addOption}
                  >
                    <Plus size={16} color={theme.text} />
                    <Txt variant="smallStrong">{t("fb_add_option")}</Txt>
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            <View style={[styles.requiredRow, { borderTopColor: theme.border }]}>
              <Txt variant="small" style={styles.flex}>
                {t("fb_required")}
              </Txt>
              <Switch
                value={q.required}
                onValueChange={(required) => patch(q.id, { required })}
                trackColor={{ true: palette.teal, false: theme.border }}
                accessibilityLabel={t("fb_required")}
              />
            </View>
          </View>
        ))}

        {questions.length < FORM_MAX_QUESTIONS ? (
          <View style={styles.addBlock}>
            <Overline>{t("fb_add")}</Overline>
            <View style={styles.addGrid}>
              {QUESTION_TYPES.map((type) => {
                const Icon = TYPE_ICON[type];
                return (
                  <Pressable
                    key={type}
                    onPress={() => setQuestions((prev) => [...prev, newQuestion(type)])}
                    accessibilityRole="button"
                    accessibilityLabel={`${t("fb_add")}: ${t(`qt_${type}`)}`}
                    style={({ pressed }) => [
                      styles.addType,
                      { borderColor: theme.text },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Icon size={18} color={theme.text} />
                    <Txt variant="smallStrong" numberOfLines={1}>
                      {t(`qt_${type}`)}
                    </Txt>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {showErrors && !allOk ? (
          <Txt variant="smallStrong" color={theme.danger}>
            {forbidden ? t("fb_forbidden") : t("fb_fix")}
          </Txt>
        ) : null}
      </Screen>

      <ActionDock>
        <Button label={t("fb_to_publish")} icon={ArrowRight} full onPress={next} />
      </ActionDock>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  head: { gap: Spacing.two },
  titleInput: { fontFamily: Fonts.heading, fontSize: 22, minHeight: 64 },
  warn: { borderLeftWidth: 3, paddingLeft: Spacing.three, paddingVertical: Spacing.one },
  card: { borderWidth: 1.5, borderRadius: 8, padding: Spacing.three, gap: Spacing.three },
  cardHead: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  index: { fontSize: 12 },
  questionInput: { minHeight: 52, fontSize: 16 },
  types: { flexDirection: "row", gap: 6 },
  type: {
    flex: 1,
    minHeight: 40,
    borderWidth: 1.5,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  options: { gap: Spacing.two },
  optionRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5 },
  check: { width: 18, height: 18, borderRadius: 3, borderWidth: 1.5 },
  addOption: { flexDirection: "row", alignItems: "center", gap: Spacing.two, minHeight: 44 },
  requiredRow: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.two,
  },
  addBlock: { gap: Spacing.two },
  addGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  addType: {
    width: "48%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    minHeight: 52,
    paddingHorizontal: Spacing.three,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 8,
  },
});
