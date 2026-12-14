import type { DiscoveryCategory } from "@pww/shared";
import {
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  Briefcase,
  Compass,
  Cpu,
  Gem,
  Map as MapIcon,
  MapPin,
  Plus,
  Sprout,
  Target,
  TreePalm,
  TrendingUp,
  Users,
} from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import type { Discovery } from "@/features/discover";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatRelative } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { Avatar, type IconComponent, statusColor, Txt } from "@/ui";

type CategoryStyle = { icon: IconComponent; bg: string; fg: string };

const CATEGORY_STYLE: Record<DiscoveryCategory, CategoryStyle> = {
  market_research: { icon: BarChart3, bg: "#EAF1FB", fg: "#2F6DB5" },
  business_opportunities: { icon: Briefcase, bg: "#FDF4E3", fg: "#9A6A00" },
  qualified_leads: { icon: Target, bg: "#FDECEC", fg: "#B3261E" },
  suppliers_producers: { icon: Sprout, bg: "#E4FAF7", fg: "#00897D" },
  mapping_inventory: { icon: MapIcon, bg: "#EAF6EC", fg: "#2E7D32" },
  resources_discovery: { icon: Gem, bg: "#F0EBFB", fg: "#6B3FA0" },
  social_research: { icon: Users, bg: "#FDF0F7", fg: "#A83A73" },
  field_intelligence: { icon: Compass, bg: "#EAF1FB", fg: "#2F6DB5" },
  investment_opportunities: { icon: TrendingUp, bg: "#FDF4E3", fg: "#9A6A00" },
  problems_needs: { icon: AlertTriangle, bg: "#FDECEC", fg: "#B3261E" },
  tourism_hospitality: { icon: TreePalm, bg: "#E4FAF7", fg: "#00897D" },
  innovation_technology: { icon: Cpu, bg: "#F0EBFB", fg: "#6B3FA0" },
};

export type FeedEntry = { type: "discovery"; discovery: Discovery } | { type: "promo" };

/** Hash estável (mesmo cartão, mesmo tamanho em cada arranque). */
function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) % 9973;
  return h;
}

/** Altura estimada do cartão — só serve para equilibrar as duas colunas (masonry). */
function estimate(entry: FeedEntry, index: number) {
  if (entry.type === "promo") return 176;
  const { discovery } = entry;
  const h = hash(discovery.id);
  const titleLines = Math.min(3, Math.max(2, Math.ceil(discovery.title.length / 20)));
  const hasCover = discovery.evidence.length > 0;
  const cover = hasCover ? 84 + (h % 3) * 22 : 0;
  const summaryLines = hasCover ? (h % 3 === 2 ? 2 : 0) : 3;
  return 72 + cover + titleLines * 23 + summaryLines * 18 + (index % 2) * 6;
}

function splitColumns(entries: FeedEntry[]) {
  const left: { entry: FeedEntry; index: number }[] = [];
  const right: { entry: FeedEntry; index: number }[] = [];
  let leftHeight = 0;
  let rightHeight = 0;

  entries.forEach((entry, index) => {
    const height = estimate(entry, index);
    if (leftHeight <= rightHeight) {
      left.push({ entry, index });
      leftHeight += height;
    } else {
      right.push({ entry, index });
      rightHeight += height;
    }
  });

  return { left, right };
}

/**
 * Feed em duas colunas com alturas variadas (masonry). Cada descoberta escolhe um cartão
 * com ou sem "capa" a partir do id, para o ritmo visual não repetir. Um azulejo Quick Capture
 * entra a meio e leva ao fluxo de captura.
 */
export function FeedMasonry({
  entries,
  onOpenDiscovery,
  onCapture,
}: {
  entries: FeedEntry[];
  onOpenDiscovery: (discovery: Discovery) => void;
  onCapture: () => void;
}) {
  const { left, right } = useMemo(() => splitColumns(entries), [entries]);

  const render = (item: { entry: FeedEntry; index: number }) => {
    const { entry } = item;
    if (entry.type === "promo") {
      return <PromoTile key={`promo-${item.index}`} onPress={onCapture} />;
    }
    return (
      <DiscoveryTile
        key={entry.discovery.id}
        discovery={entry.discovery}
        index={item.index}
        onPress={() => onOpenDiscovery(entry.discovery)}
      />
    );
  };

  return (
    <View style={styles.columns}>
      <View style={styles.column}>{left.map(render)}</View>
      <View style={styles.column}>{right.map(render)}</View>
    </View>
  );
}

