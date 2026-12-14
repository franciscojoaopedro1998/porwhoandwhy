import { palette } from "@pww/design-tokens";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pencil, Share2, Star } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Share, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatCompact, formatDate, initials } from "@/lib/format";
import { categoryLabel, roleLabel } from "@/lib/labels";
import { Button, IconButton, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  DetailBar,
  Ledger,
  Overline,
  SectionRule,
  Stamp,
  Stub,
  Tag,
  ThreadMark,
  UnderlineTabs,
} from "@/ui/dossier";

import { useFollowing } from "./following";
import {
  findPublicProfile,
  isOrganizationProfile,
  isOwnProfile,
  type PublicProfile,
  publicationsOf,
  ratingAverage,
} from "./public-data";

type Tab = "publications" | "reviews" | "about";

/** Perfil público como ficha de identidade: cartão escuro, livro de totais e registos numerados. */
export function PublicProfileScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { session } = useAuth();
  const { following, toggle } = useFollowing();
  const [tab, setTab] = useState<Tab>("publications");

  const profile = slug ? findPublicProfile(slug) : undefined;

  if (!profile) {
    return (
      <Screen bottom="stack">
        <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
        <View style={styles.missing}>
          <BrandMark size={56} />
          <Txt variant="bodyStrong">{t("public_profile_not_found")}</Txt>
        </View>
      </Screen>
    );
  }

  const org = isOrganizationProfile(profile);
  const own = isOwnProfile(profile, session?.user.name);
  const isFollowing = following.includes(profile.slug);
  const publications = publicationsOf(profile);
  const avg = ratingAverage(profile);
  const since = String(new Date(profile.since).getFullYear());
  const rate = profile.stats.published
    ? Math.round((profile.stats.verified / profile.stats.published) * 100)
    : 0;

  const share = () => {
    void Share.share({
      message: `${profile.name} · POR WHO? & WHY?\nhttps://porwhowhy.ao/u/${profile.slug}`,
    });
  };

  const tabs: { value: Tab; label: string }[] = [
    {
      value: "publications",
      label: `${t("public_profile_tab_publications")} ${publications.length}`,
    },
    ...(org
      ? []
      : [
          {
            value: "reviews" as const,
            label: `${t("public_profile_tab_reviews")} ${profile.reviews.length}`,
          },
        ]),
    { value: "about", label: t("public_profile_tab_about") },
  ];

  return (
    <Screen bottom="stack">
      <DetailBar
        onBack={() => router.back()}
        backLabel={t("action_back")}
        reference={profile.ref}
        right={<IconButton icon={Share2} label={t("public_profile_share")} onPress={share} />}
      />

      <View
        style={[
          styles.card,
          { backgroundColor: theme.panel, borderColor: theme.panelBorder, borderWidth: 1 },
        ]}
      >
        <View style={styles.cardTop}>
          <View style={[styles.monogram, org && styles.monogramOrg]}>
            <Txt style={styles.monogramText}>{initials(profile.name)}</Txt>
          </View>
          <BrandMark size={30} tone="inverted" />
        </View>
        <View style={styles.cardBody}>
          <Overline color="rgba(255,255,255,0.6)">
            {`${roleLabel(t, profile.role)} · ${t(org ? "public_profile_organization" : "public_profile_member")}`}
          </Overline>
          <Txt style={styles.name}>{profile.name}</Txt>
          <View style={styles.cardMeta}>
            <ThreadMark width={28} />
            <Txt variant="small" color="rgba(255,255,255,0.75)" style={styles.flex}>
              {`${profile.province}, Angola · ${t("public_profile_since", { year: since })}`}
            </Txt>
          </View>
        </View>
        {profile.verified ? (
          <View style={styles.cardStamp}>
            <Stamp label={t("status_verified")} tone="teal" solid tilt={-6} />
          </View>
        ) : null}
        <View style={styles.cardStub}>
          <Txt variant="mono" color="rgba(255,255,255,0.55)" style={styles.cardStubText}>
            {profile.ref}
          </Txt>
          <Txt variant="mono" color="rgba(255,255,255,0.55)" style={styles.cardStubText}>
            {t("common_demo")}
          </Txt>
        </View>
      </View>

      <View style={styles.actions}>
        {own ? (
          <Button
            label={t("profile_edit")}
            icon={Pencil}
            variant="secondary"
            onPress={() => router.navigate("/profile")}
            style={styles.flex}
          />
        ) : (
          <Button
            label={t(isFollowing ? "public_profile_following" : "public_profile_follow")}
            variant={isFollowing ? "secondary" : "primary"}
            onPress={() => toggle(profile.slug)}
            style={styles.flex}
          />
        )}
        <Button
          label={t("action_share")}
          icon={Share2}
          variant="secondary"
          onPress={share}
          style={styles.flex}
        />
      </View>

      <Txt variant="body" color={theme.textSecondary} style={styles.prose}>
        {profile.bio}
      </Txt>

      {!org ? (
        <Overline>
          {profile.followers === 0 && !isFollowing
            ? t("public_profile_no_followers")
            : t("public_profile_followers", {
                count: formatCompact(profile.followers + (isFollowing ? 1 : 0), locale),
              })}
        </Overline>
      ) : null}

      {org ? (
        <Ledger
          cells={[
            { value: publications.length, label: t("public_profile_stat_missions_published") },
            { value: profile.stats.sold, label: t("public_profile_stat_purchases") },
            { value: avg ? avg.toFixed(1) : "—", label: t("public_profile_stat_rating") },
          ]}
        />
      ) : (
        <View>
          <Ledger
            cells={[
              { value: profile.stats.published, label: t("public_profile_stat_published") },
              {
                value: profile.stats.verified,
                label: `${t("public_profile_stat_verified")} · ${rate}%`,
                accent: true,
              },
              { value: profile.stats.sold, label: t("public_profile_stat_sold") },
            ]}
          />
          <Ledger
            cells={[
              {
                value: profile.showEarnings
                  ? formatAOA(profile.stats.earnings, locale)
                  : t("public_profile_private"),
                label: t("public_profile_stat_earnings"),
              },
              {
                value: profile.stats.missionsCompleted,
                label: t("public_profile_stat_missions"),
              },
              { value: avg ? avg.toFixed(1) : "—", label: t("public_profile_stat_rating") },
            ]}
          />
        </View>
      )}

      <UnderlineTabs options={tabs} value={tab} onChange={setTab} scroll />

      {tab === "publications" ? (
        publications.length === 0 ? (
          <View style={styles.empty}>
            <BrandMark size={48} />
            <Txt variant="bodyStrong">{t("public_profile_no_publications")}</Txt>
            <Txt variant="small" color={theme.textSecondary} style={styles.center}>
              {t("public_profile_no_publications_body")}
            </Txt>
          </View>
        ) : (
          <View style={[styles.list, { borderTopColor: theme.text }]}>
            {publications.map((item, position) => (
              <Pressable
                key={item.id}
                onPress={() =>
                  router.push(
                    item.kind === "mission"
                      ? { pathname: "/m/[id]", params: { id: item.id } }
                      : { pathname: "/d/[id]", params: { id: item.id } },
                  )
                }
                accessibilityRole="button"
                accessibilityLabel={item.title}
                style={({ pressed }) => [
                  styles.row,
                  { borderBottomColor: theme.border },
                  pressed && styles.pressed,
                ]}
              >
                <Txt variant="mono" color={palette.teal} style={styles.rowIndex}>
                  {String(position + 1).padStart(2, "0")}
                </Txt>
                <View style={styles.rowBody}>
                  <Overline numberOfLines={1}>
                    {`${item.kind === "mission" ? t("public_profile_mission") : categoryLabel(t, item.category)} · ${item.region}`}
                  </Overline>
                  <Txt variant="cardTitle" numberOfLines={2}>
                    {item.title}
                  </Txt>
                  <Txt variant="small" color={theme.textSecondary} numberOfLines={2}>
                    {item.summary}
                  </Txt>
                  <Txt variant="mono" color={theme.muted} style={styles.rowDate}>
                    {formatDate(item.date, locale)}
                  </Txt>
                </View>
              </Pressable>
            ))}
          </View>
        )
      ) : null}

      {tab === "reviews" ? (
        <View style={styles.section}>
          <RatingSummary profile={profile} />
          <View style={[styles.list, { borderTopColor: theme.text }]}>
            {profile.reviews.map((review) => (
              <View key={review.id} style={[styles.review, { borderBottomColor: theme.border }]}>
                <View style={styles.reviewTop}>
                  <Txt variant="bodyStrong" style={styles.flex}>
                    {review.author}
                  </Txt>
                  <Stars value={review.rating} />
                </View>
                <Txt variant="body" color={theme.textSecondary} style={styles.prose}>
                  {review.text}
                </Txt>
                <Overline>
                  {[
                    formatDate(review.at, locale),
                    review.about ? t("public_profile_review_about", { title: review.about }) : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Overline>
              </View>
            ))}
          </View>
          <Txt variant="caption" color={theme.muted}>
            {t("public_profile_reviews_policy")}
          </Txt>
        </View>
      ) : null}

      {tab === "about" ? (
        <View style={styles.section}>
          {profile.skills.length > 0 ? (
            <View style={styles.block}>
              <SectionRule index={1} title={t("public_profile_skills")} />
              <View style={styles.tags}>
                {profile.skills.map((skill) => (
                  <Tag key={skill} label={skill} />
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.block}>
            <SectionRule
              index={profile.skills.length > 0 ? 2 : 1}
              title={t("public_profile_languages")}
            />
            <Txt variant="body" color={theme.textSecondary}>
              {profile.languages.join(" · ")}
            </Txt>
          </View>

          {profile.badges.length > 0 ? (
            <View style={styles.block}>
              <SectionRule
                index={profile.skills.length > 0 ? 3 : 2}
                title={t("public_profile_badges")}
              />
              <View style={styles.tags}>
                {profile.badges.map((badge, position) => (
                  <Stamp key={badge} label={badge} tone="ink" tilt={position % 2 ? 2 : -2} />
                ))}
              </View>
            </View>
          ) : null}

          <View style={[styles.stubBox, { borderColor: theme.border }]}>
            <Stub
              left={`${profile.ref} · ${profile.province}`}
              right={t("public_profile_since", { year: since })}
            />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const theme = useTheme();
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          color={theme.text}
          fill={star <= Math.round(value) ? theme.text : "transparent"}
          strokeWidth={1.6}
        />
      ))}
    </View>
  );
}

function RatingSummary({ profile }: { profile: PublicProfile }) {
  const theme = useTheme();
  const { t } = useI18n();
  const avg = ratingAverage(profile);
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: profile.reviews.filter((review) => review.rating === star).length,
  }));
  const max = Math.max(1, ...counts.map((item) => item.count));

  return (
    <View style={styles.rating}>
      <View style={styles.ratingAverage}>
        <Txt style={[styles.ratingValue, { color: theme.text }]}>{avg ? avg.toFixed(1) : "—"}</Txt>
        <Stars value={avg} />
        <Overline>{t("public_profile_reviews_count", { count: profile.reviews.length })}</Overline>
      </View>
      <View style={styles.ratingBars}>
        {counts.map(({ star, count }) => (
          <View key={star} style={styles.ratingRow}>
            <Txt variant="mono" color={theme.muted} style={styles.ratingStar}>
              {star}
            </Txt>
            <View style={[styles.ratingTrack, { backgroundColor: theme.border }]}>
              <View
                style={[
                  styles.ratingFill,
                  { width: `${(count / max) * 100}%`, backgroundColor: theme.text },
                ]}
              />
            </View>
            <Txt variant="mono" color={theme.muted} style={styles.ratingCount}>
              {count}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  pressed: { opacity: 0.7 },
  prose: { lineHeight: 24 },
  missing: { alignItems: "center", gap: Spacing.three, paddingVertical: Spacing.six },
  card: {
    backgroundColor: palette.obsidian,
    borderRadius: 12,
    overflow: "hidden",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    padding: Spacing.four,
    paddingBottom: Spacing.two,
  },
  monogram: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  monogramOrg: { borderRadius: 8 },
  monogramText: { fontFamily: Fonts.heading, fontSize: 24, color: palette.white },
  cardBody: { gap: Spacing.two, paddingHorizontal: Spacing.four, paddingBottom: Spacing.four },
  name: {
    fontFamily: Fonts.heading,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.8,
    color: palette.white,
  },
  cardMeta: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  cardStamp: { position: "absolute", right: Spacing.four, top: 92 },
  cardStub: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderTopColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
  },
  cardStubText: { fontSize: 10, letterSpacing: 1 },
  actions: { flexDirection: "row", gap: Spacing.two },
  empty: { alignItems: "center", gap: Spacing.two, paddingVertical: Spacing.five },
  list: { borderTopWidth: 2 },
  row: {
    flexDirection: "row",
    gap: Spacing.three,
    paddingVertical: Spacing.three + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowIndex: { fontSize: 12, marginTop: 2, width: 20 },
  rowBody: { flex: 1, gap: 4 },
  rowDate: { fontSize: 10, letterSpacing: 0.8, marginTop: 2 },
  section: { gap: Spacing.four },
  block: { gap: Spacing.two },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  review: {
    gap: Spacing.two,
    paddingVertical: Spacing.three + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  reviewTop: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  stars: { flexDirection: "row", gap: 2 },
  stubBox: { borderWidth: 1, borderRadius: 8, paddingHorizontal: Spacing.three },
  rating: { flexDirection: "row", gap: Spacing.four, alignItems: "center" },
  ratingAverage: { alignItems: "flex-start", gap: 4 },
  ratingValue: { fontFamily: Fonts.heading, fontSize: 44, lineHeight: 48, letterSpacing: -1.5 },
  ratingBars: { flex: 1, gap: 5 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  ratingStar: { width: 10, fontSize: 11 },
  ratingTrack: { flex: 1, height: 4, overflow: "hidden" },
  ratingFill: { height: "100%" },
  ratingCount: { width: 18, textAlign: "right", fontSize: 11 },
});
