import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatShortDate } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Button, Txt } from "@/ui";
import { Overline, Stamp } from "@/ui/dossier";

import type { Mission } from "../data";

/**
 * Ordem de serviço: contorno a preto, cabeçalho em mono (tipo, região, referência), valor em
 * destaque, vagas em marcas de contagem e talão perfurado com a acção.
 */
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
  const { taken, total } = mission.slots;
  const ticks = Math.min(total, 20);
  const filled = Math.round((taken / total) * ticks);

  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={mission.title}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <View style={[styles.card, { borderColor: theme.text, backgroundColor: theme.card }]}>
        <View style={[styles.head, { borderBottomColor: theme.border }]}>
          <Overline color={theme.accentInk} numberOfLines={1}>
            {mission.fieldwork ? t("mission_field") : t("mission_remote")} · {mission.region}
          </Overline>
          <Overline>{mission.ref}</Overline>
        </View>

        <View style={styles.body}>
          <Txt variant="heading">{mission.title}</Txt>
          <Txt variant="caption" color={theme.muted}>
            {t("mission_by", { org: mission.organization })}
          </Txt>
          {!compact ? (
            <Txt
              variant="small"
              color={theme.textSecondary}
              numberOfLines={3}
              style={styles.summary}
            >
              {mission.summary}
            </Txt>
          ) : null}

          <View style={styles.figures}>
            <View style={styles.figureMain}>
              <Overline>{t("mission_budget")}</Overline>
              <Txt style={[styles.budget, { color: theme.text }]}>
                {formatAOA(mission.budget, locale)}
              </Txt>
            </View>
            <View style={[styles.figure, { borderLeftColor: theme.border }]}>
              <Overline>{t("mission_deadline")}</Overline>
              <Txt variant="smallStrong">{formatShortDate(mission.deadline, locale)}</Txt>
            </View>
          </View>

          <View style={styles.slots}>
            <Overline>
              {t("mission_slots")} · {t("mission_slots_value", { taken, total })}
            </Overline>
            <View style={styles.ticks} accessibilityElementsHidden>
              {Array.from({ length: ticks }, (_, i) => i).map((i) => (
                <View
                  key={`tick-${mission.id}-${i}`}
                  style={[styles.tick, { backgroundColor: i < filled ? theme.text : theme.border }]}
                />
              ))}
            </View>
          </View>
        </View>

        {!compact ? (
          <View style={[styles.stub, { borderTopColor: theme.border }]}>
            <Overline numberOfLines={1}>{categoryLabel(t, mission.category)}</Overline>
            {applied ? (
              <View style={styles.appliedRow}>
                <Check size={14} color={theme.accentInk} strokeWidth={2.6} />
                <Stamp label={t("mission_applied")} tone="teal" tilt={-3} />
              </View>
            ) : (
              <Button label={t("mission_apply")} size="sm" variant="primary" onPress={onApply} />
            )}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.75 },
  card: { borderWidth: 1.5, borderRadius: 8, overflow: "hidden" },
  head: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  body: { padding: Spacing.three, gap: 4 },
  summary: { marginTop: Spacing.one },
  figures: { flexDirection: "row", marginTop: Spacing.three },
  figureMain: { flex: 1.4, gap: 2 },
  figure: {
    flex: 1,
    gap: 4,
    paddingLeft: Spacing.three,
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
  budget: { fontFamily: Fonts.heading, fontSize: 24, letterSpacing: -0.6 },
  slots: { gap: 6, marginTop: Spacing.three },
  ticks: { flexDirection: "row", gap: 3 },
  tick: { flex: 1, height: 8, borderRadius: 1 },
  stub: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderStyle: "dashed",
  },
  appliedRow: { flexDirection: "row", alignItems: "center", gap: 6 },
});
