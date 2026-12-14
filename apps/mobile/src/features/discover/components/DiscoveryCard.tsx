import { ArrowUpRight } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { Spacing } from "@/constants/theme";
import type { Discovery } from "@/features/discover/data";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatRelative } from "@/lib/format";
import { categoryLabel, statusLabel } from "@/lib/labels";
import { Txt } from "@/ui";
import { Overline, Stamp } from "@/ui/dossier";

/**
 * Entrada de índice (lista editorial): número de ordem, categoria e local em mono, título,
 * resumo e uma linha de rodapé com referência, autor e carimbo de estado. Sem caixa: régua fina.
 */
export function DiscoveryCard({
  discovery,
  index,
  showAuthor = true,
  onPress,
}: {
  discovery: Discovery;
  index?: number;
  showAuthor?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const verified = discovery.status === "verified" || discovery.status === "buyer_confirmed";
  const place = discovery.location?.label;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={discovery.title}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      {index !== undefined ? (
        <Txt variant="mono" color={theme.accentInk} style={styles.index}>
          {String(index + 1).padStart(2, "0")}
        </Txt>
      ) : null}
      <View style={styles.flex}>
        <Overline numberOfLines={1}>
          {[categoryLabel(t, discovery.category), place].filter(Boolean).join(" · ")}
        </Overline>
        <Txt variant="cardTitle" style={styles.title}>
          {discovery.title}
        </Txt>
        {discovery.summary ? (
          <Txt variant="small" color={theme.textSecondary} numberOfLines={2}>
            {discovery.summary}
          </Txt>
        ) : null}
        <View style={styles.footer}>
          <Stamp label={statusLabel(t, discovery.status)} tone={verified ? "teal" : "muted"} />
          <Overline numberOfLines={1}>
            {discovery.ref ?? t("common_offline")}
            {showAuthor ? ` · ${discovery.author.name.split(" ")[0]}` : ""} ·{" "}
            {formatRelative(discovery.updatedAt, locale)}
          </Overline>
        </View>
      </View>
      <ArrowUpRight size={16} color={theme.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 4 },
  pressed: { opacity: 0.6 },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  index: { fontSize: 13, lineHeight: 18, width: 22 },
  title: { marginTop: 2 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
});
