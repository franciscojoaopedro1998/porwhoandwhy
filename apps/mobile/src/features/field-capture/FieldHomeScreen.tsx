import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { CloudOff, Fingerprint, MapPin, Plus, Sprout, Store, Trash2 } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { type MessageKey, useI18n } from "@/i18n";
import { formatRelative } from "@/lib/format";
import { Badge, Button, Chip, Kicker, Screen, Txt } from "@/ui";

import { type FieldCapture, type FieldCaptureStatus, useFieldCaptures } from "./store";

type Filter = "all" | FieldCaptureStatus;

const STATUS_LABEL: Record<FieldCaptureStatus, MessageKey> = {
  draft: "fc_status_draft",
  queued: "fc_status_queued",
  synced: "fc_status_synced",
};
const STATUS_TONE = { draft: "neutral", queued: "teal", synced: "verified" } as const;

/** Altura de capa variável, como num mural: dá ritmo ao mosaico sem depender do tamanho real da foto. */
const COVER_HEIGHTS = [190, 140, 230, 160];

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
  const photos = captures.reduce((sum, item) => sum + item.evidence.length, 0);

  // Duas colunas equilibradas pela altura estimada de cada cartão.
  const columns = useMemo(() => {
    const left: { item: FieldCapture; index: number }[] = [];
    const right: { item: FieldCapture; index: number }[] = [];
    let hl = 0;
    let hr = 0;
    visible.forEach((item, index) => {
      const h = (item.evidence.length > 0 ? COVER_HEIGHTS[index % 4] : 96) + 110;
      if (hl <= hr) {
        left.push({ item, index });
        hl += h;
      } else {
        right.push({ item, index });
        hr += h;
      }
    });
    return [left, right];
  }, [visible]);

  const open = (id: string) => router.push({ pathname: "/capture/[id]", params: { id } });

  return (
    <Screen>
      <View style={styles.heading}>
        <Kicker>{t("fc_home_kicker")}</Kicker>
        <Txt variant="title">{t("fc_home_title")}</Txt>
      </View>

      <NewRecordCard onPress={() => open("new")} />

      <View style={styles.stats}>
        <Stat value={captures.length} label={t("fc_stat_total")} />
        <Stat value={pendingSync} label={t("fc_stat_queued")} accent />
        <Stat value={photos} label={t("fc_stat_photos")} />
      </View>

      <View style={[styles.sync, { backgroundColor: theme.surface }]}>
        <CloudOff size={18} color={theme.textSecondary} />
        <View style={styles.flex}>
          <Txt variant="smallStrong">
            {pendingSync > 0 ? t("fc_sync_pending", { n: pendingSync }) : t("fc_sync_none")}
          </Txt>
          <Txt variant="caption" color={theme.muted}>
            {t("fc_sync_note")}
          </Txt>
        </View>
      </View>

      {captures.length > 0 ? (
        <View style={styles.filters}>
          {(["all", "draft", "queued"] as const).map((key) => (
            <Chip
              key={key}
              label={t(key === "all" ? "fc_filter_all" : STATUS_LABEL[key])}
              active={filter === key}
              onPress={() => setFilter(key)}
            />
          ))}
        </View>
      ) : null}

      {captures.length === 0 ? (
        <View style={[styles.empty, { borderColor: theme.border }]}>
          <View style={styles.emptyIcons}>
            <View style={[styles.emptyIcon, { backgroundColor: theme.accentSoft }]}>
              <Sprout size={22} color={theme.accentInk} />
            </View>
            <View style={[styles.emptyIcon, { backgroundColor: theme.surface }]}>
              <Store size={22} color={theme.text} />
            </View>
          </View>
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
                  entering={FadeInDown.delay(Math.min(index, 8) * 50)
                    .springify()
                    .damping(18)}
                >
                  <RecordCard
                    item={item}
                    coverHeight={COVER_HEIGHTS[index % 4]}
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

/** Como o "Para onde?" de uma app de viagens: uma única porta de entrada, grande e óbvia. */
function NewRecordCard({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  const { t } = useI18n();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 18, stiffness: 240 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 18, stiffness: 240 });
      }}
      accessibilityRole="button"
      accessibilityLabel={t("fc_new")}
    >
      <Animated.View style={[styles.newCard, { backgroundColor: theme.ink }, style]}>
        <View style={styles.flex}>
          <Txt variant="heading" color={theme.inkForeground}>
            {t("fc_new")}
          </Txt>
          <Txt variant="small" color="rgba(255,255,255,0.65)">
            {t("fc_new_hint")}
          </Txt>
        </View>
        <View style={[styles.newPlus, { backgroundColor: theme.accent }]}>
          <Plus size={26} color={theme.ink} strokeWidth={2.6} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

function Stat({ value, label, accent }: { value: number; label: string; accent?: boolean }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.stat,
        { backgroundColor: accent ? theme.accentSoft : theme.card, borderColor: theme.border },
      ]}
    >
      <Txt variant="title" color={accent ? theme.accentInk : theme.text}>
        {value}
      </Txt>
      <Txt variant="caption" color={theme.muted}>
        {label}
      </Txt>
    </View>
  );
}

