import { palette } from "@pww/design-tokens";
import { estimatedMinutes, formBudget } from "@pww/shared";
import { useRouter } from "expo-router";
import { ChevronRight, KeyRound } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatRelative } from "@/lib/format";
import { Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  BrandCallout,
  DetailBar,
  Masthead,
  Overline,
  Stamp,
  Stub,
  UnderlineTabs,
} from "@/ui/dossier";

import { type PaidForm, useForms } from "./store";

type Tab = "available" | "mine" | "answered";

const FORM_TONE = { draft: "muted", published: "teal", closed: "ink" } as const;
const RESPONSE_TONE = { pending: "light", approved: "teal", rejected: "muted" } as const;

/** Formulários pagos: responder (e receber), os meus (criar e rever) e o que já respondi. */
export function FormsHomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { forms, responses, myResponseTo, responsesOf, spotsLeft, progressOf } = useForms();
  const [tab, setTab] = useState<Tab>("available");

  const available = forms.filter(
    (f) => f.owner === "other" && f.status === "published" && !myResponseTo(f.id),
  );
  const mine = forms.filter((f) => f.owner === "me");
  const answered = responses.filter((r) => r.mine);
  const resumeDraft = mine.find((f) => f.status === "draft");
  const resumeFill = available.find((f) => progressOf(f.id));

  return (
    <Screen bottom="stack">
      <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
      <Masthead
        overline={t("forms_kicker")}
        title={t("forms_title")}
        subtitle={t("forms_subtitle")}
      />

      <BrandCallout
        overline={t("forms_new_hint")}
        title={t("forms_new_question")}
        hint={t("forms_new")}
        onPress={() => router.push({ pathname: "/form/edit/[id]", params: { id: "new" } })}
      />

      {resumeDraft || resumeFill ? (
        <View style={styles.resume}>
          {resumeFill ? (
            <ResumeRow
              label={t("forms_continue_fill")}
              title={resumeFill.title}
              onPress={() => router.push({ pathname: "/f/[id]", params: { id: resumeFill.id } })}
            />
          ) : null}
          {resumeDraft ? (
            <ResumeRow
              label={t("forms_continue_draft")}
              title={resumeDraft.title || "—"}
              onPress={() =>
                router.push({ pathname: "/form/edit/[id]", params: { id: resumeDraft.id } })
              }
            />
          ) : null}
        </View>
      ) : null}

      <UnderlineTabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "available", label: `${t("forms_tab_available")} ${available.length}` },
          { value: "mine", label: `${t("forms_tab_mine")} ${mine.length}` },
          { value: "answered", label: `${t("forms_tab_answered")} ${answered.length}` },
        ]}
      />

      {tab === "available" ? (
        available.length === 0 ? (
          <Empty text={t("forms_empty_available")} />
        ) : (
          <View style={styles.list}>
            {available.map((form) => (
              <FormTicket
                key={form.id}
                form={form}
                right={
                  <Txt style={[styles.reward, { color: theme.text }]}>
                    {formatAOA(form.reward, locale)}
                  </Txt>
                }
                meta={[
                  t("forms_questions", { n: form.questions.length }),
                  t("forms_minutes", { n: estimatedMinutes(form.questions) }),
                  t("forms_spots", { n: spotsLeft(form) }),
                ]}
                stub={t("forms_by", { name: form.ownerName })}
                onPress={() => router.push({ pathname: "/f/[id]", params: { id: form.id } })}
              />
            ))}
          </View>
        )
      ) : null}

      {tab === "mine" ? (
        mine.length === 0 ? (
          <Empty text={t("forms_empty_mine")} />
        ) : (
          <View style={styles.list}>
            {mine.map((form) => {
              const list = responsesOf(form.id);
              const pending = list.filter((r) => r.status === "pending").length;
              const max = formBudget(form.budget, form.reward).maxResponses;
              return (
                <FormTicket
                  key={form.id}
                  form={form}
                  right={
                    <Stamp
                      label={t(`forms_status_${form.status}`)}
                      tone={FORM_TONE[form.status]}
                      solid={form.status === "published"}
                      tilt={-3}
                    />
                  }
                  meta={[
                    t("forms_questions", { n: form.questions.length }),
                    form.status === "draft"
                      ? formatRelative(form.createdAt, locale)
                      : t("forms_responses_count", { n: list.length, max }),
                    pending > 0 ? t("forms_pending_review", { n: pending }) : "",
                  ]}
                  stub={form.status === "draft" ? form.code : `porwhowhy.ao/f/${form.code}`}
                  onPress={() =>
                    form.status === "draft"
                      ? router.push({ pathname: "/form/edit/[id]", params: { id: form.id } })
                      : router.push({ pathname: "/form/[id]", params: { id: form.id } })
                  }
                />
              );
            })}
          </View>
        )
      ) : null}

      {tab === "answered" ? (
        answered.length === 0 ? (
          <Empty text={t("forms_empty_answered")} />
        ) : (
          <View style={[styles.rows, { borderTopColor: theme.text }]}>
            {answered.map((response) => {
              const form = forms.find((f) => f.id === response.formId);
              return (
                <View key={response.id} style={[styles.row, { borderBottomColor: theme.border }]}>
                  <View style={styles.flex}>
                    <Overline>{formatRelative(response.submittedAt, locale)}</Overline>
                    <Txt variant="bodyStrong" numberOfLines={2}>
                      {form?.title ?? "—"}
                    </Txt>
                  </View>
                  <View style={styles.rowRight}>
                    <Txt variant="bodyStrong">{form ? formatAOA(form.reward, locale) : "—"}</Txt>
                    <Stamp
                      label={t(`resp_status_${response.status}`)}
                      tone={RESPONSE_TONE[response.status]}
                      solid={response.status === "approved"}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )
      ) : null}

      <Pressable
        onPress={() => router.push("/results")}
        accessibilityRole="button"
        style={({ pressed }) => [styles.codeLink, pressed && styles.pressed]}
      >
        <KeyRound size={18} color={theme.text} />
        <Txt variant="smallStrong" style={styles.flex}>
          {t("res_have_code")}
        </Txt>
        <ChevronRight size={18} color={theme.muted} />
      </Pressable>
    </Screen>
  );
}

function ResumeRow({
  label,
  title,
  onPress,
}: {
  label: string;
  title: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.resumeRow,
        { borderLeftColor: palette.teal, backgroundColor: theme.card },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.flex}>
        <Overline>{label}</Overline>
        <Txt variant="bodyStrong" numberOfLines={1}>
          {title}
        </Txt>
      </View>
      <ChevronRight size={18} color={theme.text} />
    </Pressable>
  );
}

function FormTicket({
  form,
  right,
  meta,
  stub,
  onPress,
}: {
  form: PaidForm;
  right: React.ReactNode;
  meta: string[];
  stub: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={form.title || form.code}
      style={({ pressed }) => [
        styles.ticket,
        { borderColor: theme.text, backgroundColor: theme.card },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.ticketHead}>
        <Overline numberOfLines={1}>{meta.filter(Boolean).join(" · ")}</Overline>
        {right}
      </View>
      <Txt style={[styles.title, { color: theme.text }]} numberOfLines={3}>
        {form.title || "—"}
      </Txt>
      {form.description ? (
        <Txt variant="small" color={theme.textSecondary} numberOfLines={2}>
          {form.description}
        </Txt>
      ) : null}
      <Stub left={stub} top />
    </Pressable>
  );
}

function Empty({ text }: { text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.empty}>
      <BrandMark size={48} />
      <Txt variant="small" color={theme.textSecondary} style={styles.center}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  pressed: { opacity: 0.75 },
  list: { gap: Spacing.three },
  ticket: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  ticketHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  title: { fontFamily: Fonts.heading, fontSize: 19, lineHeight: 24, letterSpacing: -0.4 },
  reward: { fontFamily: Fonts.heading, fontSize: 18, color: palette.obsidian },
  rows: { borderTopWidth: 2 },
  row: {
    flexDirection: "row",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowRight: { alignItems: "flex-end", gap: Spacing.two },
  resume: { gap: Spacing.two },
  resumeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 56,
    paddingHorizontal: Spacing.three,
    borderLeftWidth: 3,
    borderRadius: 6,
  },
  codeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    minHeight: 52,
    marginTop: Spacing.three,
  },
  empty: { alignItems: "center", gap: Spacing.three, paddingVertical: Spacing.five },
});
