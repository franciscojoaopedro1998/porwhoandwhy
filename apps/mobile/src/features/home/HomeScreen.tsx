import { useRouter } from "expo-router";
import { ArrowRight, BadgeCheck, Bell, MapPin, Plus, Sparkles } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { draftAsDiscovery, useDrafts } from "@/features/capture";
import { DEMO_DISCOVERIES, type Discovery, discoveriesByAuthor } from "@/features/discover";
import { useAppliedMissions } from "@/features/missions";
import { DEMO_MISSIONS } from "@/features/missions/data";
import { DEMO_NOTIFICATIONS } from "@/features/notifications";
import { useNotificationReadState } from "@/features/notifications/read-state";
import { demoMember } from "@/features/profile";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatShortDate } from "@/lib/format";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  IconButton,
  Kicker,
  Screen,
  SectionHeader,
  Txt,
} from "@/ui";

import { type FeedEntry, FeedMasonry } from "./components/FeedMasonry";

type FeedFilter = "all" | "nearby" | "verified";

function luandaGreeting(t: ReturnType<typeof useI18n>["t"]) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "Africa/Luanda",
    }).format(new Date()),
  );
  if (hour < 12) return t("greeting_morning");
  if (hour < 19) return t("greeting_afternoon");
  return t("greeting_evening");
}

function isNearby(discovery: Discovery) {
  return (discovery.location?.label ?? "").toLowerCase().includes("luanda");
}

/**
 * Alterna categorias sem perder a ordem dentro de cada uma — o feed deixa de abrir com
 * três cartões iguais e o ritmo do masonry melhora. A categoria mais frequente fica nas
 * "folgas" entre as outras.
 */
function spreadByCategory(items: Discovery[]) {
  const buckets = new Map<Discovery["category"], Discovery[]>();
  for (const item of items) {
    const bucket = buckets.get(item.category);
    if (bucket) bucket.push(item);
    else buckets.set(item.category, [item]);
  }

  const result: Discovery[] = [];
  let last: Discovery["category"] | null = null;

  while (result.length < items.length) {
    const options = [...buckets.entries()]
      .filter(([, list]) => list.length > 0)
      .sort((a, b) => b[1].length - a[1].length);
    if (options.length === 0) break;
    const chosen = options.find(([category]) => category !== last) ?? options[0];
    const next = chosen[1].shift();
    if (next) {
      result.push(next);
      last = chosen[0];
    }
  }

  return result;
}

