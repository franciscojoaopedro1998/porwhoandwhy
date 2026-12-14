import { CalendarClock, Check, MapPin, Users, Wifi } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatShortDate } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Badge, Button, Card, ProgressBar, Txt } from "@/ui";

import type { Mission } from "../data";

export function MissionCard({
  mission,
  applied,
  onApply,
  onOpen,
  compact = false,
}: {
  mission: Mission;
  applied: boolean;
  onApply: () => void;
  onOpen: () => void;
  compact?: boolean;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const fill = Math.round((mission.slots.taken / mission.slots.total) * 100);

  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={mission.title}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card>
        <View style={styles.topRow}>
          <Badge
            label={mission.fieldwork ? t("mission_field") : t("mission_remote")}
            tone="teal"
            dot
          />
          <Txt variant="mono" color={theme.muted}>
            {mission.ref}
          </Txt>
        </View>

        <View style={styles.titleBlock}>
          <Txt variant="cardTitle">{mission.title}</Txt>
          <Txt variant="caption" color={theme.muted}>
            {t("mission_by", { org: mission.organization })}
          </Txt>
        </View>

        {!compact ? (
          <Txt variant="small" color={theme.textSecondary} numberOfLines={3}>
            {mission.summary}
          </Txt>
        ) : null}

        <View style={[styles.stats, { borderColor: theme.border }]}>
          <View style={styles.stat}>
            <Txt variant="caption" color={theme.muted}>
              {t("mission_budget")}
            </Txt>
            <Txt variant="smallStrong">{formatAOA(mission.budget, locale)}</Txt>
          </View>
          <View style={styles.stat}>
            <Txt variant="caption" color={theme.muted}>
              {t("mission_deadline")}
            </Txt>
            <View style={styles.statValue}>
              <CalendarClock size={12} color={theme.textSecondary} />
              <Txt variant="smallStrong">{formatShortDate(mission.deadline, locale)}</Txt>
            </View>
          </View>
          <View style={styles.stat}>
            <Txt variant="caption" color={theme.muted}>
              {t("mission_slots")}
            </Txt>
            <View style={styles.statValue}>
              <Users size={12} color={theme.textSecondary} />
              <Txt variant="smallStrong">
                {t("mission_slots_value", {
                  taken: mission.slots.taken,
                  total: mission.slots.total,
                })}
              </Txt>
            </View>
          </View>
        </View>

        <ProgressBar value={fill} />

        <View style={styles.footer}>
          <View style={styles.footerMeta}>
            <Badge label={categoryLabel(t, mission.category)} />
            <View style={styles.region}>
              <MapPin size={11} color={theme.muted} />
              <Txt variant="caption" color={theme.muted}>
                {mission.region}
              </Txt>
            </View>
          </View>
          <Button
            label={applied ? t("mission_applied") : t("mission_apply")}
            size="sm"
            variant={applied ? "secondary" : "primary"}
            icon={applied ? Check : undefined}
            onPress={onApply}
            disabled={applied}
          />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.78 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  titleBlock: { gap: 3 },
  stats: {
    flexDirection: "row",
    gap: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.two + 2,
  },
  stat: { flex: 1, gap: 3 },
  statValue: { flexDirection: "row", alignItems: "center", gap: 4 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
    marginTop: 2,
  },
  footerMeta: { flexDirection: "row", alignItems: "center", gap: Spacing.two, flexShrink: 1 },
  region: { flexDirection: "row", alignItems: "center", gap: 3 },
});
