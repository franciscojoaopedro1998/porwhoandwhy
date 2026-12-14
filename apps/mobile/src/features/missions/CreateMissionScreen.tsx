import { palette } from "@pww/design-tokens";
import {
  addDays,
  DISCOVERY_CATEGORIES,
  FormQuestion as FormQuestionSchema,
  MISSION_AUDIENCES,
  MISSION_MAX_DELIVERABLES,
  MISSION_MAX_REQUIREMENTS,
  MISSION_MAX_SLOTS,
  MISSION_MIN_PER_SLOT,
  type MissionIssue,
  missionBudgetFor,
  missionDays,
  missionIssues,
  missionPayout,
  todayInLuanda,
} from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, ArrowRight, Minus, Plus, ShieldCheck, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  AppState,
  Pressable,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { newQuestion } from "@/features/forms/store";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatShortDate } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Button, Chip, Field, IconButton, Input, Screen, Txt } from "@/ui";
import { ActionDock, DetailBar, DOCK_SPACE, Masthead, Overline } from "@/ui/dossier";

import { DeliverableCard } from "./components/DeliverableCard";
import { emptyMission, type OrgMission, useOrgMissions } from "./store";

const STEPS = 5;
const REGIONS = ["Luanda", "Benguela", "Huíla", "Huambo", "Malanje", "Cabinda", "Uíge", "Namibe"];
const DURATIONS = [3, 7, 14, 30];
const SUGGESTIONS = [
  ["sug_d_photo", "photo"],
  ["sug_d_location", "short_text"],
  ["sug_d_price", "number"],
  ["sug_d_contact_ok", "yes_no"],
  ["sug_d_report", "long_text"],
] as const;

/** Em que passo se corrige cada problema. */
const ISSUE_STEP: Record<MissionIssue, number> = {
  title: 0,
  objective: 0,
  region: 0,
  forbidden: 0,
  deliverables: 2,
  start_past: 3,
  end_before_start: 3,
  too_long: 3,
  per_slot_min: 4,
};

const digits = (text: string) => {
  const value = Number.parseInt(text.replace(/\D/g, ""), 10);
  return Number.isFinite(value) ? value : 0;
};

function nextMonday(today: string) {
  const day = new Date(`${today}T00:00:00Z`).getUTCDay();
  return addDays(today, (8 - day) % 7 || 7);
}

type Draft = Omit<OrgMission, "id">;

/**
 * Criar missão (ADR 0014), em 5 passos com o polegar: pedido, quem e quantos, entregas, prazo e pagamento.
 * O rascunho grava-se sozinho (e logo ao sair). Publicar só depois de pagar (demonstração).
 */
