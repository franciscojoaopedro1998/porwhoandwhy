import { palette } from "@pww/design-tokens";
import type { EvidenceKind } from "@pww/shared";
import { memberSlug } from "@pww/shared";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ChevronRight,
  FileText,
  Image as ImageIcon,
  Link2,
  Share2,
  StickyNote,
  Video,
  Volume2,
} from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, Share, StyleSheet, View } from "react-native";
import { Fonts, Spacing } from "@/constants/theme";
import { draftAsDiscovery, useDrafts } from "@/features/capture";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { categoryLabel, evidenceLabel, statusLabel } from "@/lib/labels";
import { Button, IconButton, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  BrandCover,
  DetailBar,
  Ledger,
  Numbered,
  Overline,
  SectionRule,
  Stamp,
  Stub,
  WhoWhy,
} from "@/ui/dossier";
import { findDiscovery } from "./data";

const EVIDENCE_ICON = {
  photo: ImageIcon,
  video: Video,
  document: FileText,
  audio: Volume2,
  note: StickyNote,
  link: Link2,
} satisfies Record<EvidenceKind, unknown>;

/** Ficha de uma descoberta: capa (foto ou logo) com carimbo, provas, fontes, percurso e autor. */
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
        <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
        <View style={styles.missing}>
          <BrandMark size={56} />
          <Txt variant="bodyStrong">{t("detail_not_found")}</Txt>
        </View>
      </Screen>
    );
  }

  const share = () => {
    void Share.share({
      message: `${discovery.title} — ${discovery.ref ?? t("detail_kicker")} · POR WHO? & WHY?`,
    });
  };

  const verified = discovery.status === "verified" || discovery.status === "buyer_confirmed";
  const proof = discovery.evidence.length;
  const place = discovery.location?.label.split(",")[0]?.trim();
  let section = 0;
  const next = () => {
    section += 1;
    return section;
  };

  const stamp = (
    <View style={styles.stamp}>
      <Stamp
        label={statusLabel(t, discovery.status)}
        tone={verified ? "teal" : "light"}
        solid={verified}
        tilt={-4}
      />
    </View>
  );

  return (
    <Screen bottom="stack">
      <DetailBar
        onBack={() => router.back()}
        backLabel={t("action_back")}
        reference={discovery.ref ?? undefined}
        right={<IconButton icon={Share2} label={t("action_share")} onPress={share} />}
      />

      {draft?.photoUri ? (
        <View style={styles.photoWrap}>
          <Image source={{ uri: draft.photoUri }} style={styles.photo} contentFit="cover" />
          {stamp}
        </View>
      ) : (
        <BrandCover height={210} caption={categoryLabel(t, discovery.category)}>
          {stamp}
        </BrandCover>
      )}

      <View style={styles.heading}>
        <Overline>{`${t("detail_kicker")} · ${categoryLabel(t, discovery.category)}`}</Overline>
        <Txt style={[styles.title, { color: theme.text }]}>{discovery.title}</Txt>
        <WhoWhy
          who={[discovery.author.name.split(" ")[0], place].filter(Boolean).join(" · ")}
          why={[
            proof > 0 ? t(proof === 1 ? "feed_proof_one" : "feed_proof_many", { n: proof }) : null,
            statusLabel(t, discovery.status),
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      </View>

      {draft ? (
        <View style={styles.draftNote}>
          <Txt variant="smallStrong" style={styles.flex}>
            {t("detail_draft_note")}
          </Txt>
          <Button
            label={t("detail_continue")}
            size="sm"
            variant="secondary"
            onPress={() => router.push({ pathname: "/submit", params: { draft: draft.clientId } })}
          />
        </View>
      ) : null}

      <Ledger
        cells={[
          { value: formatDate(discovery.observedAt, locale), label: t("detail_observed_short") },
          { value: place ?? "—", label: t("detail_location") },
          { value: proof, label: t("detail_evidence"), accent: proof > 0 },
        ]}
      />

      <Block index={next()} title={t("detail_summary")}>
        <Txt variant="body" color={theme.textSecondary} style={styles.prose}>
          {discovery.summary || t("detail_description_empty")}
        </Txt>
        {discovery.description ? (
          <Txt variant="body" color={theme.textSecondary} style={styles.prose}>
            {discovery.description}
          </Txt>
        ) : null}
      </Block>

      <Block index={next()} title={t("detail_evidence")}>
        {proof === 0 ? (
          <Txt variant="small" color={theme.muted}>
            {t("detail_evidence_empty")}
          </Txt>
        ) : (
          <View>
            {discovery.evidence.map((item, position) => {
              const Icon = EVIDENCE_ICON[item.kind];
              return (
                <View
                  key={item.id}
                  style={[
                    styles.evidenceRow,
                    position > 0 && {
                      borderTopColor: theme.border,
                      borderTopWidth: StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <Icon size={17} color={theme.text} strokeWidth={1.8} />
                  <Txt variant="smallStrong" numberOfLines={1} style={styles.flex}>
                    {item.kind === "photo" && draft?.photoUri ? t("evidence_photo") : item.name}
                  </Txt>
                  <Overline>{evidenceLabel(t, item.kind)}</Overline>
                </View>
              );
            })}
          </View>
        )}
      </Block>

      {discovery.sources.length > 0 ? (
        <Block index={next()} title={t("detail_sources")}>
          <Numbered items={discovery.sources} />
          {discovery.collectionMethod ? (
            <View style={styles.method}>
              <Overline>{t("detail_method")}</Overline>
              <Txt variant="small" color={theme.textSecondary}>
                {discovery.collectionMethod}
              </Txt>
            </View>
          ) : null}
        </Block>
      ) : null}

      <Block index={next()} title={t("detail_history")}>
        <View>
          {discovery.history.map((event, position) => {
            const last = position === discovery.history.length - 1;
            return (
              <View key={event.id} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View
                    style={[
                      styles.timelineDot,
                      {
                        backgroundColor: last ? palette.teal : theme.background,
                        borderColor: last ? palette.teal : theme.text,
                      },
                    ]}
                  />
                  {last ? null : (
                    <View style={[styles.timelineLine, { backgroundColor: theme.text }]} />
                  )}
                </View>
                <View style={styles.timelineBody}>
                  <Overline>{formatDate(event.at, locale)}</Overline>
                  <Txt variant="bodyStrong">{statusLabel(t, event.status)}</Txt>
                  <Txt variant="small" color={theme.muted}>
                    {event.actor}
                  </Txt>
                  {event.note ? (
                    <Txt variant="small" color={theme.textSecondary} style={styles.timelineNote}>
                      {event.note}
                    </Txt>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </Block>

      <Pressable
        onPress={() =>
          router.push({
            pathname: "/u/[slug]",
            params: { slug: memberSlug(discovery.author.name) },
          })
        }
        accessibilityRole="button"
        accessibilityLabel={t("detail_author")}
        style={({ pressed }) => [
          styles.author,
          { borderColor: theme.text, backgroundColor: theme.card },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.authorTop}>
          <View style={styles.flex}>
            <Overline>{t("detail_author")}</Overline>
            <Txt variant="cardTitle">{discovery.author.name}</Txt>
          </View>
          <ChevronRight size={18} color={theme.text} />
        </View>
        <Stub left={discovery.author.ref} right={t("common_demo")} top />
      </Pressable>
    </Screen>
  );
}

function Block({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <View style={styles.block}>
      <SectionRule index={index} title={title} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  missing: { alignItems: "center", gap: Spacing.three, paddingVertical: Spacing.six },
  photoWrap: { height: 230, borderRadius: 8, overflow: "hidden" },
  photo: { width: "100%", height: "100%" },
  stamp: { position: "absolute", right: Spacing.three, bottom: Spacing.three },
  heading: { gap: Spacing.three },
  title: { fontFamily: Fonts.heading, fontSize: 30, lineHeight: 35, letterSpacing: -0.8 },
  draftNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    borderLeftWidth: 3,
    borderLeftColor: palette.teal,
    paddingLeft: Spacing.three,
    paddingVertical: Spacing.one,
  },
  block: { gap: Spacing.two },
  prose: { lineHeight: 24 },
  evidenceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 48,
  },
  method: { gap: 4, marginTop: Spacing.two },
  timelineRow: { flexDirection: "row", gap: Spacing.three },
  timelineRail: { alignItems: "center", width: 12 },
  timelineDot: { width: 12, height: 12, borderWidth: 1.5, borderRadius: 2, marginTop: 2 },
  timelineLine: { width: 1.5, flex: 1 },
  timelineBody: { flex: 1, gap: 2, paddingBottom: Spacing.four },
  timelineNote: { marginTop: 4 },
  author: { borderWidth: 1.5, borderRadius: 8, paddingHorizontal: Spacing.three },
  authorTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingVertical: Spacing.three,
  },
});
