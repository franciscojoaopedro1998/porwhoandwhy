import { memberSlug } from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  Briefcase,
  CalendarDays,
  ChevronRight,
  Eye,
  EyeOff,
  FileCheck2,
  Languages,
  MapPin,
  Pencil,
  Share2,
  ShoppingBag,
  Star,
  Target,
  Users,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, Share, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { Radius, Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { useTheme } from "@/hooks/use-theme";
import { type MessageKey, useI18n } from "@/i18n";
import { formatAOA, formatCompact, formatDate, initials } from "@/lib/format";
import { categoryLabel, roleLabel } from "@/lib/labels";
import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  IconButton,
  type IconComponent,
  Kicker,
  Screen,
  Txt,
} from "@/ui";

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
        <View style={styles.topBar}>
          <IconButton icon={ArrowLeft} label={t("action_back")} onPress={() => router.back()} />
        </View>
        <Card>
          <Txt variant="bodyStrong">{t("public_profile_not_found")}</Txt>
        </Card>
      </Screen>
    );
  }

  const org = isOrganizationProfile(profile);
  const own = isOwnProfile(profile, session?.user.name);
  const isFollowing = following.includes(profile.slug);
  const publications = publicationsOf(profile);
  const avg = ratingAverage(profile);
  const rate = profile.stats.published
    ? Math.round((profile.stats.verified / profile.stats.published) * 100)
    : 0;

  const share = () => {
    void Share.share({
      message: `${profile.name} · POR WHO? & WHY?\nhttps://porwhowhy.ao/u/${profile.slug}`,
    });
  };

  const tabs: { id: Tab; label: string; count?: number }[] = [
    {
      id: "publications",
      label: t("public_profile_tab_publications"),
      count: publications.length,
    },
    ...(org
      ? []
      : [
          {
            id: "reviews" as const,
            label: t("public_profile_tab_reviews"),
            count: profile.reviews.length,
          },
        ]),
    { id: "about", label: t("public_profile_tab_about") },
  ];

  return (
    <Screen bottom="stack">
      <View style={styles.topBar}>
        <IconButton icon={ArrowLeft} label={t("action_back")} onPress={() => router.back()} />
        <View style={styles.topActions}>
          <IconButton
            icon={Share2}
            label={t("public_profile_share")}
            onPress={share}
            variant="plain"
          />
        </View>
      </View>

      <View>
        <ProfileCover />
        <View style={styles.identity}>
          <View
            style={[
              styles.avatarRing,
              { backgroundColor: theme.background, borderColor: theme.background },
            ]}
          >
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: org ? theme.ink : theme.surface,
                  borderRadius: org ? Radius.lg : 44,
                },
              ]}
            >
              <Txt color={org ? theme.inkForeground : theme.text} style={styles.avatarText}>
                {initials(profile.name)}
              </Txt>
            </View>
          </View>

          <View style={styles.nameRow}>
            <Txt variant="title" style={styles.name}>
              {profile.name}
            </Txt>
            {profile.verified ? <BadgeCheck size={21} color={theme.accentInk} /> : null}
          </View>

          <Txt variant="smallStrong" color={theme.textSecondary}>
            {roleLabel(t, profile.role)} ·{" "}
            {t(org ? "public_profile_organization" : "public_profile_member")}
          </Txt>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <MapPin size={13} color={theme.muted} />
              <Txt variant="caption" color={theme.muted}>
                {profile.province}, Angola
              </Txt>
            </View>
            <View style={styles.metaItem}>
              <CalendarDays size={13} color={theme.muted} />
              <Txt variant="caption" color={theme.muted}>
                {t("public_profile_since", {
                  year: String(new Date(profile.since).getFullYear()),
                })}
              </Txt>
            </View>
            <Txt variant="mono" color={theme.muted}>
              {profile.ref}
            </Txt>
          </View>

          {profile.badges.length > 0 ? (
            <View style={styles.badges}>
              {profile.badges.map((badge) => (
                <Badge key={badge} label={badge} tone="teal" />
              ))}
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.actions}>
        {own ? (
          <Button
            label={t("profile_edit")}
            icon={Pencil}
            variant="secondary"
            onPress={() => router.navigate("/profile")}
            style={styles.action}
          />
        ) : (
          <Button
            label={t(isFollowing ? "public_profile_following" : "public_profile_follow")}
            variant={isFollowing ? "secondary" : "primary"}
            onPress={() => toggle(profile.slug)}
            style={styles.action}
          />
        )}
        <Button
          label={t("action_share")}
          icon={Share2}
          variant="secondary"
          onPress={share}
          style={styles.action}
        />
      </View>

      <Txt variant="body" color={theme.textSecondary}>
        {profile.bio}
      </Txt>

      {!org ? (
        <View style={styles.followersRow}>
          <Users size={15} color={theme.muted} />
          <Txt variant="small" color={theme.muted}>
            {profile.followers === 0 && !isFollowing
              ? t("public_profile_no_followers")
              : t("public_profile_followers", {
                  count: formatCompact(profile.followers + (isFollowing ? 1 : 0), locale),
                })}
          </Txt>
        </View>
      ) : null}

      {org ? (
        <View style={styles.statsGrid}>
          <StatTile
            icon={Target}
            label={t("public_profile_stat_missions_published")}
            value={String(publications.length)}
          />
          <StatTile
            icon={ShoppingBag}
            label={t("public_profile_stat_purchases")}
            value={String(profile.stats.sold)}
          />
          <StatTile
            icon={Briefcase}
            label={t("public_profile_stat_rating")}
            value={avg ? avg.toFixed(1) : "—"}
            hint={
              profile.reviews.length
                ? t("public_profile_reviews_count", { count: profile.reviews.length })
                : t("public_profile_no_reviews")
            }
          />
          <StatTile
            icon={CalendarDays}
            label={t("public_profile_since_label")}
            value={String(new Date(profile.since).getFullYear())}
          />
        </View>
      ) : (
        <View style={styles.statsGrid}>
          <StatTile
            icon={FileCheck2}
            label={t("public_profile_stat_published")}
            value={String(profile.stats.published)}
          />
          <StatTile
            icon={BadgeCheck}
            label={t("public_profile_stat_verified")}
            value={String(profile.stats.verified)}
            hint={t("public_profile_stat_verified_rate", { rate: String(rate) })}
          />
          <StatTile
            icon={ShoppingBag}
            label={t("public_profile_stat_sold")}
            value={String(profile.stats.sold)}
          />
          <StatTile
            icon={Banknote}
            label={t("public_profile_stat_earnings")}
            value={
              profile.showEarnings
                ? formatAOA(profile.stats.earnings, locale)
                : t("public_profile_private")
            }
            hint={
              profile.showEarnings
                ? t("public_profile_earnings_public")
                : t("public_profile_earnings_private")
            }
            hintIcon={profile.showEarnings ? Eye : EyeOff}
          />
          <StatTile
            icon={Target}
            label={t("public_profile_stat_missions")}
            value={String(profile.stats.missionsCompleted)}
          />
          <StatTile
            icon={Briefcase}
            label={t("public_profile_stat_rating")}
            value={avg ? avg.toFixed(1) : "—"}
            hint={
              profile.reviews.length
                ? t("public_profile_reviews_count", { count: profile.reviews.length })
                : t("public_profile_no_reviews")
            }
          />
        </View>
      )}

      <View style={[styles.tabs, { borderBottomColor: theme.border }]}>
        {tabs.map((item) => {
          const active = item.id === tab;
          return (
            <Pressable
              key={item.id}
              onPress={() => setTab(item.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={styles.tab}
            >
              <Txt
                variant="smallStrong"
                color={active ? theme.text : theme.muted}
                numberOfLines={1}
              >
                {item.label}
                {item.count !== undefined ? (
                  <Txt variant="caption" color={theme.muted}>
                    {" "}
                    {item.count}
                  </Txt>
                ) : null}
              </Txt>
              {active ? <View style={[styles.tabLine, { backgroundColor: theme.accent }]} /> : null}
            </Pressable>
          );
        })}
      </View>

      {tab === "publications" ? (
        publications.length === 0 ? (
          <Card variant="surface">
            <EmptyState
              title={t("public_profile_no_publications")}
              body={t("public_profile_no_publications_body")}
            />
          </Card>
        ) : (
          <View style={styles.publications}>
            {publications.map((item) => (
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
                style={({ pressed }) => pressed && styles.pressed}
              >
                <Card style={styles.publicationCard}>
                  <View style={styles.publicationTop}>
                    <Txt variant="caption" color={theme.muted} numberOfLines={1}>
                      {item.kind === "mission"
                        ? t("public_profile_mission")
                        : categoryLabel(t, item.category)}
                      {" · "}
                      {item.region}
                    </Txt>
                    <ChevronRight size={15} color={theme.muted} />
                  </View>
                  <Txt variant="cardTitle" numberOfLines={2}>
                    {item.title}
                  </Txt>
                  <Txt variant="small" color={theme.textSecondary} numberOfLines={2}>
                    {item.summary}
                  </Txt>
                  <Txt variant="caption" color={theme.muted}>
                    {formatDate(item.date, locale)}
                  </Txt>
                </Card>
              </Pressable>
            ))}
          </View>
        )
      ) : null}

      {tab === "reviews" ? (
        <View style={styles.section}>
          <Card>
            <RatingSummary profile={profile} />
          </Card>

          {profile.reviews.map((review) => (
            <Card key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <Txt variant="smallStrong">{review.author}</Txt>
                <Txt variant="caption" color={theme.muted}>
                  {formatDate(review.at, locale)}
                </Txt>
              </View>
              <Stars value={review.rating} />
              <Txt variant="small" color={theme.textSecondary} style={styles.reviewText}>
                {review.text}
              </Txt>
              {review.about ? (
                <Txt variant="caption" color={theme.muted}>
                  {t("public_profile_review_about", { title: review.about })}
                </Txt>
              ) : null}
            </Card>
          ))}

          <Txt variant="caption" color={theme.muted}>
            {t("public_profile_reviews_policy")}
          </Txt>
        </View>
      ) : null}

      {tab === "about" ? (
        <View style={styles.section}>
          {profile.skills.length > 0 ? (
            <Card>
              <Txt variant="cardTitle">{t("public_profile_skills")}</Txt>
              <View style={styles.skills}>
                {profile.skills.map((skill) => (
                  <Badge key={skill} label={skill} tone="neutral" />
                ))}
              </View>
            </Card>
          ) : null}

          <Card>
            <View style={styles.languageTitle}>
              <Languages size={16} color={theme.text} />
              <Txt variant="cardTitle">{t("public_profile_languages")}</Txt>
            </View>
            <Txt variant="small" color={theme.textSecondary}>
              {profile.languages.join(" · ")}
            </Txt>
          </Card>

          {profile.badges.length > 0 ? (
            <Card>
              <Txt variant="cardTitle">{t("public_profile_badges")}</Txt>
              <View style={styles.skills}>
                {profile.badges.map((badge) => (
                  <Badge key={badge} label={badge} tone="teal" dot />
                ))}
              </View>
            </Card>
          ) : null}

          <Divider />

          <View style={styles.aboutMeta}>
            <Txt variant="caption" color={theme.muted}>
              {profile.ref} · {profile.province}, Angola
            </Txt>
            <Txt variant="caption" color={theme.muted}>
              {t("public_profile_since", {
                year: String(new Date(profile.since).getFullYear()),
              })}
            </Txt>
          </View>

          <Button
            label={t("public_profile_share")}
            icon={Share2}
            variant="secondary"
            full
            onPress={share}
          />
        </View>
      ) : null}

      <Badge label={t("common_demo")} tone="neutral" />
    </Screen>
  );
}

function ProfileCover() {
  const theme = useTheme();
  return (
    <View style={[styles.cover, { backgroundColor: theme.ink }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 148"
        preserveAspectRatio="none"
        style={styles.coverSvg}
      >
        <Path
          d="M0 112 L82 66 L156 100 L238 38 L318 84 L400 30"
          fill="none"
          stroke="white"
          strokeOpacity={0.22}
          strokeWidth={1}
        />
        <Path
          d="M0 52 L96 94 L176 48 L258 112 L340 58 L400 76"
          fill="none"
          stroke="white"
          strokeOpacity={0.12}
          strokeWidth={0.8}
        />
        {[82, 156, 238, 318].map((x, index) => (
          <Circle
            key={x}
            cx={x}
            cy={[66, 100, 38, 84][index]}
            r={index === 2 ? 4 : 2.5}
            fill={index === 2 ? "#00C7B7" : "#FFFFFF"}
            fillOpacity={index === 2 ? 1 : 0.5}
          />
        ))}
      </Svg>
      <Txt style={[styles.coverQuestion, { color: `${theme.accent}2E` }]}>?</Txt>
    </View>
  );
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          color="#E8A200"
          fill={star <= Math.round(value) ? "#E8A200" : "transparent"}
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
        <Txt style={styles.ratingValue}>{avg ? avg.toFixed(1) : "—"}</Txt>
        <Stars value={avg} />
        <Txt variant="caption" color={theme.muted}>
          {t("public_profile_reviews_count", { count: profile.reviews.length })}
        </Txt>
      </View>
      <View style={styles.ratingBars}>
        {counts.map(({ star, count }) => (
          <View key={star} style={styles.ratingRow}>
            <Txt variant="caption" color={theme.muted} style={styles.ratingStar}>
              {star}
            </Txt>
            <View style={[styles.ratingTrack, { backgroundColor: theme.border }]}>
              <View
                style={[
                  styles.ratingFill,
                  { width: `${(count / max) * 100}%`, backgroundColor: "#E8A200" },
                ]}
              />
            </View>
            <Txt variant="caption" color={theme.muted} style={styles.ratingCount}>
              {count}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  hintIcon: HintIcon,
}: {
  icon: IconComponent;
  label: string;
  value: string;
  hint?: string;
  hintIcon?: IconComponent;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.statTile, { borderColor: theme.border }]}>
      <View style={styles.statLabel}>
        <Icon size={13} color={theme.muted} />
        <Txt variant="caption" color={theme.muted} numberOfLines={1} style={styles.statLabelText}>
          {label}
        </Txt>
      </View>
      <Txt style={styles.statValue} numberOfLines={1}>
        {value}
      </Txt>
      {hint ? (
        <View style={styles.statHint}>
          {HintIcon ? <HintIcon size={11} color={theme.muted} /> : null}
          <Txt variant="caption" color={theme.muted} numberOfLines={2}>
            {hint}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topActions: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  cover: {
    height: 142,
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  coverSvg: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  coverQuestion: {
    position: "absolute",
    right: -4,
    bottom: -54,
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 150,
    lineHeight: 170,
    letterSpacing: -6,
  },
  identity: { marginTop: -44, paddingHorizontal: 2, gap: 5 },
  avatarRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 82,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontFamily: "Manrope_800ExtraBold", fontSize: 27, letterSpacing: -0.8 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 5 },
  name: { flexShrink: 1 },
  metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: Spacing.two },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 3 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 4 },
  actions: { flexDirection: "row", gap: Spacing.two },
  action: { flex: 1 },
  followersRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  statTile: {
    width: "48.4%",
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.three,
    gap: 3,
  },
  statLabel: { flexDirection: "row", alignItems: "center", gap: 4 },
  statLabelText: { flexShrink: 1 },
  statValue: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 21,
    letterSpacing: -0.6,
    lineHeight: 26,
  },
  statHint: { flexDirection: "row", alignItems: "center", gap: 3 },
  tabs: { flexDirection: "row", borderBottomWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, paddingVertical: Spacing.two, alignItems: "center", gap: Spacing.two },
  tabLine: { height: 2, alignSelf: "stretch", marginHorizontal: 10, borderRadius: 2 },
  section: { gap: Spacing.three },
  publications: { gap: Spacing.two },
  publicationCard: { gap: 5 },
  publicationTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  pressed: { opacity: 0.75 },
  rating: { gap: Spacing.four },
  ratingAverage: { alignItems: "center", gap: 3 },
  ratingValue: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 42,
    lineHeight: 48,
    letterSpacing: -1.4,
  },
  stars: { flexDirection: "row", gap: 2 },
  ratingBars: { gap: 5 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  ratingStar: { width: 10 },
  ratingTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  ratingFill: { height: "100%", borderRadius: 3 },
  ratingCount: { width: 14, textAlign: "right" },
  reviewCard: { gap: Spacing.two },
  reviewTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  reviewText: { lineHeight: 21 },
  skills: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  languageTitle: { flexDirection: "row", alignItems: "center", gap: 6 },
  aboutMeta: { gap: 2 },
});