export function CreateMissionScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string }>();
  const { ready, getMission, saveDraft, publish } = useOrgMissions();
  const routeId = params.id && params.id !== "new" ? params.id : undefined;
  const organization = session?.organization || session?.user.name || "";

  const [missionId, setMissionId] = useState(routeId);
  const [draft, setDraft] = useState<Draft>(() => emptyMission(organization));
  const [step, setStep] = useState(0);
  const [perSlotInput, setPerSlotInput] = useState(0);
  const [requirement, setRequirement] = useState("");
  const [customDays, setCustomDays] = useState("");
  const [showIssues, setShowIssues] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const hydrated = useRef(!routeId);
  const scroll = useRef<ScrollViewInstance>(null);
  const saveRef = useRef(saveDraft);
  saveRef.current = saveDraft;
  const latest = useRef({ draft, missionId, dirty: false });
  latest.current = { ...latest.current, draft, missionId };

  useEffect(() => {
    if (hydrated.current || !ready || !routeId) return;
    hydrated.current = true;
    const found = getMission(routeId);
    if (found) {
      const { id: _id, ...rest } = found;
      setDraft(rest);
      setPerSlotInput(missionPayout(found.budget, found.slots).perSlot);
    }
  }, [ready, routeId, getMission]);

  // Gravar sozinho meio segundo depois da última alteração…
  useEffect(() => {
    if (!hydrated.current || !ready || !latest.current.dirty) return;
    const timer = setTimeout(() => {
      const id = saveRef.current(draft, missionId);
      if (!missionId) setMissionId(id);
      latest.current.missionId = id;
      setSavedAt(Date.now());
    }, 500);
    return () => clearTimeout(timer);
  }, [draft, missionId, ready]);

  // …e logo ao sair do ecrã ou mandar a app para segundo plano.
  useEffect(() => {
    const flush = () => {
      if (!hydrated.current || !latest.current.dirty) return;
      latest.current.missionId = saveRef.current(latest.current.draft, latest.current.missionId);
    };
    const subscription = AppState.addEventListener("change", (status) => {
      if (status !== "active") flush();
    });
    return () => {
      subscription.remove();
      flush();
    };
  }, []);

  const update = (change: Partial<Draft>) => {
    latest.current.dirty = true;
    setDraft((prev) => ({ ...prev, ...change }));
  };

  const today = todayInLuanda();
  const days = missionDays(draft.startsOn, draft.endsOn);
  const payout = missionPayout(draft.budget, draft.slots);
  const min = MISSION_MIN_PER_SLOT[draft.audience];
  const issues = missionIssues({ ...draft, id: missionId ?? "new" }, today);
  const invalidDeliverable = (q: (typeof draft.deliverables)[number]) =>
    !FormQuestionSchema.safeParse({ ...q, options: q.options.map((o) => o.trim()) }).success;
  const deliverablesOk = draft.deliverables.every((q) => !invalidDeliverable(q));

  const setSlots = (slots: number) => {
    const value = Math.max(1, Math.min(MISSION_MAX_SLOTS, slots));
    update(
      draft.paymentMode === "per_slot"
        ? { slots: value, budget: missionBudgetFor(value, perSlotInput) }
        : { slots: value },
    );
  };

  const go = (target: number) => {
    setStep(Math.max(0, Math.min(STEPS - 1, target)));
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const pay = () => {
    setShowIssues(true);
    if (issues.length > 0 || !deliverablesOk) {
      const first = issues[0];
      go(first ? ISSUE_STEP[first] : 2);
      return;
    }
    const cleaned = draft.deliverables.map((q) => ({
      ...q,
      options: q.options.map((o) => o.trim()),
    }));
    const id = saveDraft({ ...draft, deliverables: cleaned }, missionId);
    Alert.alert(t("mc_pay", { v: formatAOA(draft.budget, locale) }), t("pub_demo"), [
      { text: t("fc_cancel"), style: "cancel" },
      {
        text: t("id_confirm"),
        onPress: () => {
          latest.current.dirty = false;
          publish(id);
          router.replace({ pathname: "/mission/[id]", params: { id } });
        },
      },
    ]);
  };

  const issueText = (issue: MissionIssue) =>
    issue === "per_slot_min"
      ? t("iss_per_slot_min", { v: formatAOA(min, locale) })
      : t(`iss_${issue}`);
  const stepIssues = issues.filter((issue) => ISSUE_STEP[issue] === step);
  const titles = [t("mc_s1"), t("mc_s2"), t("mc_s3"), t("mc_s4"), t("mc_s5")];

  return (
    <View style={styles.flex}>
      <Screen
        bottom="stack"
        scrollRef={scroll}
        contentStyle={{ paddingBottom: DOCK_SPACE + Spacing.six }}
      >
        <DetailBar
          onBack={() => router.back()}
          backLabel={t("action_back")}
          reference={draft.ref}
        />

        <View style={styles.progress}>
          {titles.map((title, index) => (
            <Pressable
              key={title}
              onPress={() => go(index)}
              accessibilityRole="tab"
              accessibilityState={{ selected: index === step }}
              accessibilityLabel={title}
              style={styles.segmentHit}
            >
              <View
                style={[
                  styles.segment,
                  { backgroundColor: index <= step ? theme.text : theme.border },
                ]}
              />
            </Pressable>
          ))}
        </View>

        <Masthead
          overline={`${t("mc_step", { n: step + 1, total: STEPS })}${savedAt ? ` · ${t("mc_saved")}` : ""}`}
          title={titles[step] ?? ""}
        />

        {step === 0 ? (
          <View style={styles.block}>
            <Field label={t("mc_title")}>
              <Input
                value={draft.title}
                onChangeText={(title) => update({ title })}
                placeholder={t("mc_title_ph")}
                maxLength={160}
                multiline
                style={styles.titleInput}
              />
            </Field>
            <Field label={t("mc_objective")}>
              <Input
                value={draft.objective}
                onChangeText={(objective) => update({ objective })}
                placeholder={t("mc_objective_ph")}
                maxLength={2000}
                multiline
                style={styles.objective}
              />
            </Field>
            <Overline>{t("mc_category")}</Overline>
            <View style={styles.chips}>
              {DISCOVERY_CATEGORIES.map((category) => (
                <Chip
                  key={category}
                  label={categoryLabel(t, category)}
                  active={draft.category === category}
                  onPress={() => update({ category })}
                />
              ))}
            </View>
            <Overline>{t("mc_mode")}</Overline>
            <Segment
              value={draft.fieldwork ? "field" : "remote"}
              options={[
                { value: "field", label: t("mc_field") },
                { value: "remote", label: t("mc_remote") },
              ]}
              onChange={(mode) => update({ fieldwork: mode === "field" })}
            />
            <Field label={t("mc_region")} optional={!draft.fieldwork}>
              <Input
                value={draft.region}
                onChangeText={(region) => update({ region })}
                placeholder={t("mc_region_ph")}
                maxLength={80}
              />
            </Field>
            <View style={styles.chips}>
              {REGIONS.map((region) => (
                <Chip
                  key={region}
                  label={region}
                  active={draft.region === region}
                  onPress={() => update({ region })}
                />
              ))}
            </View>
          </View>
        ) : null}

        {step === 1 ? (
          <View style={styles.block}>
            <Overline>{t("mc_audience")}</Overline>
            {MISSION_AUDIENCES.map((audience) => {
              const active = draft.audience === audience;
              return (
                <Pressable
                  key={audience}
                  onPress={() => update({ audience })}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.audience,
                    {
                      borderColor: active ? theme.text : theme.border,
                      backgroundColor: active ? theme.text : theme.card,
                    },
                  ]}
                >
                  <View style={styles.flex}>
                    <Txt variant="bodyStrong" color={active ? theme.background : theme.text}>
                      {t(`aud_${audience}`)}
                    </Txt>
                    <Txt variant="caption" color={active ? theme.background : theme.muted}>
                      {`${t(`aud_${audience}_hint`)} · ${t("mc_min", { v: formatAOA(MISSION_MIN_PER_SLOT[audience], locale) })}`}
                    </Txt>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      { borderColor: active ? palette.teal : theme.muted },
                      active && { backgroundColor: palette.teal },
                    ]}
                  />
                </Pressable>
              );
            })}

            <Overline>{t("mc_slots")}</Overline>
            <View style={styles.stepper}>
              <IconButton
                icon={Minus}
                label={t("mc_slots_dec")}
                size={52}
                onPress={() => setSlots(draft.slots - 1)}
              />
              <Input
                value={String(draft.slots)}
                onChangeText={(text) => setSlots(digits(text))}
                keyboardType="number-pad"
                maxLength={3}
                style={styles.slotsInput}
                accessibilityLabel={t("mc_slots")}
              />
              <IconButton
                icon={Plus}
                label={t("mc_slots_inc")}
                size={52}
                onPress={() => setSlots(draft.slots + 1)}
              />
            </View>
            <Txt variant="caption" color={theme.muted}>
              {t("mc_slots_hint")}
            </Txt>

            <Overline>{t("mc_requirements")}</Overline>
            {draft.requirements.map((item, index) => (
              <View key={item} style={styles.requirement}>
                <Txt variant="mono" color={palette.teal}>
                  {String(index + 1).padStart(2, "0")}
                </Txt>
                <Txt variant="body" style={styles.flex}>
                  {item}
                </Txt>
                <IconButton
                  icon={X}
                  label={t("mc_remove")}
                  size={36}
                  onPress={() =>
                    update({ requirements: draft.requirements.filter((r) => r !== item) })
                  }
                />
              </View>
            ))}
            {draft.requirements.length < MISSION_MAX_REQUIREMENTS ? (
              <View style={styles.addRow}>
                <Input
                  value={requirement}
                  onChangeText={setRequirement}
                  placeholder={t("mc_requirement_ph")}
                  maxLength={160}
                  style={styles.flex}
                  onSubmitEditing={() => {
                    const value = requirement.trim();
                    if (value.length >= 2 && !draft.requirements.includes(value)) {
                      update({ requirements: [...draft.requirements, value] });
                    }
                    setRequirement("");
                  }}
                />
                <Button
                  label={t("mc_add")}
                  size="sm"
                  disabled={requirement.trim().length < 2}
                  onPress={() => {
                    const value = requirement.trim();
                    if (!draft.requirements.includes(value)) {
                      update({ requirements: [...draft.requirements, value] });
                    }
                    setRequirement("");
                  }}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.block}>
            <Txt variant="small" color={theme.textSecondary}>
              {t("mc_deliverables_hint")}
            </Txt>
            {draft.deliverables.map((q, index) => (
              <DeliverableCard
                key={q.id}
                index={index}
                value={q}
                invalid={showIssues && invalidDeliverable(q)}
                onChange={(change) =>
                  update({
                    deliverables: draft.deliverables.map((item) =>
                      item.id === q.id ? { ...item, ...change } : item,
                    ),
                  })
                }
                onRemove={() =>
                  update({ deliverables: draft.deliverables.filter((item) => item.id !== q.id) })
                }
              />
            ))}
            {draft.deliverables.length < MISSION_MAX_DELIVERABLES ? (
              <>
                <Button
                  label={t("mc_add_deliverable")}
                  icon={Plus}
                  variant="secondary"
                  full
                  onPress={() =>
                    update({ deliverables: [...draft.deliverables, newQuestion("long_text")] })
                  }
                />
                <Overline>{t("mc_suggestions")}</Overline>
                <View style={styles.chips}>
                  {SUGGESTIONS.filter(
                    ([key]) => !draft.deliverables.some((q) => q.title === t(key)),
                  ).map(([key, type]) => (
                    <Chip
                      key={key}
                      label={t(key)}
                      icon={Plus}
                      onPress={() =>
                        update({
                          deliverables: [
                            ...draft.deliverables,
                            { ...newQuestion(type), title: t(key) },
                          ],
                        })
                      }
                    />
                  ))}
                </View>
              </>
            ) : null}
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.block}>
            <Overline>{t("mc_start")}</Overline>
            <View style={styles.chips}>
              {[
                [t("mc_today"), today],
                [t("mc_tomorrow"), addDays(today, 1)],
                [t("mc_next_monday"), nextMonday(today)],
              ].map(([label, date]) => (
                <Chip
                  key={label}
                  label={`${label} · ${formatShortDate(`${date}T12:00:00Z`, locale)}`}
                  active={draft.startsOn === date}
                  onPress={() =>
                    update({
                      startsOn: date as string,
                      endsOn: addDays(date as string, Math.max(days, 1) - 1),
                    })
                  }
                />
              ))}
            </View>
            <Overline>{t("mc_duration")}</Overline>
            <View style={styles.chips}>
              {DURATIONS.map((n) => (
                <Chip
                  key={n}
                  label={t("mc_days", { n })}
                  active={days === n}
                  onPress={() => {
                    setCustomDays("");
                    update({ endsOn: addDays(draft.startsOn, n - 1) });
                  }}
                />
              ))}
            </View>
            <Field label={t("mc_custom_days")}>
              <Input
                value={customDays}
                onChangeText={(text) => {
                  setCustomDays(text.replace(/\D/g, ""));
                  const n = digits(text);
                  if (n >= 1) update({ endsOn: addDays(draft.startsOn, n - 1) });
                }}
                keyboardType="number-pad"
                maxLength={3}
              />
            </Field>
            <View style={[styles.period, { borderColor: theme.text }]}>
              <Overline>{t("md_period")}</Overline>
              <Txt style={[styles.periodText, { color: theme.text }]}>
                {t("mc_period", {
                  from: formatShortDate(`${draft.startsOn}T12:00:00Z`, locale),
                  to: formatShortDate(`${draft.endsOn}T12:00:00Z`, locale),
                  n: days,
                })}
              </Txt>
            </View>
          </View>
        ) : null}

        {step === 4 ? (
          <View style={styles.block}>
            <Overline>{t("mc_pay_mode")}</Overline>
            <Segment
              value={draft.paymentMode}
              options={[
                { value: "total", label: t("mc_pay_total") },
                { value: "per_slot", label: t("mc_pay_per_slot") },
              ]}
              onChange={(paymentMode) => {
                setPerSlotInput(payout.perSlot);
                update({ paymentMode });
              }}
            />
            {draft.paymentMode === "total" ? (
              <Field label={t("mc_total")} hint={t("mc_min", { v: formatAOA(min, locale) })}>
                <Input
                  value={draft.budget ? String(draft.budget) : ""}
                  onChangeText={(text) => update({ budget: digits(text) })}
                  keyboardType="number-pad"
                  maxLength={10}
                  style={styles.money}
                />
              </Field>
            ) : (
              <Field label={t("mc_per_slot")} hint={t("mc_min", { v: formatAOA(min, locale) })}>
                <Input
                  value={perSlotInput ? String(perSlotInput) : ""}
                  onChangeText={(text) => {
                    const each = digits(text);
                    setPerSlotInput(each);
                    update({ budget: missionBudgetFor(draft.slots, each) });
                  }}
                  keyboardType="number-pad"
                  maxLength={9}
                  style={styles.money}
                />
              </Field>
            )}

            <View
              style={[
                styles.receipt,
                { backgroundColor: theme.panel, borderColor: theme.panelBorder },
              ]}
            >
              <Overline color="rgba(255,255,255,0.6)">{t("mission_budget")}</Overline>
              <Txt style={styles.big} numberOfLines={1} adjustsFontSizeToFit>
                {formatAOA(payout.perSlot, locale)}
              </Txt>
              <View style={styles.dashed} />
              <Line
                label={t("mc_receipt_line", {
                  n: draft.slots,
                  v: formatAOA(payout.perSlot, locale),
                })}
                value={formatAOA(payout.perSlot * draft.slots, locale)}
              />
              <Line label={t("pub_fee")} value={formatAOA(payout.fee, locale)} />
              {payout.leftover > 0 ? (
                <Line label={t("pub_leftover")} value={formatAOA(payout.leftover, locale)} />
              ) : null}
              <Line label={t("pub_total")} value={formatAOA(payout.total, locale)} strong />
            </View>

            <View style={[styles.summary, { borderColor: theme.border }]}>
              <SummaryRow label={t("mc_title")} value={draft.title || "—"} />
              <SummaryRow label={t("mc_audience")} value={t(`aud_${draft.audience}`)} />
              <SummaryRow label={t("tr_slots")} value={String(draft.slots)} />
              <SummaryRow
                label={t("md_period")}
                value={t("mc_period", {
                  from: formatShortDate(`${draft.startsOn}T12:00:00Z`, locale),
                  to: formatShortDate(`${draft.endsOn}T12:00:00Z`, locale),
                  n: days,
                })}
              />
              <SummaryRow label={t("as_answers")} value={String(draft.deliverables.length)} />
            </View>

            {showIssues && issues.length > 0 ? (
              <View style={styles.issues}>
                <Txt variant="smallStrong" color={theme.danger}>
                  {t("mc_fix")}
                </Txt>
                {issues.map((issue) => (
                  <Pressable
                    key={issue}
                    onPress={() => go(ISSUE_STEP[issue])}
                    accessibilityRole="link"
                  >
                    <Txt variant="small" color={theme.danger}>
                      {`· ${issueText(issue)}`}
                    </Txt>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={[styles.demo, { borderLeftColor: palette.teal }]}>
              <Txt variant="small" color={theme.textSecondary}>
                {t("pub_demo")}
              </Txt>
            </View>
          </View>
        ) : null}

        {showIssues && step < 4 && stepIssues.length > 0 ? (
          <View style={styles.issues}>
            {stepIssues.map((issue) => (
              <Txt key={issue} variant="smallStrong" color={theme.danger}>
                {issueText(issue)}
              </Txt>
            ))}
          </View>
        ) : null}
      </Screen>

      <ActionDock>
        <View style={styles.dock}>
          {step > 0 ? (
            <IconButton
              icon={ArrowLeft}
              label={t("action_back")}
              size={52}
              onPress={() => go(step - 1)}
            />
          ) : null}
          {step < STEPS - 1 ? (
            <Button
              label={step === STEPS - 2 ? t("mc_review") : t("mc_next")}
              icon={ArrowRight}
              onPress={() => {
                setShowIssues(true);
                go(step + 1);
              }}
              style={styles.flex}
            />
          ) : (
            <Button
              label={t("mc_pay", { v: formatAOA(draft.budget, locale) })}
              icon={ShieldCheck}
              variant="teal"
              onPress={pay}
              style={styles.flex}
            />
          )}
        </View>
      </ActionDock>
    </View>
  );
}

function Segment<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.segmentBox, { borderColor: theme.text }]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[styles.segmentOption, active && { backgroundColor: theme.text }]}
          >
            <Txt variant="bodyStrong" color={active ? theme.background : theme.text}>
              {option.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.line}>
      <Txt variant="small" color="rgba(255,255,255,0.7)" style={styles.flex}>
        {label}
      </Txt>
      <Txt variant={strong ? "bodyStrong" : "small"} color={palette.white}>
        {value}
      </Txt>
    </View>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.summaryRow, { borderBottomColor: theme.border }]}>
      <Txt variant="caption" color={theme.muted} style={styles.summaryLabel}>
        {label}
      </Txt>
      <Txt variant="smallStrong" style={styles.flex}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  progress: { flexDirection: "row", gap: 4 },
  segmentHit: { flex: 1, paddingVertical: 10 },
  segment: { height: 4, borderRadius: 2 },
  block: { gap: Spacing.three },
  titleInput: { fontFamily: Fonts.heading, fontSize: 20, minHeight: 60 },
  objective: { minHeight: 120 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  segmentBox: { flexDirection: "row", borderWidth: 1.5, borderRadius: 8, overflow: "hidden" },
  segmentOption: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center" },
  audience: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 64,
    padding: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 8,
  },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2 },
  stepper: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
  slotsInput: {
    flex: 1,
    fontFamily: Fonts.heading,
    fontSize: 32,
    textAlign: "center",
    minHeight: 60,
  },
  requirement: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
  addRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  period: { borderWidth: 1.5, borderRadius: 8, padding: Spacing.three, gap: Spacing.one },
  periodText: { fontFamily: Fonts.heading, fontSize: 20 },
  money: { fontFamily: Fonts.heading, fontSize: 22, minHeight: 56 },
  receipt: { borderRadius: 12, borderWidth: 1, padding: Spacing.four, gap: Spacing.two },
  big: {
    fontFamily: Fonts.heading,
    fontSize: 48,
    lineHeight: 54,
    letterSpacing: -1.5,
    color: palette.white,
  },
  dashed: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderTopColor: "rgba(255,255,255,0.25)",
    marginVertical: Spacing.two,
  },
  line: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  summary: { borderTopWidth: 2, borderTopColor: palette.obsidian },
  summaryRow: {
    flexDirection: "row",
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  summaryLabel: { width: 96 },
  issues: { gap: Spacing.one },
  demo: { borderLeftWidth: 3, paddingLeft: Spacing.three, paddingVertical: Spacing.one },
  dock: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
});
