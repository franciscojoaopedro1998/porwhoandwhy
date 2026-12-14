import { ChevronRight, MapPin } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { Spacing } from "@/constants/theme";
import type { Discovery } from "@/features/discover/data";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatRelative } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Badge, Card, StatusBadge, Txt } from "@/ui";

export function DiscoveryCard({
  discovery,
  showAuthor = true,
  onPress,
}: {
  discovery: Discovery;
  showAuthor?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={discovery.title}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card>
        <View style={styles.topRow}>
          <StatusBadge status={discovery.status} />
          <Txt variant="mono" color={theme.muted}>
            {discovery.ref ?? t("common_offline")}
          </Txt>
        </View>

        <Txt variant="cardTitle">{discovery.title}</Txt>
        {discovery.summary ? (
          <Txt variant="small" color={theme.textSecondary} numberOfLines={2}>
            {discovery.summary}
          </Txt>
        ) : null}

        <View style={styles.metaRow}>
          <Badge label={categoryLabel(t, discovery.category)} />
          {discovery.location ? (
            <View style={styles.metaItem}>
              <MapPin size={12} color={theme.muted} />
              <Txt variant="caption" color={theme.muted} numberOfLines={1}>
                {discovery.location.label}
              </Txt>
            </View>
          ) : null}
        </View>

        <View style={styles.footerRow}>
          <Txt variant="caption" color={theme.muted} numberOfLines={1} style={styles.footerText}>
            {showAuthor ? `${t("discover_by", { name: discovery.author.name })} · ` : ""}
            {formatRelative(discovery.updatedAt, locale)}
          </Txt>
          <ChevronRight size={15} color={theme.muted} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.75 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: Spacing.two },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 1 },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
    marginTop: 2,
  },
  footerText: { flex: 1 },
});
