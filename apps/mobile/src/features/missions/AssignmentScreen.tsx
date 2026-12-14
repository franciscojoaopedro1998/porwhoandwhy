import { palette } from "@pww/design-tokens";
import {
  answerErrors,
  assignmentProgress,
  type FormAnswer,
  missionDays,
  missionPayout,
  todayInLuanda,
} from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, Send, Undo2 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { AnswerInput, AnswerValue } from "@/features/forms";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatRelative, formatShortDate } from "@/lib/format";
import { Button, Input, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  ActionDock,
  DetailBar,
  DOCK_SPACE,
  Masthead,
  Numbered,
  Overline,
  SectionRule,
  Stamp,
} from "@/ui/dossier";

import { useOrgMissions } from "./store";
import { ASSIGNMENT_TONE } from "./TrackMissionScreen";

/**
 * Correspondência (ADR 0014): o dossiê de uma vaga. Quem aceitou preenche e envia as entregas;
 * a empresa revê, aprova (liberta o pagamento) ou pede alterações com nota.
 */
export function AssignmentScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getAssignment, getMission, saveAnswers, transition } = useOrgMissions();
  const assignment = id ? getAssignment(id) : undefined;
  const mission = assignment ? getMission(assignment.missionId) : undefined;
  const [answers, setAnswers] = useState<Record<string, FormAnswer>>(assignment?.answers ?? {});
  const [showErrors, setShowErrors] = useState(false);
  const [note, setNote] = useState("");
  const [requesting, setRequesting] = useState(false);
  const dirty = useRef(false);
  const saveRef = useRef(saveAnswers);
  saveRef.current = saveAnswers;

  // O armazenamento pode chegar depois da primeira pintura.
  const loadedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!assignment || loadedFor.current === assignment.id) return;
    loadedFor.current = assignment.id;
    setAnswers(assignment.answers);
  }, [assignment]);

  // Grava as entregas sozinho enquanto quem aceitou preenche.
  const assignmentId = assignment?.id;
  useEffect(() => {
    if (!assignmentId || !dirty.current) return;
    const timer = setTimeout(() => saveRef.current(assignmentId, answers), 400);
    return () => clearTimeout(timer);
  }, [answers, assignmentId]);
  const latest = useRef(answers);
  latest.current = answers;
  useEffect(
    () => () => {
      if (assignmentId && dirty.current) saveRef.current(assignmentId, latest.current);
    },
    [assignmentId],
  );

  if (!assignment || !mission) {
    return (
      <Screen bottom="stack">
        <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
        <View style={styles.missing}>
          <BrandMark size={56} />
        </View>
      </Screen>
    );
  }

  const owner = mission.owner === "me" && !assignment.mine;
  const editable =
    assignment.mine &&
    (assignment.status === "in_progress" || assignment.status === "changes_requested");
  const { perSlot } = missionPayout(mission.budget, mission.slots);
  const missing = Object.keys(answerErrors(mission.deliverables, answers)).length;
  const progress = assignmentProgress(mission.deliverables, answers);
  const left = missionDays(todayInLuanda(), mission.endsOn) - 1;

  const submit = () => {
    setShowErrors(true);
    if (missing > 0) return;
    saveAnswers(assignment.id, answers);
    dirty.current = false;
    transition(assignment.id, "submitted");
  };

  return (
    <View style={styles.flex}>
      <Screen bottom="stack" contentStyle={{ paddingBottom: DOCK_SPACE + Spacing.six }}>
        <DetailBar
          onBack={() => router.back()}
          backLabel={t("action_back")}
          reference={t("as_kicker", { ref: mission.ref })}
        />

        <View style={styles.head}>
          <View style={[styles.number, { borderColor: theme.text }]}>
            <Txt style={[styles.numberText, { color: theme.text }]}>{assignment.slot}</Txt>
          </View>
          <View style={styles.flex}>
            <Overline>{owner ? assignment.assignee : mission.organization}</Overline>
            <Txt variant="bodyStrong">{t("as_title", { n: assignment.slot })}</Txt>
          </View>
          <Stamp
            label={t(`as_status_${assignment.status}`)}
            tone={ASSIGNMENT_TONE[assignment.status]}
            solid={assignment.status === "approved"}
            tilt={-4}
          />
        </View>

        <Masthead
          title={mission.title}
          subtitle={`${t("as_due", { date: formatShortDate(`${mission.endsOn}T12:00:00Z`, locale) })} · ${
            left >= 0 ? t("as_days_left", { n: left }) : t("as_overdue")
          } · ${formatAOA(perSlot, locale)}`}
        />

        <View style={[styles.track, { backgroundColor: theme.border }]}>
          <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
        <Txt variant="caption" color={theme.muted}>
          {`${t("tr_progress", { p: Math.round(progress * 100) })}${editable ? ` · ${t("as_saved")}` : ""}`}
        </Txt>

        {assignment.status === "changes_requested" && assignment.note ? (
          <View style={[styles.note, { borderColor: theme.danger }]}>
            <Txt variant="smallStrong" color={theme.danger}>
              {t("as_changes")}
            </Txt>
            <Txt variant="body">{assignment.note}</Txt>
          </View>
        ) : null}

        {assignment.status === "submitted" && assignment.mine ? (
          <View style={[styles.note, { borderColor: palette.teal }]}>
            <Txt variant="small">{t("as_sent")}</Txt>
          </View>
        ) : null}

        {mission.requirements.length > 0 && assignment.mine ? (
          <View style={styles.block}>
            <SectionRule index={1} title={t("as_requirements")} />
            <Numbered items={mission.requirements} />
          </View>
        ) : null}

        <View style={styles.block}>
          <SectionRule
            index={assignment.mine && mission.requirements.length > 0 ? 2 : 1}
            title={t("as_answers")}
          />
          {mission.deliverables.map((q, index) => {
            const error = showErrors && answerErrors([q], answers)[q.id];
            return (
              <View key={q.id} style={[styles.deliverable, { borderBottomColor: theme.border }]}>
                <View style={styles.deliverableHead}>
                  <Txt variant="mono" color={palette.teal} style={styles.index}>
                    {String(index + 1).padStart(2, "0")}
                  </Txt>
                  <Txt variant="bodyStrong" style={styles.flex}>
                    {q.title}
                    {q.required ? " *" : ""}
                  </Txt>
                </View>
                {editable ? (
                  <AnswerInput
                    question={q}
                    value={answers[q.id]}
                    onChange={(value) => {
                      dirty.current = true;
                      setAnswers((prev) => ({ ...prev, [q.id]: value }));
                    }}
                  />
                ) : (
                  <AnswerValue type={q.type} value={answers[q.id]} />
                )}
                {error ? (
                  <Txt variant="smallStrong" color={theme.danger}>
                    {t("ff_required")}
                  </Txt>
                ) : null}
              </View>
            );
          })}
        </View>

        {owner && requesting ? (
          <View style={styles.block}>
            <Input
              value={note}
              onChangeText={setNote}
              placeholder={t("as_note_ph")}
              multiline
              maxLength={1000}
              style={styles.noteInput}
            />
          </View>
        ) : null}

        <View style={styles.block}>
          <SectionRule index={3} title={t("as_history")} />
          {[...assignment.history].reverse().map((event) => (
            <View key={`${event.status}-${event.at}`} style={styles.event}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: event.status === "approved" ? palette.teal : theme.text },
                ]}
              />
              <View style={styles.flex}>
                <Txt variant="smallStrong">
                  {event.note === "auto" ? t("as_auto") : t(`as_status_${event.status}`)}
                </Txt>
                {event.note && event.note !== "auto" ? (
                  <Txt variant="small" color={theme.textSecondary}>
                    {event.note}
                  </Txt>
                ) : null}
                {event.status === "approved" ? (
                  <Txt variant="caption" color={theme.muted}>
                    {t("as_paid", { v: formatAOA(perSlot, locale) })}
                  </Txt>
                ) : null}
              </View>
              <Txt variant="caption" color={theme.muted}>
                {formatRelative(event.at, locale)}
              </Txt>
            </View>
          ))}
        </View>

        {showErrors && missing > 0 && editable ? (
          <Txt variant="smallStrong" color={theme.danger}>
            {t("as_incomplete", { n: missing })}
          </Txt>
        ) : null}
      </Screen>

      {editable ? (
        <ActionDock>
          <Button label={t("as_submit")} icon={Send} variant="teal" full onPress={submit} />
        </ActionDock>
      ) : owner && assignment.status === "submitted" ? (
        <ActionDock>
          {requesting ? (
            <View style={styles.dock}>
              <Button
                label={t("fc_cancel")}
                variant="secondary"
                onPress={() => setRequesting(false)}
                style={styles.flex}
              />
              <Button
                label={t("as_send_note")}
                icon={Undo2}
                disabled={note.trim().length < 5}
                onPress={() => {
                  transition(assignment.id, "changes_requested", note.trim());
                  setRequesting(false);
                  setNote("");
                }}
                style={styles.flex}
              />
            </View>
          ) : (
            <View style={styles.dock}>
              <Button
                label={t("as_request")}
                variant="secondary"
                onPress={() => setRequesting(true)}
                style={styles.flex}
              />
              <Button
                label={t("as_approve", { v: formatAOA(perSlot, locale) })}
                icon={Check}
                variant="teal"
                onPress={() => transition(assignment.id, "approved")}
                style={styles.flex}
              />
            </View>
          )}
        </ActionDock>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  missing: { alignItems: "center", paddingVertical: Spacing.six },
  head: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
  number: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: { fontFamily: Fonts.heading, fontSize: 24 },
  track: { height: 6, borderRadius: 3, overflow: "hidden" },
  fill: { height: 6, backgroundColor: palette.teal },
  note: { borderWidth: 1, borderRadius: 8, padding: Spacing.three, gap: Spacing.one },
  block: { gap: Spacing.two },
  deliverable: {
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  deliverableHead: { flexDirection: "row", gap: Spacing.three },
  index: { fontSize: 12, marginTop: 3 },
  noteInput: { minHeight: 96 },
  event: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.three },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  dock: { flexDirection: "row", gap: Spacing.three },
});