function RecordCard({
  item,
  coverHeight,
  confirming,
  onOpen,
  onAskDelete,
  onCancelDelete,
  onDelete,
}: {
  item: FieldCapture;
  coverHeight: number;
  confirming: boolean;
  onOpen: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const cover = item.evidence[0];
  const KindIcon = item.kind === "business" ? Store : Sprout;

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Pressable
        onPress={onOpen}
        onLongPress={onAskDelete}
        accessibilityRole="button"
        accessibilityLabel={item.name}
        style={({ pressed }) => pressed && styles.pressed}
      >
        {cover ? (
          <View style={{ height: coverHeight }}>
            <Image
              source={{ uri: cover.uri }}
              style={styles.fill}
              contentFit="cover"
              transition={200}
            />
            {item.evidence.length > 1 ? (
              <View style={styles.coverCount}>
                <Fingerprint size={11} color="#FFFFFF" />
                <Txt variant="caption" color="#FFFFFF" style={styles.coverCountText}>
                  {item.evidence.length}
                </Txt>
              </View>
            ) : null}
          </View>
        ) : (
          <View
            style={[
              styles.placeholder,
              { backgroundColor: item.kind === "business" ? theme.surface : theme.accentSoft },
            ]}
          >
            <KindIcon size={28} color={item.kind === "business" ? theme.text : theme.accentInk} />
          </View>
        )}
        <View style={styles.cardBody}>
          <Badge label={t(STATUS_LABEL[item.status])} tone={STATUS_TONE[item.status]} dot />
          <Txt variant="cardTitle" numberOfLines={2}>
            {item.name}
          </Txt>
          {item.activity ? (
            <Txt variant="caption" color={theme.textSecondary} numberOfLines={2}>
              {item.activity}
            </Txt>
          ) : null}
          <View style={styles.meta}>
            {item.location?.label ? (
              <>
                <MapPin size={11} color={theme.muted} />
                <Txt variant="caption" color={theme.muted} numberOfLines={1} style={styles.flex}>
                  {item.location.label}
                </Txt>
              </>
            ) : (
              <Txt variant="caption" color={theme.muted}>
                {formatRelative(item.updatedAt, locale)}
              </Txt>
            )}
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
      ) : (
        <Pressable
          onPress={onAskDelete}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t("fc_delete")}
          style={styles.trash}
        >
          <Trash2 size={14} color={theme.muted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fill: { width: "100%", height: "100%" },
  center: { textAlign: "center" },
  pressed: { opacity: 0.85 },
  heading: { gap: Spacing.one },
  newCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Radius.xl,
    minHeight: 96,
  },
  newPlus: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  stats: { flexDirection: "row", gap: Spacing.two },
  stat: { flex: 1, padding: Spacing.three, borderRadius: Radius.lg, borderWidth: 1, gap: 2 },
  sync: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
  },
  filters: { flexDirection: "row", gap: Spacing.two },
  empty: {
    alignItems: "center",
    gap: Spacing.two,
    padding: Spacing.five,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  emptyIcons: { flexDirection: "row", gap: Spacing.two, marginBottom: Spacing.two },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  masonry: { flexDirection: "row", gap: Spacing.two, alignItems: "flex-start" },
  column: { flex: 1, gap: Spacing.two },
  card: { borderRadius: Radius.lg, borderWidth: 1, overflow: "hidden" },
  placeholder: { height: 96, alignItems: "center", justifyContent: "center" },
  coverCount: {
    position: "absolute",
    right: 8,
    bottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  coverCountText: { fontSize: 11 },
  cardBody: { padding: Spacing.three, gap: 6 },
  meta: { flexDirection: "row", alignItems: "center", gap: 4 },
  trash: {
    position: "absolute",
    top: 8,
    right: 8,
    padding: 6,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  confirm: { padding: Spacing.three, gap: Spacing.two, borderTopWidth: StyleSheet.hairlineWidth },
  confirmActions: { flexDirection: "row", gap: Spacing.two },
});
