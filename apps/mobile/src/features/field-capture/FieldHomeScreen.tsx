import { palette } from "@pww/design-tokens";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { ArrowUpRight } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { type MessageKey, useI18n } from "@/i18n";
import { formatShortDate } from "@/lib/format";
import { Button, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";

import { type FieldCapture, type FieldCaptureStatus, useFieldCaptures } from "./store";

/**
 * "Dossiê de terreno": cada registo é uma ficha física (capa, talão perfurado, carimbo de estado)
 * que responde às perguntas da marca, WHO? e WHY?, ligadas pelo fio teal.
 */

type Filter = "all" | FieldCaptureStatus;

const STATUS_LABEL: Record<FieldCaptureStatus, MessageKey> = {
  draft: "fc_status_draft",
  queued: "fc_status_queued",
  synced: "fc_status_synced",
};

/** Alturas de capa alternadas: dão ritmo de mural sem depender do tamanho real da foto. */
const COVER_HEIGHTS = [200, 150, 240, 170];
const BRAND_COVER = 150;
const CARD_RADIUS = 6;

const refOf = (clientId: string) => `PWW·${clientId.slice(0, 4).toUpperCase()}`;

export function FieldHomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const { captures, pendingSync, remove } = useFieldCaptures();
  const [filter, setFilter] = useState<Filter>("all");
  const [confirm, setConfirm] = useState<string | null>(null);

  const visible = useMemo(
    () => (filter === "all" ? captures : captures.filter((item) => item.status === filter)),
    [captures, filter],
  );
  const proofs = captures.reduce((sum, item) => sum + item.evidence.length, 0);

  // Duas colunas equilibradas pela altura estimada de cada ficha.
  const columns = useMemo(() => {
    const cols: { item: FieldCapture; index: number }[][] = [[], []];
    const heights = [0, 0];
    visible.forEach((item, index) => {
      const cover = item.evidence.length > 0 ? COVER_HEIGHTS[index % 4] : BRAND_COVER;
      const col = heights[0] <= heights[1] ? 0 : 1;
      cols[col].push({ item, index });
      heights[col] += cover + 170;
    });
    return cols;
  }, [visible]);

  const open = (id: string) => router.push({ pathname: "/capture/[id]", params: { id } });

  return (
    <Screen>
      <View style={styles.masthead}>
        <Txt variant="mono" color={theme.muted} style={styles.overline}>
          {t("fc_home_kicker")}
        </Txt>
        <Txt variant="display">{t("fc_home_title")}</Txt>
      </View>

      <NewRecord onPress={() => open("new")} />

      {/* Livro de registo: três números e o estado da rede numa só linha. */}
      <View style={[styles.ledger, { borderColor: theme.text }]}>
        <LedgerCell value={captures.length} label={t("fc_stat_total")} />
        <View style={[styles.ledgerRule, { backgroundColor: theme.border }]} />
        <LedgerCell value={pendingSync} label={t("fc_stat_queued")} accent />
        <View style={[styles.ledgerRule, { backgroundColor: theme.border }]} />
        <LedgerCell value={proofs} label={t("fc_stat_photos")} />
      </View>
      <View style={styles.syncLine}>
        <View
          style={[
            styles.syncDot,
            { backgroundColor: pendingSync > 0 ? palette.teal : theme.border },
          ]}
        />
        <Txt variant="caption" color={theme.textSecondary} style={styles.flex}>
          {pendingSync > 0 ? t("fc_sync_pending", { n: pendingSync }) : t("fc_sync_none")}
          {" · "}
          {t("fc_sync_note")}
        </Txt>
      </View>

      {captures.length > 0 ? (
        <View style={[styles.tabs, { borderBottomColor: theme.border }]}>
          {(["all", "draft", "queued"] as const).map((key) => {
            const active = filter === key;
            return (
              <Pressable
                key={key}
                onPress={() => setFilter(key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                hitSlop={8}
                style={[styles.tab, active && { borderBottomColor: theme.text }]}
              >
                <Txt variant="smallStrong" color={active ? theme.text : theme.muted}>
                  {t(key === "all" ? "fc_filter_all" : STATUS_LABEL[key])}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {captures.length === 0 ? (
        <View style={styles.empty}>
          <BrandMark size={72} />
          <Txt variant="heading" style={styles.center}>
            {t("fc_empty_title")}
          </Txt>
          <Txt variant="small" color={theme.textSecondary} style={styles.center}>
            {t("fc_empty_body")}
          </Txt>
        </View>
      ) : (
        <View style={styles.masonry}>
          {columns.map((column, c) => (
            <View key={c === 0 ? "left" : "right"} style={styles.column}>
              {column.map(({ item, index }) => (
                <Animated.View
                  key={item.clientId}
                  entering={FadeInDown.delay(Math.min(index, 8) * 40)
                    .springify()
                    .damping(18)}
                >
                  <Ficha
                    item={item}
                    coverHeight={COVER_HEIGHTS[index % 4]}
                    tilt={index % 2 === 0 ? -4 : 3}
                    confirming={confirm === item.clientId}
                    onOpen={() => open(item.clientId)}
                    onAskDelete={() => setConfirm(item.clientId)}
                    onCancelDelete={() => setConfirm(null)}
                    onDelete={() => {
                      remove(item.clientId);
                      setConfirm(null);
                    }}
                  />
                </Animated.View>
              ))}
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

/** Entrada única e grande: a pergunta da marca, com o símbolo a sair do cartão. */
function NewRecord({ onPress }: { onPress: () => void }) {
  const { t } = useI18n();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.98, { damping: 18, stiffness: 260 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 18, stiffness: 260 });
      }}
      accessibilityRole="button"
      accessibilityLabel={t("fc_new")}
    >
      <Animated.View style={[styles.newCard, style]}>
        <View style={styles.newMark} pointerEvents="none">
          <BrandMark size={190} tone="inverted" />
        </View>
        <Txt variant="mono" color={palette.teal} style={styles.overline}>
          {t("fc_new")}
        </Txt>
        <Txt variant="title" color={palette.white} style={styles.newTitle}>
          {t("fc_new_question")}
        </Txt>
        <View style={styles.newFoot}>
          <Txt variant="small" color="rgba(255,255,255,0.6)" style={styles.flex}>
            {t("fc_new_hint")}
          </Txt>
          <View style={styles.newGo}>
            <ArrowUpRight size={22} color={palette.obsidian} strokeWidth={2.6} />
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

function LedgerCell({ value, label, accent }: { value: number; label: string; accent?: boolean }) {
  const theme = useTheme();
  return (
    <View style={styles.ledgerCell}>
      <Txt
        style={[styles.ledgerValue, { color: accent && value > 0 ? theme.accentInk : theme.text }]}
      >
        {String(value).padStart(2, "0")}
      </Txt>
      <Txt variant="mono" color={theme.muted} style={styles.ledgerLabel}>
        {label}
      </Txt>
    </View>
  );
}

function Ficha({
  item,
  coverHeight,
  tilt,
  confirming,
  onOpen,
  onAskDelete,
  onCancelDelete,
  onDelete,
}: {
  item: FieldCapture;
  coverHeight: number;
  tilt: number;
  confirming: boolean;
  onOpen: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const cover = item.evidence[0];
  const proofs = item.evidence.length;
  const kind = item.kind
    ? t(item.kind === "business" ? "fc_kind_business" : "fc_kind_producer")
    : null;
  const place = item.location?.label.split(",")[0]?.trim();
  const queued = item.status !== "draft";

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Pressable
        onPress={onOpen}
        onLongPress={onAskDelete}
        accessibilityRole="button"
        accessibilityLabel={item.name}
        accessibilityHint={t(STATUS_LABEL[item.status])}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <View style={[styles.cover, { height: cover ? coverHeight : BRAND_COVER }]}>
          {cover ? (
            <Image
              source={{ uri: cover.uri }}
              style={styles.fill}
              contentFit="cover"
              transition={180}
            />
          ) : (
            <View style={styles.brandCover}>
              <BrandMark size={74} tone="inverted" />
            </View>
          )}
          {/* Carimbo de estado, como numa ficha verificada à mão. */}
          <View
            style={[
              styles.stamp,
              {
                borderColor: queued ? palette.teal : palette.white,
                transform: [{ rotate: `${tilt}deg` }],
              },
            ]}
          >
            <Txt
              variant="mono"
              color={queued ? palette.teal : palette.white}
              style={styles.stampText}
            >
              {t(STATUS_LABEL[item.status])}
            </Txt>
          </View>
        </View>

        {/* Talão: referência e data, separados por uma linha perfurada. */}
        <View style={[styles.stub, { borderColor: theme.border }]}>
          <Txt variant="mono" color={theme.muted} style={styles.stubText}>
            {refOf(item.clientId)}
          </Txt>
          <Txt variant="mono" color={theme.muted} style={styles.stubText}>
            {formatShortDate(item.updatedAt, locale).toUpperCase()}
          </Txt>
        </View>

        <View style={styles.cardBody}>
          <Txt variant="cardTitle" numberOfLines={2}>
            {item.name}
          </Txt>
          {kind || place ? (
            <Txt variant="caption" color={theme.textSecondary} numberOfLines={1}>
              {[kind, place].filter(Boolean).join(" · ")}
            </Txt>
          ) : null}

          <View style={styles.answers}>
            <View style={[styles.fio, { backgroundColor: palette.teal }]} />
            <View style={styles.answer}>
              <Txt variant="mono" style={styles.question}>
                WHO?
              </Txt>
              <Txt
                variant="caption"
                color={theme.textSecondary}
                numberOfLines={2}
                style={styles.flex}
              >
                {item.activity || "—"}
              </Txt>
            </View>
            <View style={styles.answer}>
              <Txt variant="mono" color={theme.accentInk} style={styles.question}>
                WHY?
              </Txt>
              <Txt variant="caption" color={theme.textSecondary} style={styles.flex}>
                {t(item.consentAt ? "fc_why_consent" : "fc_why_no_consent", { n: proofs })}
              </Txt>
            </View>
          </View>
        </View>
      </Pressable>
      {confirming ? (
        <View style={[styles.confirm, { borderTopColor: theme.border }]}>
          <Txt variant="caption" color={theme.textSecondary}>
            {t("fc_delete_confirm")}
          </Txt>
          <View style={styles.confirmActions}>
            <Button label={t("fc_delete")} size="sm" variant="danger" onPress={onDelete} />
            <Button label={t("fc_cancel")} size="sm" variant="ghost" onPress={onCancelDelete} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fill: { width: "100%", height: "100%" },
  center: { textAlign: "center" },
  pressed: { opacity: 0.85 },
  overline: { fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase" },
  masthead: { gap: Spacing.one, marginTop: Spacing.two },
  newCard: {
    backgroundColor: palette.obsidian,
    borderRadius: 10,
    padding: Spacing.four,
    minHeight: 190,
    overflow: "hidden",
    gap: Spacing.two,
  },
  newMark: { position: "absolute", right: -46, top: -18, opacity: 0.16 },
  newTitle: { maxWidth: "78%", marginTop: Spacing.one },
  newFoot: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.three,
    marginTop: "auto",
  },
  newGo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: palette.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  ledger: {
    flexDirection: "row",
    alignItems: "stretch",
    borderTopWidth: 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.three,
  },
  ledgerCell: { flex: 1, gap: 2, paddingHorizontal: Spacing.two },
  ledgerRule: { width: StyleSheet.hairlineWidth },
  ledgerValue: { fontFamily: Fonts.heading, fontSize: 30, lineHeight: 34, letterSpacing: -1 },
  ledgerLabel: { fontSize: 9, letterSpacing: 1.1, textTransform: "uppercase" },
  syncLine: { flexDirection: "row", alignItems: "center", gap: Spacing.two, marginTop: -8 },
  syncDot: { width: 7, height: 7, borderRadius: 4 },
  tabs: { flexDirection: "row", gap: Spacing.four, borderBottomWidth: StyleSheet.hairlineWidth },
  tab: {
    minHeight: 44,
    justifyContent: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  empty: { alignItems: "center", gap: Spacing.two, paddingVertical: Spacing.six },
  masonry: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  column: { flex: 1, gap: 10 },
  card: { borderRadius: CARD_RADIUS, borderWidth: 1, overflow: "hidden" },
  cover: { overflow: "hidden", backgroundColor: palette.obsidian },
  brandCover: { flex: 1, alignItems: "center", justifyContent: "center" },
  stamp: {
    position: "absolute",
    top: 10,
    left: 10,
    borderWidth: 1.5,
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: "rgba(16,16,16,0.55)",
  },
  stampText: { fontSize: 9, letterSpacing: 1.2, textTransform: "uppercase" },
  stub: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderStyle: "dashed",
  },
  stubText: { fontSize: 9, letterSpacing: 0.8 },
  cardBody: { padding: 10, paddingTop: 8, gap: 4 },
  answers: { marginTop: 6, gap: 6, paddingLeft: 10 },
  fio: { position: "absolute", left: 0, top: 4, bottom: 4, width: 2, borderRadius: 1 },
  answer: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  question: { fontSize: 10, width: 34, lineHeight: 16 },
  confirm: { padding: 10, gap: Spacing.two, borderTopWidth: StyleSheet.hairlineWidth },
  confirmActions: { flexDirection: "row", gap: Spacing.two },
});
