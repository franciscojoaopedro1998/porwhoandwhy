import { palette } from "@pww/design-tokens";
import { ArrowUpRight } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import type { Discovery } from "@/features/discover";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatShortDate } from "@/lib/format";
import { categoryLabel, statusLabel } from "@/lib/labels";
import { Txt } from "@/ui";
import { BrandCover, Overline, Stamp, Stub, ThreadMark, WhoWhy } from "@/ui/dossier";

export type FeedEntry = { type: "discovery"; discovery: Discovery } | { type: "promo" };

/** Hash estável (mesmo cartão, mesmo tamanho em cada arranque). */
function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) % 9973;
  return h;
}

/** Altura estimada do cartão — só serve para equilibrar as duas colunas (masonry). */
function estimate(entry: FeedEntry, index: number) {
  if (entry.type === "promo") return 200;
  const { discovery } = entry;
  const h = hash(discovery.id);
  const titleLines = Math.min(3, Math.max(2, Math.ceil(discovery.title.length / 20)));
  const hasCover = discovery.evidence.length > 0;
  const cover = hasCover ? 120 + (h % 3) * 30 : 0;
  const summaryLines = hasCover ? (h % 3 === 2 ? 2 : 0) : 3;
  return 120 + cover + titleLines * 23 + summaryLines * 18 + (index % 2) * 6;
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
  const h = hash(discovery.id);
  const hasCover = discovery.evidence.length > 0;
  const coverHeight = 120 + (h % 3) * 30;
  const showSummary = !hasCover || h % 3 === 2;
  const proof = discovery.evidence.length;
  const verified = discovery.status === "verified" || discovery.status === "buyer_confirmed";
  const place = discovery.location?.label.split(",")[0]?.trim();
  const why = [
    proof > 0 ? t(proof === 1 ? "feed_proof_one" : "feed_proof_many", { n: proof }) : null,
    statusLabel(t, discovery.status),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={discovery.title}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.card }]}>
        {hasCover ? (
          <BrandCover height={coverHeight} caption={categoryLabel(t, discovery.category)}>
            {verified ? (
              <View style={styles.stamp}>
                <Stamp
                  label={statusLabel(t, discovery.status)}
                  tone="teal"
                  solid
                  tilt={index % 2 ? 3 : -4}
                />
              </View>
            ) : null}
          </BrandCover>
        ) : null}
        <Stub
          left={discovery.ref ?? "PWW·—"}
          right={formatShortDate(discovery.updatedAt, locale).toUpperCase()}
        />
        <View style={styles.body}>
          {!hasCover ? (
            <Overline color={theme.accentInk} numberOfLines={2}>
              {categoryLabel(t, discovery.category)}
            </Overline>
          ) : null}
          <Txt variant="cardTitle" numberOfLines={3}>
            {discovery.title}
          </Txt>
          {showSummary && discovery.summary ? (
            <Txt variant="small" color={theme.textSecondary} numberOfLines={hasCover ? 2 : 3}>
              {discovery.summary}
            </Txt>
          ) : null}
          <WhoWhy
            who={[discovery.author.name.split(" ")[0], place].filter(Boolean).join(" · ")}
            why={why}
          />
        </View>
      </View>
    </Pressable>
  );
}

function PromoTile({ onPress }: { onPress: () => void }) {
  const { t } = useI18n();
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t("feed_promo_cta")}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <View
        style={[
          styles.promo,
          { backgroundColor: theme.panel, borderColor: theme.panelBorder, borderWidth: 1 },
        ]}
      >
        <ThreadMark width={40} />
        <Overline color={palette.teal}>{t("feed_promo_kicker")}</Overline>
        <Txt variant="cardTitle" color={palette.white}>
          {t("feed_promo_title")}
        </Txt>
        <Txt variant="caption" color="rgba(255,255,255,0.6)">
          {t("feed_promo_body")}
        </Txt>
        <View style={styles.promoButton}>
          <Txt variant="smallStrong" color={palette.obsidian}>
            {t("feed_promo_cta")}
          </Txt>
          <ArrowUpRight size={16} color={palette.obsidian} strokeWidth={2.6} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  column: { flex: 1, gap: 10 },
  pressed: { opacity: 0.82 },
  card: { borderWidth: 1, borderRadius: 6, overflow: "hidden" },
  stamp: { position: "absolute", top: 10, left: 10 },
  body: { padding: 10, paddingTop: 8, gap: 5 },
  promo: {
    backgroundColor: palette.obsidian,
    borderRadius: 6,
    padding: 12,
    gap: 7,
    minHeight: 190,
  },
  promoButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: palette.teal,
    marginTop: "auto",
  },
});
