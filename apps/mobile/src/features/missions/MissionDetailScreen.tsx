import { palette } from "@pww/design-tokens";
import { canAcceptMission } from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowRight, Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Fonts, Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatDate } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Button, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  ActionDock,
  DetailBar,
  DOCK_SPACE,
  Ledger,
  Numbered,
  Overline,
  SectionRule,
  Stamp,
  Tag,
  ThreadMark,
} from "@/ui/dossier";

import { type OrgMission, toCard, useOrgMissions } from "./store";

/** Detalhe de uma missão como ordem de serviço: valor, prazo, vagas, requisitos e evidências. */
export function MissionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { session } = useAuth();
  const { getMission, takenOf, myAssignmentFor, accept } = useOrgMissions();
  const [committed, setCommitted] = useState(false);

  const source = id ? getMission(id) : undefined;
  const mission = source ? toCard(source, takenOf(source)) : undefined;

  if (!mission) {
    return (
      <Screen bottom="stack">
        <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
        <View style={styles.missing}>
          <BrandMark size={56} />
          <Txt variant="bodyStrong">{t("mission_not_found")}</Txt>
        </View>
      </Screen>
    );
  }

  const org = source as OrgMission;
  const mine = myAssignmentFor(org.id);
  const owner = org.owner === "me";
  const accountType = session?.accountType ?? "person";
  const verdict = canAcceptMission({
    status: org.status,
    audience: org.audience,
    accountType,
    endsOn: org.endsOn,
    slots: org.slots,
    taken: takenOf(org),
  });
  const blockKey =
    verdict === "audience"
      ? org.audience === "organizations"
        ? "md_block_organization"
        : "md_block_person"
      : verdict === "full"
        ? "md_block_full"
        : verdict === "expired"
          ? "md_block_expired"
          : "md_block_closed";
  const start = () => {
    const name =
      accountType === "organization"
        ? session?.organization || session?.user.name || "Organização"
        : session?.user.name || "Membro";
    const assignmentId = accept(org.id, name, accountType);
    if (assignmentId) router.replace({ pathname: "/a/[id]", params: { id: assignmentId } });
  };
  const mode = mission.fieldwork ? t("mission_field") : t("mission_remote");

  return (
    <View style={styles.flex}>
      <Screen bottom="stack" contentStyle={{ paddingBottom: DOCK_SPACE + Spacing.five }}>
        <DetailBar
          onBack={() => router.back()}
          backLabel={t("action_back")}
          reference={mission.ref}
        />

        <View style={styles.heading}>
          <Overline>{`${mode} · ${mission.region}`}</Overline>
          <Txt style={[styles.title, { color: theme.text }]}>{mission.title}</Txt>
          <View style={styles.byRow}>
            <ThreadMark width={28} />
            <Txt variant="small" color={theme.textSecondary} style={styles.flex}>
              {t("mission_by", { org: mission.organization })}
            </Txt>
            <Tag label={t(`aud_${org.audience}`)} />
          </View>
        </View>

        <View style={[styles.budget, { borderColor: theme.text }]}>
          <Overline>{t("mission_budget")}</Overline>
          <Txt style={[styles.budgetValue, { color: theme.text }]}>
            {formatAOA(mission.budget, locale)}
          </Txt>
          <View style={styles.ticks} accessibilityLabel={t("mission_slots")}>
            {Array.from({ length: mission.slots.total }, (_, i) => i).map((slot) => (
              <View
                key={`${mission.id}-slot-${slot + 1}`}
                style={[
                  styles.tick,
                  {
                    backgroundColor: slot < mission.slots.taken ? theme.text : "transparent",
                    borderColor: theme.text,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <Ledger
          cells={[
            { value: formatDate(mission.deadline, locale), label: t("mission_deadline") },
            {
              value: t("mission_slots_value", {
                taken: mission.slots.taken,
                total: mission.slots.total,
              }),
              label: t("mission_slots"),
            },
            { value: categoryLabel(t, mission.category), label: t("field_category") },
          ]}
        />

        <Txt variant="body" color={theme.textSecondary} style={styles.summary}>
          {mission.summary}
        </Txt>

        <View style={styles.section}>
          <SectionRule index={1} title={t("mission_requirements")} />
          <Numbered items={mission.requirements} />
        </View>

        <View style={styles.section}>
          <SectionRule index={2} title={t("md_deliverables")} />
          <Numbered items={mission.evidence} />
        </View>

        {!owner && !mine && verdict === "ok" ? (
          <Pressable
            onPress={() => setCommitted(!committed)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: committed }}
            style={styles.commit}
          >
            <View
              style={[
                styles.box,
                {
                  borderColor: theme.text,
                  backgroundColor: committed ? theme.text : "transparent",
                },
              ]}
            >
              {committed ? <Check size={14} color={theme.background} strokeWidth={3} /> : null}
            </View>
            <Txt variant="small" style={styles.flex}>
              {t("md_commit", { date: formatDate(mission.deadline, locale) })}
            </Txt>
          </Pressable>
        ) : null}
        {!owner && !mine && verdict !== "ok" ? (
          <View style={styles.appliedNote}>
            <Txt variant="smallStrong" color={theme.textSecondary}>
              {t(blockKey)}
            </Txt>
          </View>
        ) : null}
      </Screen>

      <ActionDock>
        <View style={styles.flex}>
          <Overline>{t("mission_budget")}</Overline>
          <Txt variant="bodyStrong">{formatAOA(mission.budget, locale)}</Txt>
        </View>
        {owner ? (
          <Button
            label={t("md_track")}
            icon={ArrowRight}
            onPress={() => router.push({ pathname: "/mission/[id]", params: { id: org.id } })}
          />
        ) : mine ? (
          <Button
            label={t("md_open_mine")}
            icon={ArrowRight}
            onPress={() => router.push({ pathname: "/a/[id]", params: { id: mine.id } })}
          />
        ) : verdict === "ok" ? (
          <Button label={t("md_accept")} icon={Check} disabled={!committed} onPress={start} />
        ) : (
          <Stamp label={t(blockKey)} tone="muted" tilt={-3} />
        )}
      </ActionDock>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  missing: { alignItems: "center", gap: Spacing.three, paddingVertical: Spacing.six },
  heading: { gap: Spacing.two },
  title: { fontFamily: Fonts.heading, fontSize: 30, lineHeight: 35, letterSpacing: -0.8 },
  byRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  budget: {
    borderWidth: 1.5,
    borderRadius: 8,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  budgetValue: { fontFamily: Fonts.heading, fontSize: 36, letterSpacing: -1.2 },
  ticks: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: Spacing.one },
  tick: { width: 10, height: 18, borderWidth: 1.5, borderRadius: 2 },
  summary: { lineHeight: 24 },
  section: { gap: Spacing.one },
  commit: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.three, minHeight: 44 },
  box: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  appliedNote: {
    borderLeftWidth: 3,
    borderLeftColor: palette.teal,
    paddingLeft: Spacing.three,
    paddingVertical: Spacing.one,
  },
});
