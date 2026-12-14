import { palette } from "@pww/design-tokens";
import {
  autoApproveAt,
  FORM_REJECTION_ALERT,
  type FormAnswer,
  formBudget,
  formRefund,
  isVoiceAnswer,
  minSeconds,
  type QuestionType,
} from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, Lock, RefreshCw, Share2, X } from "lucide-react-native";
import { useState } from "react";
import { Alert, Pressable, Share, StyleSheet, Switch, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatRelative } from "@/lib/format";
import { Button, Chip, IconButton, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import { DetailBar, Ledger, Masthead, Overline, SectionRule, Stamp } from "@/ui/dossier";

import { PhotoStrip, VoicePlayer } from "./media";
import { type FormResponse, useForms } from "./store";

const REASONS = ["nonsense", "attention", "too_fast", "duplicate"] as const;
const TONE = { pending: "light", approved: "teal", rejected: "muted" } as const;

function inHours(iso: string, locale: "pt" | "en") {
  const hours = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 3_600_000));
  return locale === "pt" ? `em ${hours} h` : `in ${hours} h`;
}

/** Gestão do formulário publicado: totais, partilha, fecho e revisão das respostas em 72 h. */
export function FormManageScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getForm, responsesOf, decide, close, setShare } = useForms();
  const form = id ? getForm(id) : undefined;
  const [open, setOpen] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);

  if (!form) {
    return (
      <Screen bottom="stack">
        <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
        <View style={styles.missing}>
          <BrandMark size={56} />
        </View>
      </Screen>
    );
  }

  const list = responsesOf(form.id);
  const approved = list.filter((r) => r.status === "approved").length;
  const rejected = list.filter((r) => r.status === "rejected").length;
  const pending = list.filter((r) => r.status === "pending").length;
  const { maxResponses } = formBudget(form.budget, form.reward);
  const money = formRefund(form.budget, form.reward, approved);
  const decided = approved + rejected;
  const alert = decided >= 3 && rejected / decided > FORM_REJECTION_ALERT;
  const link = `https://porwhowhy.ao/f/${form.code}`;
  const tooFast = minSeconds(form.questions.length);

  const share = () =>
    void Share.share({
      message: t("pub_share_msg", {
        v: formatAOA(form.reward, locale),
        title: form.title,
        link,
      }),
    });

  const confirmClose = () =>
    Alert.alert(t("fm_close"), t("fm_close_confirm"), [
      { text: t("fc_cancel"), style: "cancel" },
      { text: t("fm_close"), style: "destructive", onPress: () => close(form.id) },
    ]);

  return (
    <Screen bottom="stack">
      <DetailBar
        onBack={() => router.back()}
        backLabel={t("action_back")}
        reference={form.code}
        right={<IconButton icon={Share2} label={t("pub_share")} onPress={share} />}
      />
      <Masthead
        overline={`${t(`forms_status_${form.status}`)} · ${t("forms_reward", { v: formatAOA(form.reward, locale) })}`}
        title={form.title}
      />

      <Ledger
        cells={[
          { value: `${approved}/${maxResponses}`, label: t("fm_approved"), accent: true },
          { value: pending, label: t("fm_pending") },
          { value: rejected, label: t("fm_rejected") },
        ]}
      />
      <Ledger
        cells={[
          { value: formatAOA(money.paid, locale), label: t("fm_spent") },
          { value: formatAOA(money.fee, locale), label: t("pub_fee") },
          { value: formatAOA(money.refund, locale), label: t("fm_refund") },
        ]}
      />

      {alert ? (
        <View style={[styles.alert, { borderColor: theme.danger }]}>
          <Txt variant="smallStrong" color={theme.danger}>
            {t("fm_rejection_alert")}
          </Txt>
        </View>
      ) : null}

      {form.status === "published" ? (
        <View style={styles.actions}>
          <Button label={t("pub_share")} icon={Share2} onPress={share} style={styles.flex} />
          <Button
            label={t("fm_close")}
            variant="secondary"
            onPress={confirmClose}
            style={styles.flex}
          />
        </View>
      ) : null}

      {form.status === "closed" ? (
        <SharePanel
          code={form.share?.code}
          onToggle={(on) => setShare(form.id, on)}
          onRegenerate={() =>
            Alert.alert(t("share_new_code"), t("share_new_confirm"), [
              { text: t("fc_cancel"), style: "cancel" },
              { text: t("share_new_code"), onPress: () => setShare(form.id, true) },
            ])
          }
          onSend={(code) =>
            void Share.share({
              message: t("share_msg", {
                title: form.title,
                link: `https://porwhowhy.ao/r/${form.code}`,
                form: form.code,
                code,
              }),
            })
          }
        />
      ) : form.status === "published" ? (
        <Txt variant="caption" color={theme.muted}>
          {t("share_needs_closed")}
        </Txt>
      ) : null}

      <View style={styles.block}>
        <SectionRule
          index={1}
          title={t("forms_responses_count", { n: list.length, max: maxResponses })}
        />
        {list.map((response) => (
          <ResponseRow
            key={response.id}
            response={response}
            expanded={open === response.id}
            rejecting={rejecting === response.id}
            fast={response.seconds < tooFast}
            onToggle={() => setOpen(open === response.id ? null : response.id)}
            onApprove={() => decide(response.id, "approved")}
            onReject={() => setRejecting(response.id)}
            onReason={(reason) => {
              decide(response.id, "rejected", reason);
              setRejecting(null);
            }}
            onCancelReject={() => setRejecting(null)}
            render={(questionId) => {
              const q = form.questions.find((item) => item.id === questionId);
              return q ? { title: q.title, type: q.type, value: response.answers[q.id] } : null;
            }}
            questionIds={form.questions.map((q) => q.id)}
            autoIn={inHours(autoApproveAt(response.submittedAt), locale)}
          />
        ))}
      </View>
    </Screen>
  );
}