export function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { drafts } = useDrafts();
  const { applied } = useAppliedMissions();
  const { read } = useNotificationReadState();
  const { session } = useAuth();
  const [filter, setFilter] = useState<FeedFilter>("all");

  const mine = useMemo(
    () =>
      [...drafts.map(draftAsDiscovery), ...discoveriesByAuthor(demoMember.ref)].sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt),
      ),
    [drafts],
  );

  const entries = useMemo<FeedEntry[]>(() => {
    const all = [...drafts.map(draftAsDiscovery), ...DEMO_DISCOVERIES];
    const filtered = all.filter((discovery) => {
      if (filter === "verified") {
        return discovery.status === "verified" || discovery.status === "buyer_confirmed";
      }
      if (filter === "nearby") return isNearby(discovery);
      return true;
    });
    const list: FeedEntry[] = (filter === "all" ? spreadByCategory(filtered) : filtered).map(
      (discovery) => ({ type: "discovery", discovery }),
    );
    if (list.length === 0) return list;
    // Azulejo de captura a meio do feed (empurra para o fluxo mais importante).
    list.splice(Math.min(5, list.length), 0, { type: "promo" });
    return list;
  }, [drafts, filter]);

  const verified = mine.filter((d) => d.status === "verified" || d.status === "buyer_confirmed");
  const opportunities = DEMO_MISSIONS.slice(0, 2);
  const unread = DEMO_NOTIFICATIONS.filter((n) => !read.includes(n.id)).length;
  const firstName = (session?.user.name ?? demoMember.fullName).split(" ")[0];

  const openDiscovery = (discovery: Discovery) =>
    router.push({ pathname: "/d/[id]", params: { id: discovery.id } });

  return (
    <Screen>
      <View style={styles.topBar}>
        <View style={styles.greeting}>
          <Txt variant="kicker" color={theme.muted}>
            {t("app_member_area")}
          </Txt>
          <Txt variant="bodyStrong">
            {luandaGreeting(t)}, {firstName}.
          </Txt>
        </View>
        <View style={styles.topActions}>
          <View>
            <IconButton
              icon={Bell}
              label={t("notif_title")}
              onPress={() => router.push("/notifications")}
            />
            {unread > 0 ? (
              <View style={[styles.unreadDot, { backgroundColor: theme.accent }]} />
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("nav_profile")}
            onPress={() => router.navigate("/profile")}
          >
            <Avatar name={session?.user.name ?? demoMember.fullName} />
          </Pressable>
        </View>
      </View>

      <View style={styles.heroText}>
        <Kicker color={theme.accentInk}>{t("feed_kicker")}</Kicker>
        <Txt variant="display">{t("feed_title")}</Txt>
        <Txt variant="body" color={theme.textSecondary}>
          {t("feed_subtitle")}
        </Txt>
      </View>

      <Pressable
        onPress={() => router.navigate("/submit")}
        accessibilityRole="button"
        accessibilityLabel={t("quick_cta")}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Card variant="ink" style={styles.quickCard}>
          <View style={styles.quickText}>
            <Kicker color={theme.accent}>{t("quick_kicker")}</Kicker>
            <Txt variant="heading" color={theme.inkForeground}>
              {t("quick_title")}
            </Txt>
            <Txt variant="caption" color="#B9BEBE">
              {t("quick_body")}
            </Txt>
          </View>
          <View style={[styles.quickButton, { backgroundColor: theme.accent }]}>
            <Plus size={26} color={theme.ink} strokeWidth={2.4} />
          </View>
        </Card>
      </Pressable>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <Chip
          label={t("feed_all")}
          icon={Sparkles}
          active={filter === "all"}
          onPress={() => setFilter("all")}
        />
        <Chip
          label={t("feed_nearby")}
          icon={MapPin}
          active={filter === "nearby"}
          onPress={() => setFilter("nearby")}
        />
        <Chip
          label={t("feed_verified")}
          icon={BadgeCheck}
          active={filter === "verified"}
          onPress={() => setFilter("verified")}
        />
      </ScrollView>

      <View style={styles.section}>
        <SectionHeader
          title={t("feed_section")}
          actionLabel={t("home_view_all")}
          onAction={() => router.navigate("/discover")}
        />
        {entries.length === 0 ? (
          <Card variant="surface">
            <Txt variant="bodyStrong">{t("feed_empty_title")}</Txt>
            <Txt variant="small" color={theme.textSecondary}>
              {t("feed_empty_body")}
            </Txt>
            <Button
              label={t("quick_cta")}
              icon={Plus}
              variant="primary"
              onPress={() => router.navigate("/submit")}
            />
          </Card>
        ) : (
          <FeedMasonry
            entries={entries}
            onOpenDiscovery={openDiscovery}
            onCapture={() => router.navigate("/submit")}
          />
        )}
      </View>

      <View style={styles.statsRow}>
        <StatTile label={t("stat_discoveries")} value={mine.length} />
        <StatTile label={t("stat_verified")} value={verified.length} accent />
        <StatTile label={t("stat_missions")} value={applied.length} />
      </View>

      <View style={styles.section}>
        <SectionHeader
          title={t("opportunities_title")}
          actionLabel={t("home_view_all")}
          onAction={() => router.navigate("/missions")}
        />
        <View style={styles.cards}>
          {opportunities.map((mission) => (
            <Pressable
              key={mission.id}
              onPress={() => router.push({ pathname: "/m/[id]", params: { id: mission.id } })}
              accessibilityRole="button"
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Card>
                <View style={styles.opportunityTop}>
                  <Badge
                    label={mission.fieldwork ? t("mission_field") : t("mission_remote")}
                    tone="teal"
                    dot
                  />
                  <View style={styles.region}>
                    <MapPin size={11} color={theme.muted} />
                    <Txt variant="caption" color={theme.muted}>
                      {mission.region}
                    </Txt>
                  </View>
                </View>
                <Txt variant="cardTitle">{mission.title}</Txt>
                <Txt variant="caption" color={theme.muted}>
                  {t("mission_by", { org: mission.organization })}
                </Txt>
                <View style={styles.opportunityFooter}>
                  <Txt variant="smallStrong">{formatAOA(mission.budget, locale)}</Txt>
                  <Txt variant="caption" color={theme.muted}>
                    {t("mission_deadline")} · {formatShortDate(mission.deadline, locale)}
                  </Txt>
                  <ArrowRight size={15} color={theme.text} />
                </View>
              </Card>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => router.push("/assistant")}
        accessibilityRole="button"
        accessibilityLabel={t("assistant_cta")}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Card variant="accent" style={styles.assistantCard}>
          <View style={[styles.assistantIcon, { backgroundColor: theme.background }]}>
            <Sparkles size={18} color={theme.accentInk} />
          </View>
          <View style={styles.assistantText}>
            <Txt variant="cardTitle">{t("assistant_title")}</Txt>
            <Txt variant="small" color={theme.textSecondary}>
              {t("assistant_body")}
            </Txt>
            <Txt variant="smallStrong" color={theme.accentInk} style={styles.assistantCta}>
              {t("assistant_cta")} →
            </Txt>
          </View>
        </Card>
      </Pressable>
    </Screen>
  );
}

function StatTile({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.statTile, { borderColor: theme.border }]}>
      <Txt style={[styles.statValue, { color: accent ? theme.accentInk : theme.text }]}>
        {String(value).padStart(2, "0")}
      </Txt>
      <Txt variant="caption" color={theme.muted} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  greeting: { gap: 1 },
  topActions: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  unreadDot: {
    position: "absolute",
    top: 1,
    right: 1,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  heroText: { gap: Spacing.two },
  quickCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 118,
  },
  quickText: { flex: 1, gap: 4 },
  quickButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },
  chips: { gap: Spacing.two, paddingRight: Spacing.three },
  section: { gap: Spacing.three },
  statsRow: { flexDirection: "row", gap: Spacing.two },
  statTile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  statValue: { fontFamily: "Manrope_800ExtraBold", fontSize: 27, letterSpacing: -0.8 },
  pressed: { opacity: 0.75 },
  cards: { gap: Spacing.two },
  opportunityTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  region: { flexDirection: "row", alignItems: "center", gap: 3 },
  opportunityFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  assistantCard: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.three },
  assistantIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  assistantText: { flex: 1, gap: 3 },
  assistantCta: { marginTop: Spacing.one },
});
