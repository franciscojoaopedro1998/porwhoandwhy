import { palette } from "@pww/design-tokens";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { Fonts, Spacing } from "@/constants/theme";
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
  ThreadMark,
} from "@/ui/dossier";

import { useAppliedMissions } from "./applied";
import { findMission } from "./data";

/** Detalhe de uma missão como ordem de serviço: valor, prazo, vagas, requisitos e evidências. */
export function MissionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { applied, apply } = useAppliedMissions();

  const mission = id ? findMission(id) : undefined;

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

  const isApplied = applied.includes(mission.id);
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
          <SectionRule index={2} title={t("mission_evidence")} />
          <Numbered items={mission.evidence} />
        </View>

        {isApplied ? (
          <View style={styles.appliedNote}>
            <Txt variant="small" color={theme.textSecondary}>
              {t("mission_applied_hint")}
            </Txt>
          </View>
        ) : null}
      </Screen>

      <ActionDock>
        <View style={styles.flex}>
          <Overline>{t("mission_budget")}</Overline>
          <Txt variant="bodyStrong">{formatAOA(mission.budget, locale)}</Txt>
        </View>
        {isApplied ? (
          <Stamp label={t("mission_applied")} tone="teal" solid tilt={-3} />
        ) : (
          <Button label={t("mission_apply")} icon={Check} onPress={() => apply(mission.id)} />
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
  appliedNote: {
    borderLeftWidth: 3,
    borderLeftColor: palette.teal,
    paddingLeft: Spacing.three,
    paddingVertical: Spacing.one,
  },
});
