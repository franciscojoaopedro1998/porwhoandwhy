import { useRouter } from "expo-router";
import { ArrowUpRight, Bell } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { draftAsDiscovery, useDrafts } from "@/features/capture";
import { DEMO_DISCOVERIES, type Discovery, discoveriesByAuthor } from "@/features/discover";
import { MenuButton } from "@/features/drawer";
import { toCard, useOrgMissions } from "@/features/missions";
import { DEMO_NOTIFICATIONS } from "@/features/notifications";
import { useNotificationReadState } from "@/features/notifications/read-state";
import { demoMember } from "@/features/profile";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatShortDate } from "@/lib/format";
import { Avatar, IconButton, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  BrandCallout,
  Ledger,
  Masthead,
  Overline,
  SectionRule,
  ThreadMark,
  UnderlineTabs,
} from "@/ui/dossier";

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
  const { missions, assignments, takenOf } = useOrgMissions();
  const applied = assignments.filter((a) => a.mine);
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
  // Na página inicial, o valor mostrado é o que cada vaga recebe.
  const opportunities = missions
    .filter((m) => m.owner !== "me" && m.status === "published")
    .slice(0, 2)
    .map((m) => toCard(m, takenOf(m)));
  const unread = DEMO_NOTIFICATIONS.filter((n) => !read.includes(n.id)).length;
  const firstName = (session?.user.name ?? demoMember.fullName).split(" ")[0];

  const openDiscovery = (discovery: Discovery) =>
    router.push({ pathname: "/d/[id]", params: { id: discovery.id } });

  return (
    <Screen>
      <View style={styles.topBar}>
        <MenuButton />
        <View style={styles.greeting}>
          <Overline>{t("app_member_area")}</Overline>
          <Txt variant="bodyStrong" numberOfLines={1}>
            {luandaGreeting(t)}, {firstName}.
          </Txt>
        </View>
        <View>
          <IconButton
            icon={Bell}
            label={t("notif_title")}
            onPress={() => router.push("/notifications")}
          />
          {unread > 0 ? (
            <View
              style={[
                styles.unreadDot,
                { backgroundColor: theme.accent, borderColor: theme.background },
              ]}
            />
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

      <Masthead overline={t("feed_kicker")} title={t("feed_title")} subtitle={t("feed_subtitle")} />

      <BrandCallout
        overline={t("fc_new")}
        title={t("fc_new_question")}
        hint={t("fc_new_hint")}
        onPress={() => router.push({ pathname: "/capture/[id]", params: { id: "new" } })}
      />

      <Ledger
        cells={[
          { value: mine.length, label: t("stat_discoveries") },
          { value: verified.length, label: t("stat_verified"), accent: true },
          { value: applied.length, label: t("stat_missions") },
        ]}
      />

      <View style={styles.section}>
        <SectionRule
          index={1}
          title={t("feed_section")}
          actionLabel={t("home_view_all")}
          onAction={() => router.navigate("/discover")}
        />
        <UnderlineTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: t("feed_all") },
            { value: "nearby", label: t("feed_nearby") },
            { value: "verified", label: t("feed_verified") },
          ]}
        />
        {entries.length === 0 ? (
          <View style={styles.empty}>
            <BrandMark size={56} />
            <Txt variant="bodyStrong">{t("feed_empty_title")}</Txt>
            <Txt variant="small" color={theme.textSecondary} style={styles.center}>
              {t("feed_empty_body")}
            </Txt>
          </View>
        ) : (
          <FeedMasonry
            entries={entries}
            onOpenDiscovery={openDiscovery}
            onCapture={() => router.push({ pathname: "/capture/[id]", params: { id: "new" } })}
          />
        )}
      </View>

      <View style={styles.section}>
        <SectionRule
          index={2}
          title={t("opportunities_title")}
          actionLabel={t("home_view_all")}
          onAction={() => router.navigate("/missions")}
        />
        <View>
          {opportunities.map((mission, index) => (
            <Pressable
              key={mission.id}
              onPress={() => router.push({ pathname: "/m/[id]", params: { id: mission.id } })}
              accessibilityRole="button"
              accessibilityLabel={mission.title}
              style={({ pressed }) => [
                styles.order,
                { borderBottomColor: theme.border },
                pressed && styles.pressed,
              ]}
            >
              <Overline color={theme.accentInk}>{String(index + 1).padStart(2, "0")}</Overline>
              <View style={styles.flex}>
                <Overline numberOfLines={1}>
                  {mission.fieldwork ? t("mission_field") : t("mission_remote")} · {mission.region}
                </Overline>
                <Txt variant="cardTitle">{mission.title}</Txt>
                <Txt variant="caption" color={theme.muted}>
                  {t("mission_by", { org: mission.organization })} · {t("mission_deadline")}{" "}
                  {formatShortDate(mission.deadline, locale)}
                </Txt>
              </View>
              <View style={styles.amount}>
                <Txt style={styles.amountValue}>{formatAOA(mission.budget, locale)}</Txt>
                <ArrowUpRight size={16} color={theme.text} />
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => router.push("/assistant")}
        accessibilityRole="button"
        accessibilityLabel={t("assistant_cta")}
        style={({ pressed }) => [
          styles.assistant,
          { borderColor: theme.text },
          pressed && styles.pressed,
        ]}
      >
        <ThreadMark width={34} />
        <View style={styles.flex}>
          <Overline color={theme.accentInk}>{t("assistant_kicker")}</Overline>
          <Txt variant="cardTitle">{t("assistant_title")}</Txt>
          <Txt variant="small" color={theme.textSecondary}>
            {t("assistant_body")}
          </Txt>
        </View>
        <ArrowUpRight size={18} color={theme.text} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  pressed: { opacity: 0.7 },
  topBar: { flexDirection: "row", alignItems: "center", gap: Spacing.three },
  greeting: { flex: 1, gap: 1 },
  unreadDot: {
    position: "absolute",
    top: 1,
    right: 1,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 2,
  },
  section: { gap: Spacing.three },
  empty: { alignItems: "center", gap: Spacing.two, paddingVertical: Spacing.five },
  order: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  amount: { alignItems: "flex-end", gap: Spacing.two },
  amountValue: { fontFamily: Fonts.mono, fontSize: 12 },
  assistant: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 8,
  },
});
