import type { EvidenceKind } from "@pww/shared";
import { memberSlug } from "@pww/shared";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  CalendarClock,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  Link2,
  MapPin,
  Share2,
  StickyNote,
  Video,
  Volume2,
} from "lucide-react-native";
import { Fragment, type ReactNode } from "react";
import { Pressable, Share, StyleSheet, View } from "react-native";
import { Radius, Spacing } from "@/constants/theme";
import { draftAsDiscovery, useDrafts } from "@/features/capture";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { categoryLabel, evidenceLabel, statusLabel } from "@/lib/labels";
import { Badge, Button, Card, Divider, IconButton, Kicker, Screen, StatusBadge, Txt } from "@/ui";
import { findDiscovery } from "./data";

const EVIDENCE_ICON = {
  photo: ImageIcon,
  video: Video,
  document: FileText,
  audio: Volume2,
  note: StickyNote,
  link: Link2,
} satisfies Record<EvidenceKind, unknown>;

export function DiscoveryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { drafts } = useDrafts();

  const draft = drafts.find((item) => item.clientId === id);
  const discovery = draft ? draftAsDiscovery(draft) : id ? findDiscovery(id) : undefined;

  if (!discovery) {
    return (
      <Screen bottom="stack">
        <View style={styles.topBar}>
          <IconButton icon={ArrowLeft} label={t("action_back")} onPress={() => router.back()} />
        </View>
        <Card>
          <Txt variant="bodyStrong">{t("detail_not_found")}</Txt>
        </Card>
      </Screen>
    );
  }

  const share = () => {
    void Share.share({
      message: `${discovery.title} — ${discovery.ref ?? t("detail_kicker")} · POR WHO? & WHY?`,
    });
  };

  return (
    <Screen bottom="stack">
      <View style={styles.topBar}>
        <IconButton icon={ArrowLeft} label={t("action_back")} onPress={() => router.back()} />
        <View style={styles.topActions}>
          <IconButton icon={Share2} label={t("action_share")} onPress={share} />
        </View>
      </View>

      <View style={styles.heading}>
        <Kicker>{t("detail_kicker")}</Kicker>
        <Txt variant="title">{discovery.title}</Txt>
        <View style={styles.badgeRow}>
          <StatusBadge status={discovery.status} />
          {discovery.ref ? (
            <Txt variant="mono" color={theme.muted}>
              {discovery.ref}
            </Txt>
          ) : null}
        </View>
      </View>

      {draft ? (
        <Card variant="accent">
          <Txt variant="smallStrong" color={theme.accentInk}>
            {t("detail_draft_note")}
          </Txt>
          <Button
            label={t("detail_continue")}
            size="sm"
            variant="secondary"
            onPress={() => router.push({ pathname: "/submit", params: { draft: draft.clientId } })}
          />
        </Card>
      ) : null}

      <View style={styles.metaCard}>
        <MetaItem
          icon={CalendarClock}
          label={t("detail_observed", { date: formatDate(discovery.observedAt, locale) })}
        />
        {discovery.location ? <MetaItem icon={MapPin} label={discovery.location.label} /> : null}
        <MetaItem icon={StickyNote} label={categoryLabel(t, discovery.category)} />
      </View>

      <Section title={t("detail_summary")}>
        <Txt variant="body" color={theme.textSecondary}>
          {discovery.summary || t("detail_description_empty")}
        </Txt>
      </Section>

      <Divider />

      <Section title={t("detail_description")}>
        <Txt variant="body" color={theme.textSecondary}>
          {discovery.description ?? t("detail_description_empty")}
        </Txt>
      </Section>

      <Section title={t("detail_evidence")}>
        {draft?.photoUri ? (
          <Image source={{ uri: draft.photoUri }} style={styles.photo} contentFit="cover" />
        ) : null}
        {discovery.evidence.length === 0 ? (
          <Txt variant="small" color={theme.muted}>
            {t("detail_evidence_empty")}
          </Txt>
        ) : (
          <View style={styles.evidenceList}>
            {discovery.evidence.map((item) => {
              const Icon = EVIDENCE_ICON[item.kind];
              return (
                <View key={item.id} style={[styles.evidenceRow, { borderColor: theme.border }]}>
                  <View style={[styles.evidenceIcon, { backgroundColor: theme.surface }]}>
                    <Icon size={16} color={theme.textSecondary} />
                  </View>
                  <View style={styles.evidenceText}>
                    <Txt variant="smallStrong" numberOfLines={1}>
                      {item.kind === "photo" && draft?.photoUri ? t("evidence_photo") : item.name}
                    </Txt>
                    <Txt variant="caption" color={theme.muted}>
                      {evidenceLabel(t, item.kind)}
                    </Txt>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Section>

      {discovery.sources.length > 0 ? (
        <Section title={t("detail_sources")}>
          <View style={styles.bullets}>
            {discovery.sources.map((source) => (
              <View key={source} style={styles.bulletRow}>
                <View style={[styles.bullet, { backgroundColor: theme.accent }]} />
                <Txt variant="small" color={theme.textSecondary} style={styles.bulletText}>
                  {source}
                </Txt>
              </View>
            ))}
          </View>
        </Section>
      ) : null}

      {discovery.collectionMethod ? (
        <Section title={t("detail_method")}>
          <Txt variant="small" color={theme.textSecondary}>
            {discovery.collectionMethod}
          </Txt>
        </Section>
      ) : null}

      <Section title={t("detail_history")}>
        <View style={styles.timeline}>
          {discovery.history.map((event, index) => (
            <View key={event.id} style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={[styles.timelineDot, { backgroundColor: theme.accent }]} />
                {index < discovery.history.length - 1 ? (
                  <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />
                ) : null}
              </View>
              <View style={styles.timelineBody}>
                <Txt variant="smallStrong">{statusLabel(t, event.status)}</Txt>
                <Txt variant="caption" color={theme.muted}>
                  {formatDate(event.at, locale)} · {event.actor}
                </Txt>
                {event.note ? (
                  <Txt variant="small" color={theme.textSecondary} style={styles.timelineNote}>
                    {event.note}
                  </Txt>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      </Section>

      <Pressable
        onPress={() =>
          router.push({
            pathname: "/u/[slug]",
            params: { slug: memberSlug(discovery.author.name) },
          })
        }
        accessibilityRole="button"
        accessibilityLabel={t("detail_author")}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Card variant="surface">
          <View style={styles.authorTop}>
            <Txt variant="caption" color={theme.muted}>
              {t("detail_author")}
            </Txt>
            <ChevronRight size={16} color={theme.muted} />
          </View>
          <Txt variant="smallStrong">{discovery.author.name}</Txt>
          <Txt variant="mono" color={theme.muted}>
            {discovery.author.ref}
          </Txt>
        </Card>
      </Pressable>

      <Badge label={t("common_demo")} tone="neutral" />
    </Screen>
  );
}

function MetaItem({ icon: Icon, label }: { icon: typeof MapPin; label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.metaItem}>
      <Icon size={14} color={theme.muted} />
      <Txt variant="small" color={theme.textSecondary} style={styles.metaText}>
        {label}
      </Txt>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Txt variant="heading" style={styles.sectionTitle}>
        {title}
      </Txt>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  topActions: { flexDirection: "row", gap: Spacing.two },
  heading: { gap: Spacing.two },
  badgeRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two, flexWrap: "wrap" },
  metaCard: {
    borderRadius: Radius.lg,
    gap: Spacing.two,
    padding: Spacing.three,
    backgroundColor: "#F4F5F5",
  },
  metaItem: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  metaText: { flex: 1 },
  section: { gap: Spacing.two },
  sectionTitle: { fontSize: 17 },
  photo: { width: "100%", height: 190, borderRadius: Radius.md },
  evidenceList: { gap: Spacing.two },
  evidenceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  evidenceIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  evidenceText: { flex: 1, gap: 1 },
  bullets: { gap: Spacing.two },
  bulletRow: { flexDirection: "row", gap: Spacing.two, alignItems: "flex-start" },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 7 },
  bulletText: { flex: 1 },
  timeline: { gap: 0 },
  timelineRow: { flexDirection: "row", gap: Spacing.three },
  timelineRail: { alignItems: "center", width: 10 },
  timelineDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  timelineLine: { width: StyleSheet.hairlineWidth, flex: 1, marginTop: 3 },
  timelineBody: { flex: 1, gap: 1, paddingBottom: Spacing.four },
  timelineNote: { marginTop: 4 },
  authorTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pressed: { opacity: 0.75 },
});