function DiscoveryTile({
  discovery,
  index,
  onPress,
}: {
  discovery: Discovery;
  index: number;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const tone = CATEGORY_STYLE[discovery.category];
  const Icon = tone.icon;
  const h = hash(discovery.id);
  const hasCover = discovery.evidence.length > 0;
  const coverHeight = 84 + (h % 3) * 22;
  const showSummary = !hasCover || h % 3 === 2;
  const proof = discovery.evidence.length;
  const dot = statusColor(discovery.status);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={discovery.title}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.card }]}>
        {hasCover ? (
          <View style={[styles.cover, { height: coverHeight, backgroundColor: tone.bg }]}>
            <View style={styles.coverWatermark} pointerEvents="none">
              <Icon size={72} color={tone.fg} strokeWidth={1.3} />
            </View>
            <View style={[styles.categoryPill, { backgroundColor: theme.card }]}>
              <Txt
                variant="caption"
                color={tone.fg}
                numberOfLines={2}
                style={styles.categoryPillText}
              >
                {categoryLabel(t, discovery.category)}
              </Txt>
            </View>
            {proof > 0 ? (
              <View style={styles.proof}>
                <BadgeCheck size={12} color={tone.fg} />
                <Txt variant="caption" color={tone.fg}>
                  {t(proof === 1 ? "feed_proof_one" : "feed_proof_many", { n: proof })}
                </Txt>
              </View>
            ) : null}
            {discovery.location ? (
              <View style={styles.coverMeta}>
                <MapPin size={11} color={tone.fg} />
                <Txt
                  variant="caption"
                  color={tone.fg}
                  numberOfLines={1}
                  style={styles.coverMetaText}
                >
                  {discovery.location.label}
                </Txt>
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={styles.body}>
          {!hasCover ? (
            <Txt variant="kicker" color={tone.fg} numberOfLines={2}>
              {categoryLabel(t, discovery.category)}
            </Txt>
          ) : null}

          <Txt variant="cardTitle" numberOfLines={3}>
            {discovery.title}
          </Txt>

          {showSummary && discovery.summary ? (
            <Txt variant="small" color={theme.textSecondary} numberOfLines={hasCover ? 2 : 3}>
              {discovery.summary}
            </Txt>
          ) : null}

          {!hasCover && discovery.location ? (
            <View style={styles.meta}>
              <MapPin size={11} color={theme.muted} />
              <Txt variant="caption" color={theme.muted} numberOfLines={1} style={styles.metaText}>
                {discovery.location.label}
              </Txt>
            </View>
          ) : null}

          <View style={styles.footer}>
            <Avatar name={discovery.author.name} size={20} />
            <Txt variant="caption" color={theme.muted} numberOfLines={1} style={styles.author}>
              {discovery.author.name.split(" ")[0]}
            </Txt>
            {discovery.status === "verified" || discovery.status === "buyer_confirmed" ? (
              <BadgeCheck size={13} color={theme.accentInk} />
            ) : (
              <View style={[styles.statusDot, { backgroundColor: dot }]} />
            )}
            <Txt variant="caption" color={theme.muted} numberOfLines={1}>
              {formatRelative(discovery.updatedAt, locale)}
            </Txt>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function PromoTile({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t("feed_promo_cta")}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <View style={[styles.card, styles.promo, { backgroundColor: theme.ink }]}>
        <Txt variant="kicker" color={theme.accent}>
          {t("feed_promo_kicker")}
        </Txt>
        <Txt variant="cardTitle" color={theme.inkForeground}>
          {t("feed_promo_title")}
        </Txt>
        <Txt variant="caption" color="#B9BEBE">
          {t("feed_promo_body")}
        </Txt>
        <View style={[styles.promoButton, { backgroundColor: theme.accent }]}>
          <Plus size={16} color={theme.ink} strokeWidth={2.4} />
          <Txt variant="smallStrong" color={theme.ink}>
            {t("feed_promo_cta")}
          </Txt>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  column: { flex: 1, gap: 12 },
  pressable: { borderRadius: Radius.lg },
  pressed: { opacity: 0.82 },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  cover: {
    overflow: "hidden",
    justifyContent: "space-between",
    padding: 10,
  },
  coverWatermark: { position: "absolute", right: -14, bottom: -14, opacity: 0.22 },
  categoryPill: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  categoryPillText: { fontSize: 9, lineHeight: 12 },
  proof: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: "auto",
    alignSelf: "flex-start",
  },
  coverMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 4,
    maxWidth: "100%",
  },
  coverMetaText: { flexShrink: 1 },
  body: { padding: 11, gap: 5 },
  meta: { flexDirection: "row", alignItems: "center", gap: 3 },
  metaText: { flexShrink: 1 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
  },
  author: { maxWidth: "38%" },
  statusDot: { width: 5, height: 5, borderRadius: 3, marginLeft: 1 },
  promo: { borderColor: "transparent", padding: 13, gap: 7, minHeight: 168 },
  promoButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 38,
    borderRadius: Radius.pill,
    marginTop: "auto",
  },
});