export function formatAnswer(value: FormAnswer | undefined, t: ReturnType<typeof useI18n>["t"]) {
  if (value === undefined || value === null || value === "") return "—";
  if (isVoiceAnswer(value)) return value.transcript || t("voice_saved", { s: value.seconds });
  if (typeof value === "boolean") return value ? t("ff_yes") : t("ff_no");
  if (Array.isArray(value)) return value.join(", ") || "—";
  return String(value);
}

/** Uma resposta: áudio com leitor, fotos em miniatura, o resto em texto. */
export function AnswerValue({
  type,
  value,
}: {
  type: QuestionType;
  value: FormAnswer | undefined;
}) {
  const { t } = useI18n();
  if (isVoiceAnswer(value)) return <VoicePlayer uri={value.voice} seconds={value.seconds} />;
  if (type === "photo") {
    return Array.isArray(value) && value.length > 0 ? (
      <PhotoStrip uris={value} />
    ) : (
      <Txt variant="bodyStrong">—</Txt>
    );
  }
  return <Txt variant="bodyStrong">{formatAnswer(value, t)}</Txt>;
}

function ResponseRow({
  response,
  expanded,
  rejecting,
  fast,
  onToggle,
  onApprove,
  onReject,
  onReason,
  onCancelReject,
  render,
  questionIds,
  autoIn,
}: {
  response: FormResponse;
  expanded: boolean;
  rejecting: boolean;
  fast: boolean;
  onToggle: () => void;
  onApprove: () => void;
  onReject: () => void;
  onReason: (reason: string) => void;
  onCancelReject: () => void;
  render: (
    questionId: string,
  ) => { title: string; type: QuestionType; value: FormAnswer | undefined } | null;
  questionIds: string[];
  autoIn: string;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  return (
    <View style={[styles.response, { borderBottomColor: theme.border }]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={styles.responseHead}
      >
        <View style={styles.flex}>
          <Overline>
            {[
              formatRelative(response.submittedAt, locale),
              fast
                ? t("fm_fast", { s: response.seconds })
                : t("fm_seconds", { s: response.seconds }),
            ].join(" · ")}
          </Overline>
          <Txt variant="bodyStrong">{response.respondent}</Txt>
          {response.status === "pending" ? (
            <Txt variant="caption" color={theme.muted}>
              {t("fm_auto_in", { when: autoIn })}
            </Txt>
          ) : response.reason ? (
            <Txt variant="caption" color={theme.muted}>
              {response.reason === "auto"
                ? t("fm_auto")
                : t(`reason_${response.reason}` as "reason_nonsense")}
            </Txt>
          ) : null}
        </View>
        <Stamp
          label={t(`resp_status_${response.status}`)}
          tone={TONE[response.status]}
          solid={response.status === "approved"}
        />
      </Pressable>

      {expanded ? (
        <View style={styles.answers}>
          {questionIds.map((questionId, index) => {
            const row = render(questionId);
            return row ? (
              <View key={questionId} style={styles.answer}>
                <Txt variant="mono" color={palette.teal} style={styles.index}>
                  {String(index + 1).padStart(2, "0")}
                </Txt>
                <View style={styles.flex}>
                  <Txt variant="small" color={theme.textSecondary}>
                    {row.title}
                  </Txt>
                  <AnswerValue type={row.type} value={row.value} />
                </View>
              </View>
            ) : null;
          })}
        </View>
      ) : null}

      {response.status === "pending" && !rejecting ? (
        <View style={styles.decide}>
          <Button
            label={t("fm_approve")}
            icon={Check}
            size="sm"
            onPress={onApprove}
            style={styles.flex}
          />
          <Button
            label={t("fm_reject")}
            icon={X}
            size="sm"
            variant="secondary"
            onPress={onReject}
            style={styles.flex}
          />
        </View>
      ) : null}

      {rejecting ? (
        <View style={styles.reasons}>
          <Txt variant="smallStrong">{t("fm_reason_title")}</Txt>
          <View style={styles.chips}>
            {REASONS.map((reason) => (
              <Chip key={reason} label={t(`reason_${reason}`)} onPress={() => onReason(reason)} />
            ))}
            <Chip label={t("fc_cancel")} onPress={onCancelReject} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  missing: { alignItems: "center", paddingVertical: Spacing.six },
  alert: { borderWidth: 1, borderRadius: 8, padding: Spacing.three },
  actions: { flexDirection: "row", gap: Spacing.two },
  block: { gap: Spacing.one },
  response: {
    paddingVertical: Spacing.three,
    gap: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  responseHead: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
  answers: { gap: Spacing.two },
  answer: { flexDirection: "row", gap: Spacing.three },
  index: { fontSize: 11, width: 20, marginTop: 2 },
  decide: { flexDirection: "row", gap: Spacing.two },
  reasons: { gap: Spacing.two },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  share: { borderRadius: 12, borderWidth: 1, padding: Spacing.three, gap: Spacing.three },
  shareHead: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  digits: { flexDirection: "row", gap: 6 },
  digit: {
    flex: 1,
    height: 56,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  digitText: { fontFamily: Fonts.heading, fontSize: 28, color: palette.white },
});

function SharePanel({
  code,
  onToggle,
  onRegenerate,
  onSend,
}: {
  code: string | undefined;
  onToggle: (on: boolean) => void;
  onRegenerate: () => void;
  onSend: (code: string) => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  return (
    <View style={[styles.share, { backgroundColor: theme.panel, borderColor: theme.panelBorder }]}>
      <View style={styles.shareHead}>
        <Lock size={18} color={palette.teal} />
        <Txt variant="bodyStrong" color={palette.white} style={styles.flex}>
          {t("share_title")}
        </Txt>
        <Switch
          value={Boolean(code)}
          onValueChange={onToggle}
          trackColor={{ true: palette.teal, false: "rgba(255,255,255,0.25)" }}
          accessibilityLabel={code ? t("share_off") : t("share_on")}
        />
      </View>
      <Txt variant="small" color="rgba(255,255,255,0.7)">
        {t("share_hint")}
      </Txt>
      {code ? (
        <>
          <Overline color="rgba(255,255,255,0.6)">{t("share_code")}</Overline>
          <View style={styles.digits}>
            {code.split("").map((digit, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: dígitos repetem-se; a posição é a identidade
              <View key={index} style={styles.digit}>
                <Txt style={styles.digitText}>{digit}</Txt>
              </View>
            ))}
          </View>
          <View style={styles.actions}>
            <Button
              label={t("share_send")}
              icon={Share2}
              variant="teal"
              onPress={() => onSend(code)}
              style={styles.flex}
            />
            <IconButton icon={RefreshCw} label={t("share_new_code")} onPress={onRegenerate} />
          </View>
        </>
      ) : null}
    </View>
  );
}
