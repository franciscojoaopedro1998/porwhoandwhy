import { useRouter } from "expo-router";
import {
  BadgeCheck,
  Bell,
  CheckCheck,
  MessageCircle,
  Target,
  UserPlus,
  Wallet,
  X,
} from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatRelative } from "@/lib/format";
import { Card, EmptyState, IconButton, Screen, Txt } from "@/ui";

import { type AppNotification, DEMO_NOTIFICATIONS } from "./data";
import { useNotificationReadState } from "./read-state";

const KIND_ICON = {
  answer: MessageCircle,
  verified: BadgeCheck,
  mission: Target,
  follow: UserPlus,
  sale: Wallet,
} as const;

export function NotificationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { read, markRead } = useNotificationReadState();

  const unread = DEMO_NOTIFICATIONS.filter((item) => !read.includes(item.id)).length;

  const textFor = (item: AppNotification) => {
    switch (item.kind) {
      case "answer":
        return t("notif_answer", { who: item.who });
      case "verified":
        return t("notif_verified");
      case "mission":
        return t("notif_mission", { what: item.what });
      case "follow":
        return t("notif_follow", { who: item.who });
      case "sale":
        return t("notif_sale", { what: item.what });
    }
  };

  const open = (item: AppNotification) => {
    markRead([item.id]);
    if (item.discoveryId) {
      router.replace({ pathname: "/d/[id]", params: { id: item.discoveryId } });
    }
  };

  return (
    <Screen bottom="stack">
      <View style={styles.topBar}>
        <IconButton icon={X} label={t("action_close")} onPress={() => router.back()} />
        <Txt variant="bodyStrong">{t("notif_title")}</Txt>
        <View style={styles.spacer} />
      </View>

      <View style={styles.heading}>
        <Txt variant="title">{t("notif_title")}</Txt>
        <Txt variant="body" color={theme.textSecondary}>
          {unread > 0 ? t("notif_unread", { n: unread }) : t("notif_all_read")}
        </Txt>
      </View>

      {unread > 0 ? (
        <Pressable
          onPress={() => markRead(DEMO_NOTIFICATIONS.map((item) => item.id))}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.markAll,
            { backgroundColor: theme.surface },
            pressed && styles.pressed,
          ]}
        >
          <CheckCheck size={15} color={theme.textSecondary} />
          <Txt variant="smallStrong" color={theme.textSecondary}>
            {t("notif_mark_all")}
          </Txt>
        </Pressable>
      ) : null}

      {DEMO_NOTIFICATIONS.length === 0 ? (
        <Card>
          <EmptyState icon={Bell} title={t("notif_empty")} body={t("notif_all_read")} />
        </Card>
      ) : (
        <View style={[styles.list, { borderColor: theme.border }]}>
          {DEMO_NOTIFICATIONS.map((item, index) => {
            const Icon = KIND_ICON[item.kind];
            const isUnread = !read.includes(item.id);
            return (
              <Pressable
                key={item.id}
                onPress={() => open(item)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.row,
                  index > 0 && {
                    borderTopColor: theme.border,
                    borderTopWidth: StyleSheet.hairlineWidth,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.iconWrap,
                    { backgroundColor: isUnread ? theme.accentSoft : theme.surface },
                  ]}
                >
                  <Icon size={16} color={isUnread ? theme.accentInk : theme.textSecondary} />
                </View>
                <View style={styles.body}>
                  <Txt variant={isUnread ? "smallStrong" : "small"}>{textFor(item)}</Txt>
                  {item.what && item.kind === "verified" ? (
                    <Txt variant="caption" color={theme.muted} numberOfLines={1}>
                      {item.what}
                    </Txt>
                  ) : null}
                  <Txt variant="caption" color={theme.muted}>
                    {formatRelative(item.at, locale)}
                  </Txt>
                </View>
                {isUnread ? (
                  <View style={[styles.unreadDot, { backgroundColor: theme.accent }]} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  spacer: { width: 40 },
  heading: { gap: Spacing.two },
  markAll: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: Radius.pill,
  },
  pressed: { opacity: 0.72 },
  list: { borderWidth: 1, borderRadius: Radius.lg, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1, gap: 2 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
});
