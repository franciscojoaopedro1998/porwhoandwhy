import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, CalendarClock, Check, MapPin, Users, Wifi } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatDate } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Badge, Button, Card, Divider, IconButton, Kicker, ProgressBar, Screen, Txt } from "@/ui";

import { useAppliedMissions } from "./applied";
import { findMission } from "./data";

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
        <View style={styles.topBar}>
          <IconButton icon={ArrowLeft} label={t("action_back")} onPress={() => router.back()} />
        </View>
        <Card>
          <Txt variant="bodyStrong">{t("mission_not_found")}</Txt>
        </Card>
      </Screen>
    );
  }

  const isApplied = applied.includes(mission.id);
  const fill = Math.round((mission.slots.taken / mission.slots.total) * 100);

  return (
    <Screen bottom="stack">
      <View style={styles.topBar}>
        <IconButton icon={ArrowLeft} label={t("action_back")} onPress={() => router.back()} />
      </View>

      <View style={styles.heading}>
        <Kicker>{t("missions_kicker")}</Kicker>
        <Txt variant="title">{mission.title}</Txt>
        <Txt variant="body" color={theme.textSecondary}>
          {t("mission_by", { org: mission.organization })}
        </Txt>
        <View style={styles.badgeRow}>
          <Badge
            label={mission.fieldwork ? t("mission_field") : t("mission_remote")}
            tone="teal"
            dot
          />
          <Badge label={categoryLabel(t, mission.category)} />
          <Txt variant="mono" color={theme.muted}>
            {mission.ref}
          </Txt>
        </View>
      </View>

      <Card>
        <Txt variant="body" color={theme.textSecondary}>
          {mission.summary}
        </Txt>
        <Divider />
        <View style={styles.stats}>
          <Stat
            label={t("mission_budget")}
            value={formatAOA(mission.budget, locale)}
            icon={Check}
          />
          <Stat
            label={t("mission_deadline")}
            value={formatDate(mission.deadline, locale)}
            icon={CalendarClock}
          />
          <Stat
            label={t("mission_slots")}
            value={t("mission_slots_value", {
              taken: mission.slots.taken,
              total: mission.slots.total,
            })}
            icon={Users}
          />
        </View>
        <ProgressBar value={fill} />
      </Card>

      <View style={styles.metaRow}>
        <MapPin size={14} color={theme.muted} />
        <Txt variant="small" color={theme.textSecondary}>
          {mission.region}
        </Txt>
        <View style={[styles.dot, { backgroundColor: theme.border }]} />
        {mission.fieldwork ? (
          <MapPin size={14} color={theme.muted} />
        ) : (
          <Wifi size={14} color={theme.muted} />
        )}
        <Txt variant="small" color={theme.textSecondary}>
          {mission.fieldwork ? t("mission_field") : t("mission_remote")}
        </Txt>
      </View>

      <View style={styles.section}>
        <Txt variant="heading">{t("mission_requirements")}</Txt>
        <View style={styles.bullets}>
          {mission.requirements.map((requirement) => (
            <View key={requirement} style={styles.bulletRow}>
              <Check size={14} color={theme.accentInk} style={styles.bulletIcon} />
              <Txt variant="small" color={theme.textSecondary} style={styles.bulletText}>
                {requirement}
              </Txt>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Txt variant="heading">{t("mission_evidence")}</Txt>
        <View style={styles.bullets}>
          {mission.evidence.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <View style={[styles.bullet, { backgroundColor: theme.text }]} />
              <Txt variant="small" color={theme.textSecondary} style={styles.bulletText}>
                {item}
              </Txt>
            </View>
          ))}
        </View>
      </View>

      {isApplied ? (
        <Card variant="accent">
          <Txt variant="bodyStrong" color={theme.accentInk}>
            {t("mission_applied")}
          </Txt>
          <Txt variant="small" color={theme.textSecondary}>
            {t("mission_applied_hint")}
          </Txt>
          <Button label={t("mission_applied")} variant="secondary" icon={Check} disabled full />
        </Card>
      ) : (
        <Button label={t("mission_apply")} full onPress={() => apply(mission.id)} />
      )}
    </Screen>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Check }) {
  const theme = useTheme();
  return (
    <View style={styles.stat}>
      <Txt variant="caption" color={theme.muted}>
        {label}
      </Txt>
      <View style={styles.statValue}>
        <Icon size={13} color={theme.textSecondary} />
        <Txt variant="smallStrong">{value}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "center" },
  heading: { gap: Spacing.two },
  badgeRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: Spacing.two },
  stats: { flexDirection: "row", gap: Spacing.two },
  stat: { flex: 1, gap: 3 },
  statValue: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  dot: { width: 3, height: 3, borderRadius: 2, marginHorizontal: 2 },
  section: { gap: Spacing.two },
  bullets: { gap: Spacing.two },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.two },
  bulletIcon: { marginTop: 2 },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 7 },
  bulletText: { flex: 1 },
  sheet: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.lg,
  },
});
