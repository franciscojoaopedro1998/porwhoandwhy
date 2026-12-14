import { useRouter } from "expo-router";
import { ShieldCheck, Target } from "lucide-react-native";
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Card, Chip, EmptyState, Kicker, Screen, Txt } from "@/ui";

import { useAppliedMissions } from "./applied";
import { MissionCard } from "./components/MissionCard";
import { DEMO_MISSIONS } from "./data";

type MissionFilter = "all" | "field" | "remote";

export function MissionsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const [filter, setFilter] = useState<MissionFilter>("all");
  const { applied, apply } = useAppliedMissions();

  const missions = useMemo(() => {
    if (filter === "field") return DEMO_MISSIONS.filter((mission) => mission.fieldwork);
    if (filter === "remote") return DEMO_MISSIONS.filter((mission) => !mission.fieldwork);
    return DEMO_MISSIONS;
  }, [filter]);

  return (
    <Screen>
      <View style={styles.heading}>
        <Kicker>{t("missions_kicker")}</Kicker>
        <Txt variant="title">{t("missions_title")}</Txt>
        <Txt variant="body" color={theme.textSecondary}>
          {t("missions_subtitle")}
        </Txt>
      </View>

      <View style={[styles.note, { backgroundColor: theme.surface }]}>
        <ShieldCheck size={16} color={theme.accentInk} />
        <Txt variant="small" color={theme.textSecondary} style={styles.noteText}>
          {t("missions_note")}
        </Txt>
      </View>

      <View style={styles.filters}>
        <Chip
          label={t("mission_filter_all")}
          active={filter === "all"}
          onPress={() => setFilter("all")}
        />
        <Chip
          label={t("mission_filter_field")}
          active={filter === "field"}
          onPress={() => setFilter("field")}
        />
        <Chip
          label={t("mission_filter_remote")}
          active={filter === "remote"}
          onPress={() => setFilter("remote")}
        />
      </View>

      {missions.length === 0 ? (
        <Card>
          <EmptyState icon={Target} title={t("mission_empty")} body={t("missions_subtitle")} />
        </Card>
      ) : (
        <View style={styles.list}>
          {missions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              applied={applied.includes(mission.id)}
              onApply={() => apply(mission.id)}
              onOpen={() => router.push({ pathname: "/m/[id]", params: { id: mission.id } })}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: Spacing.two },
  note: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: 12,
  },
  noteText: { flex: 1 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  list: { gap: Spacing.two },
});
