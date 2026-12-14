import { palette } from "@pww/design-tokens";
import { useRouter } from "expo-router";
import { ShieldAlert } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useForms } from "@/features/forms";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA, formatDate } from "@/lib/format";
import { storage } from "@/lib/storage";
import { Screen, Txt } from "@/ui";
import { DetailBar, Ledger, Masthead, Overline, SectionRule, Stamp } from "@/ui/dossier";

import { DEMO_PAYOUT_PHONE, DEMO_PAYOUTS, type Payout, type PayoutMethod } from "./data";

const METHODS: PayoutMethod[] = ["multicaixa_express", "unitel_money", "bank_transfer"];
const METHOD_KEY = "pww.mobile.payout-method.v1";

const STATUS_TONE = { paid: "teal", review: "light", scheduled: "muted" } as const;

/** Ganhos do explorador: totais, como recebe e a lista de pagamentos (ADR 0012: nunca cobrar). */
export function EarningsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const [method, setMethod] = useState<PayoutMethod>("multicaixa_express");

  useEffect(() => {
    void storage.get(METHOD_KEY).then((raw) => {
      if (raw && (METHODS as string[]).includes(raw)) setMethod(raw as PayoutMethod);
    });
  }, []);

  const choose = (value: PayoutMethod) => {
    setMethod(value);
    void storage.set(METHOD_KEY, value);
  };

  // Respostas a formulários pagos entram como pagamentos (rejeitadas não contam).
  const { responses, getForm } = useForms();
  const formPayouts: Payout[] = responses
    .filter((r) => r.mine && r.status !== "rejected")
    .flatMap((r) => {
      const form = getForm(r.formId);
      return form
        ? [
            {
              id: r.id,
              ref: `FORM·${form.code}`,
              mission: t("earn_form_payout", { title: form.title }),
              amount: form.reward,
              at: r.submittedAt,
              status: r.status === "approved" ? ("scheduled" as const) : ("review" as const),
            },
          ]
        : [];
    });
  const payouts = [...formPayouts, ...DEMO_PAYOUTS].sort((a, b) => b.at.localeCompare(a.at));

  const sum = (filter: (item: Payout) => boolean) =>
    payouts.filter(filter).reduce((total, item) => total + item.amount, 0);
  const now = new Date();
  const thisMonth = sum((item) => {
    const at = new Date(item.at);
    return at.getMonth() === now.getMonth() && at.getFullYear() === now.getFullYear();
  });

  return (
    <Screen bottom="stack">
      <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
      <Masthead overline={t("earn_kicker")} title={t("earn_title")} subtitle={t("earn_subtitle")} />

      <View style={[styles.hero, { backgroundColor: theme.panel, borderColor: theme.panelBorder }]}>
        <Overline color="rgba(255,255,255,0.6)">{t("earn_pending")}</Overline>
        <Txt style={styles.heroValue}>
          {formatAOA(
            sum((item) => item.status !== "paid"),
            locale,
          )}
        </Txt>
        <View style={[styles.heroRule, { borderTopColor: "rgba(255,255,255,0.18)" }]}>
          <Overline color="rgba(255,255,255,0.6)">{t("earn_method")}</Overline>
          <Txt variant="mono" color={palette.white} style={styles.heroMono}>
            {`${t(`pay_${method}`)} · ${DEMO_PAYOUT_PHONE}`}
          </Txt>
        </View>
      </View>

      <Ledger
        cells={[
          { value: formatAOA(thisMonth, locale), label: t("earn_month") },
          {
            value: formatAOA(
              sum((item) => item.status === "paid"),
              locale,
            ),
            label: t("earn_total"),
            accent: true,
          },
          { value: payouts.length, label: t("earn_history") },
        ]}
      />

      <View style={styles.block}>
        <SectionRule index={1} title={t("earn_method")} />
        <Txt variant="small" color={theme.textSecondary}>
          {t("earn_method_hint")}
        </Txt>
        <View style={styles.methods}>
          {METHODS.map((value, position) => {
            const active = value === method;
            return (
              <Pressable
                key={value}
                onPress={() => choose(value)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.method,
                  {
                    borderColor: active ? theme.text : theme.border,
                    backgroundColor: active ? theme.surface : "transparent",
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Txt
                  variant="mono"
                  color={active ? palette.teal : theme.muted}
                  style={styles.index}
                >
                  {String.fromCharCode(65 + position)}
                </Txt>
                <Txt variant="bodyStrong" style={styles.flex}>
                  {t(`pay_${value}`)}
                </Txt>
                {active ? (
                  <Pressable
                    onPress={() => Alert.alert(t("earn_method"), t("common_demo"))}
                    hitSlop={8}
                    accessibilityRole="button"
                  >
                    <Txt variant="smallStrong" style={styles.underline}>
                      {t("earn_method_change")}
                    </Txt>
                  </Pressable>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.block}>
        <SectionRule index={2} title={t("earn_history")} />
        {payouts.length === 0 ? (
          <Txt variant="small" color={theme.muted}>
            {t("earn_empty")}
          </Txt>
        ) : (
          <View>
            {payouts.map((item, position) => (
              <View
                key={item.id}
                style={[
                  styles.row,
                  position > 0 && {
                    borderTopColor: theme.border,
                    borderTopWidth: StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <View style={styles.flex}>
                  <Overline>{`${item.ref} · ${formatDate(item.at, locale)}`}</Overline>
                  <Txt variant="bodyStrong" numberOfLines={2}>
                    {item.mission}
                  </Txt>
                </View>
                <View style={styles.rowRight}>
                  <Txt variant="bodyStrong">{formatAOA(item.amount, locale)}</Txt>
                  <Stamp
                    label={t(`earn_status_${item.status}`)}
                    tone={STATUS_TONE[item.status]}
                    solid={item.status === "paid"}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={[styles.rule, { borderColor: theme.danger }]}>
        <ShieldAlert size={20} color={theme.danger} strokeWidth={1.8} />
        <Txt variant="small" style={styles.flex}>
          {t("earn_rule")}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  underline: { textDecorationLine: "underline" },
  hero: { borderRadius: 12, borderWidth: 1, padding: Spacing.four, gap: Spacing.two },
  heroValue: {
    fontFamily: Fonts.heading,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1.4,
    color: palette.white,
  },
  heroRule: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    paddingTop: Spacing.three,
    marginTop: Spacing.two,
    gap: 4,
  },
  heroMono: { fontSize: 13, letterSpacing: 0.5 },
  block: { gap: Spacing.two },
  methods: { gap: Spacing.two },
  method: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 56,
    paddingHorizontal: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 8,
  },
  index: { width: 14, fontSize: 12 },
  row: { flexDirection: "row", gap: Spacing.three, paddingVertical: Spacing.three },
  rowRight: { alignItems: "flex-end", gap: Spacing.two },
  rule: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderRadius: 8,
  },
});
