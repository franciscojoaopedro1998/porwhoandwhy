import { palette } from "@pww/design-tokens";
import { useRouter } from "expo-router";
import { Alert, Pressable, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatDate } from "@/lib/format";
import { Screen, Txt } from "@/ui";
import { DetailBar, Ledger, Masthead, Overline, Stamp, Stub, ThreadMark } from "@/ui/dossier";

import { DEMO_ORDERS } from "./data";

const STATUS_TONE = { delivered: "teal", in_progress: "light", review: "muted" } as const;

/** Compras da organização (cliente): verificações encomendadas e relatórios entregues. */
export function PurchasesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();

  const delivered = DEMO_ORDERS.reduce((total, order) => total + order.verified, 0);
  const spent = DEMO_ORDERS.reduce((total, order) => total + order.amount, 0);

  return (
    <Screen bottom="stack">
      <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
      <Masthead overline={t("pur_kicker")} title={t("pur_title")} subtitle={t("pur_subtitle")} />

      <Ledger
        cells={[
          { value: DEMO_ORDERS.length, label: t("pur_orders") },
          { value: delivered, label: t("pur_delivered"), accent: true },
          { value: formatAOA(spent, locale), label: t("pur_spent") },
        ]}
      />

      <View style={styles.list}>
        {DEMO_ORDERS.map((order) => {
          const ticks = Math.min(order.total, 40);
          const filled = Math.round((order.verified / order.total) * ticks);
          return (
            <Pressable
              key={order.id}
              onPress={() => Alert.alert(order.ref, t("common_demo"))}
              accessibilityRole="button"
              accessibilityLabel={order.title}
              style={({ pressed }) => [
                styles.order,
                { borderColor: theme.text, backgroundColor: theme.card },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.orderHead}>
                <Overline>{`${t(`pur_kind_${order.kind}`)} · ${order.region}`}</Overline>
                <Stamp
                  label={t(`pur_status_${order.status}`)}
                  tone={STATUS_TONE[order.status]}
                  solid={order.status === "delivered"}
                  tilt={-3}
                />
              </View>
              <Txt style={[styles.title, { color: theme.text }]}>{order.title}</Txt>
              <View
                style={styles.ticks}
                accessibilityLabel={t("pur_progress", { n: order.verified, total: order.total })}
              >
                {Array.from({ length: ticks }, (_, i) => i).map((i) => (
                  <View
                    key={`${order.id}-${i}`}
                    style={[
                      styles.tick,
                      { backgroundColor: i < filled ? theme.text : theme.border },
                    ]}
                  />
                ))}
              </View>
              <View style={styles.meta}>
                <Txt variant="small" color={theme.textSecondary} style={styles.flex}>
                  {t("pur_progress", { n: order.verified, total: order.total })}
                </Txt>
                <Txt variant="bodyStrong">{formatAOA(order.amount, locale)}</Txt>
              </View>
              <Stub
                left={`${t("pur_receipt")} ${order.ref}`}
                right={formatDate(order.at, locale)}
                top
              />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.note}>
        <ThreadMark width={30} />
        <Txt variant="small" color={theme.textSecondary} style={styles.flex}>
          {t("pur_note")}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  list: { gap: Spacing.three },
  order: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  orderHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontFamily: Fonts.heading, fontSize: 19, lineHeight: 24, letterSpacing: -0.4 },
  ticks: { flexDirection: "row", flexWrap: "wrap", gap: 3, marginTop: Spacing.one },
  tick: { width: 5, height: 14, borderRadius: 1 },
  meta: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    borderLeftWidth: 3,
    borderLeftColor: palette.teal,
    paddingLeft: Spacing.three,
  },
});
