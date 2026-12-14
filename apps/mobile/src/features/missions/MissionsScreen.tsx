import { palette } from "@pww/design-tokens";
import { useRouter } from "expo-router";
import { ShieldCheck } from "lucide-react-native";
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Spacing } from "@/constants/theme";
import { MenuButton } from "@/features/drawer";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import { Ledger, Masthead, UnderlineTabs } from "@/ui/dossier";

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
      <Masthead
        overline={t("missions_kicker")}
        title={t("missions_title")}
        subtitle={t("missions_subtitle")}
        right={<MenuButton />}
      />

      <View style={styles.note}>
        <View style={[styles.noteFio, { backgroundColor: palette.teal }]} />
        <ShieldCheck size={18} color={theme.accentInk} strokeWidth={1.8} />
        <Txt variant="small" color={theme.textSecondary} style={styles.flex}>
          {t("missions_note")}
        </Txt>
      </View>

      <Ledger
        cells={[
          { value: DEMO_MISSIONS.length, label: t("mission_filter_all") },
          {
            value: DEMO_MISSIONS.filter((m) => m.fieldwork).length,
            label: t("mission_filter_field"),
          },
          { value: applied.length, label: t("mission_applied"), accent: true },
        ]}
      />

      <UnderlineTabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: t("mission_filter_all") },
          { value: "field", label: t("mission_filter_field") },
          { value: "remote", label: t("mission_filter_remote") },
        ]}
      />

      {missions.length === 0 ? (
        <View style={styles.empty}>
          <BrandMark size={56} />
          <Txt variant="bodyStrong">{t("mission_empty")}</Txt>
        </View>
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
  flex: { flex: 1 },
  note: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.two, paddingLeft: 12 },
  noteFio: { position: "absolute", left: 0, top: 2, bottom: 2, width: 2, borderRadius: 1 },
  empty: { alignItems: "center", gap: Spacing.two, paddingVertical: Spacing.five },
  list: { gap: Spacing.three },
});
