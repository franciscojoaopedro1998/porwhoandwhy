import { palette } from "@pww/design-tokens";
import { assignmentProgress, missionDays, missionPayout } from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronRight, Pencil } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatRelative, formatShortDate } from "@/lib/format";
import { Button, IconButton, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import { DetailBar, Ledger, Masthead, Overline, SectionRule, Stamp } from "@/ui/dossier";

import { type Assignment, useOrgMissions } from "./store";

export const ASSIGNMENT_TONE = {
  in_progress: "light",
  submitted: "ink",
  changes_requested: "muted",
  approved: "teal",
} as const;

/** A empresa acompanha a missão: vagas, correspondências, progresso de cada uma e o dinheiro. */
export function TrackMissionScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMission, assignmentsOf, close } = useOrgMissions();
  const mission = id ? getMission(id) : undefined;

  if (!mission) {
    return (
      <Screen bottom="stack">
        <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
        <View style={styles.missing}>
          <BrandMark size={56} />
        </View>
      </Screen>
    );
  }

  const list = assignmentsOf(mission.id);
  const bySlot = new Map(list.map((a) => [a.slot, a]));
  const { perSlot } = missionPayout(mission.budget, mission.slots);
  const approved = list.filter((a) => a.status === "approved").length;
  const submitted = list.filter((a) => a.status === "submitted").length;
  const free = Math.max(0, mission.slots - list.length - (mission.seedTaken ?? 0));

  const confirmClose = () =>
    Alert.alert(t("tr_close"), t("tr_close_confirm"), [
      { text: t("fc_cancel"), style: "cancel" },
      { text: t("tr_close"), style: "destructive", onPress: () => close(mission.id) },
    ]);

  return (
    <Screen bottom="stack">
      <DetailBar
        onBack={() => router.back()}
        backLabel={t("action_back")}
        reference={mission.ref}
        right={
          mission.status === "draft" ? (
            <IconButton
              icon={Pencil}
              label={t("om_status_draft")}
              onPress={() =>
                router.push({ pathname: "/mission/edit/[id]", params: { id: mission.id } })
              }
            />
          ) : undefined
        }
      />
      <Masthead
        overline={`${t(`om_status_${mission.status}`)} · ${t("mc_period", {
          from: formatShortDate(`${mission.startsOn}T12:00:00Z`, locale),
          to: formatShortDate(`${mission.endsOn}T12:00:00Z`, locale),
          n: missionDays(mission.startsOn, mission.endsOn),
        })}`}
        title={mission.title}
        subtitle={t("tr_title")}
      />

      <Ledger
        cells={[
          { value: `${list.length}/${mission.slots}`, label: t("tr_accepted") },
          { value: submitted, label: t("tr_submitted"), accent: submitted > 0 },
          { value: approved, label: t("tr_approved") },
        ]}
      />
      <Ledger
        cells={[
          { value: formatAOA(perSlot, locale), label: t("mission_budget") },
          { value: formatAOA(perSlot * approved, locale), label: t("tr_paid") },
          { value: free, label: t("tr_free") },
        ]}
      />

      {/* Cada vaga é uma casa: cheia (aceite), a preto (enviada), teal (aprovada), vazia (livre). */}
      <View style={styles.grid} accessibilityLabel={t("tr_slots")}>
        {Array.from({ length: Math.min(mission.slots, 60) }, (_, i) => i + 1).map((slot) => {
          const a = bySlot.get(slot);
          const seeded = !a && slot <= (mission.seedTaken ?? 0);
          const fill = a
            ? a.status === "approved"
              ? palette.teal
              : a.status === "submitted"
                ? theme.text
                : theme.muted
            : seeded
              ? theme.border
              : "transparent";
          return (
            <View
              key={slot}
              style={[styles.cell, { borderColor: theme.text, backgroundColor: fill }]}
            >
              <Txt
                variant="mono"
                style={styles.cellText}
                color={a && a.status !== "in_progress" ? theme.background : theme.text}
              >
                {slot}
              </Txt>
            </View>
          );
        })}
      </View>

      {mission.status === "published" ? (
        <Button label={t("tr_close")} variant="secondary" onPress={confirmClose} />
      ) : null}

      <View style={styles.block}>
        <SectionRule
          index={1}
          title={t("om_slots_line", { taken: list.length, total: mission.slots })}
        />
        {list.length === 0 ? (
          <Txt variant="small" color={theme.textSecondary}>
            {t("tr_free_slot")}
          </Txt>
        ) : (
          list.map((assignment) => (
            <AssignmentRow
              key={assignment.id}
              assignment={assignment}
              progress={assignmentProgress(mission.deliverables, assignment.answers)}
              onOpen={() => router.push({ pathname: "/a/[id]", params: { id: assignment.id } })}
            />
          ))
        )}
      </View>
    </Screen>
  );
}

function AssignmentRow({
  assignment,
  progress,
  onOpen,
}: {
  assignment: Assignment;
  progress: number;
  onOpen: () => void;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.slotBadge, { borderColor: theme.text }]}>
        <Txt style={[styles.slotNumber, { color: theme.text }]}>{assignment.slot}</Txt>
      </View>
      <View style={styles.flex}>
        <Overline>
          {t("tr_updated", { when: formatRelative(assignment.updatedAt, locale) })}
        </Overline>
        <Txt variant="bodyStrong" numberOfLines={1}>
          {assignment.assignee}
        </Txt>
        <View style={[styles.track, { backgroundColor: theme.border }]}>
          <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
        <Txt variant="caption" color={theme.muted}>
          {t("tr_progress", { p: Math.round(progress * 100) })}
        </Txt>
      </View>
      <View style={styles.rowRight}>
        <Stamp
          label={t(`as_status_${assignment.status}`)}
          tone={ASSIGNMENT_TONE[assignment.status]}
          solid={assignment.status === "approved"}
        />
        <ChevronRight size={18} color={theme.muted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  missing: { alignItems: "center", paddingVertical: Spacing.six },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  cell: {
    width: 36,
    height: 36,
    borderWidth: 1.5,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  cellText: { fontSize: 11 },
  block: { gap: Spacing.one },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  slotBadge: {
    width: 44,
    height: 44,
    borderWidth: 1.5,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  slotNumber: { fontFamily: Fonts.heading, fontSize: 18 },
  track: { height: 4, borderRadius: 2, overflow: "hidden", marginTop: 6, marginBottom: 2 },
  fill: { height: 4, backgroundColor: palette.teal },
  rowRight: { alignItems: "flex-end", gap: Spacing.two },
});
