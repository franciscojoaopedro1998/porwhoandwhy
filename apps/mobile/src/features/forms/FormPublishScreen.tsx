import { palette } from "@pww/design-tokens";
import {
  budgetFor,
  FORM_MAX_RESPONDENTS,
  FORM_MIN_REWARD,
  formBudget,
  formMinReward,
  PaidFormPublish,
} from "@pww/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ShieldCheck } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { formatAOA } from "@/lib/format";
import { Button, Field, Input, Screen, Txt } from "@/ui";
import { BrandMark } from "@/ui/brand-mark";
import {
  ActionDock,
  DetailBar,
  DOCK_SPACE,
  Masthead,
  Numbered,
  Overline,
  SectionRule,
} from "@/ui/dossier";

import { useForms } from "./store";

const digits = (text: string) => {
  const value = Number.parseInt(text.replace(/\D/g, ""), 10);
  return Number.isFinite(value) ? value : 0;
};

/** Publicar: orçamento, valor por resposta e a conta feita à frente de quem paga (ADR 0013). */
export function FormPublishScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getForm, publish, saveDraft, ready } = useForms();
  const form = id ? getForm(id) : undefined;
  const min = formMinReward(form?.questions.length ?? 0);
  const [people, setPeople] = useState(form?.respondents || 20);
  const [reward, setReward] = useState(Math.max(form?.reward || 0, min));
  const hydrated = useRef(Boolean(form));
  const saveRef = useRef(saveDraft);
  saveRef.current = saveDraft;

  // O armazenamento pode ainda não estar lido na primeira pintura.
  useEffect(() => {
    if (hydrated.current || !ready || !form) return;
    hydrated.current = true;
    setPeople(form.respondents || 20);
    setReward(Math.max(form.reward || 0, formMinReward(form.questions.length)));
  }, [ready, form]);

  // Guarda pessoas e valor no rascunho: quem sair e voltar encontra a conta como a deixou.
  useEffect(() => {
    if (!hydrated.current || !form || form.status !== "draft") return;
    const timer = setTimeout(() => saveRef.current({ respondents: people, reward }, form.id), 400);
    return () => clearTimeout(timer);
  }, [people, reward, form]);

  if (!form) {
    return (
      <Screen bottom="stack">
        <DetailBar onBack={() => router.back()} backLabel={t("action_back")} />
        <View style={styles.missing}>
          <BrandMark size={56} />
        </View>
      </Screen>
    );
  }

  const budget = budgetFor(people, reward);
  const split = formBudget(budget, reward);
  const rewardOk = reward >= min;
  const peopleOk = people >= 1 && people <= FORM_MAX_RESPONDENTS;
  const valid = PaidFormPublish.safeParse({ ...form, respondents: people, budget, reward }).success;
  const minLabel =
    min > FORM_MIN_REWARD
      ? t("pub_reward_long", { v: formatAOA(min, locale) })
      : t("pub_reward_min", { v: formatAOA(min, locale) });

  const pay = () => {
    if (!valid) return;
    Alert.alert(t("pub_pay", { v: formatAOA(budget, locale) }), t("pub_demo"), [
      { text: t("fc_cancel"), style: "cancel" },
      {
        text: t("id_confirm"),
        onPress: () => {
          publish(form.id, people, reward);
          router.replace({ pathname: "/form/[id]", params: { id: form.id } });
        },
      },
    ]);
  };

  return (
    <View style={styles.flex}>
      <Screen bottom="stack" contentStyle={{ paddingBottom: DOCK_SPACE + Spacing.five }}>
        <DetailBar
          onBack={() => router.back()}
          backLabel={t("action_back")}
          reference={form.code}
        />
        <Masthead overline={form.title} title={t("pub_title")} subtitle={t("pub_subtitle")} />

        <View style={styles.inputs}>
          <View style={styles.flex}>
            <Field
              label={t("pub_people")}
              error={peopleOk ? undefined : t("pub_people_max", { n: FORM_MAX_RESPONDENTS })}
            >
              <Input
                value={people ? String(people) : ""}
                onChangeText={(text) => setPeople(digits(text))}
                keyboardType="number-pad"
                maxLength={4}
                style={styles.money}
                accessibilityLabel={t("pub_people")}
              />
            </Field>
          </View>
          <View style={styles.flex}>
            <Field label={t("pub_reward")} error={rewardOk ? undefined : minLabel} hint={minLabel}>
              <Input
                value={reward ? String(reward) : ""}
                onChangeText={(text) => setReward(digits(text))}
                keyboardType="number-pad"
                maxLength={7}
                style={styles.money}
                accessibilityLabel={t("pub_reward")}
              />
            </Field>
          </View>
        </View>

        <View
          style={[styles.receipt, { backgroundColor: theme.panel, borderColor: theme.panelBorder }]}
        >
          <Line
            label={t("pub_people_line", { n: people, v: formatAOA(reward, locale) })}
            value={formatAOA(people * reward, locale)}
          />
          <Line label={t("pub_fee")} value={`+ ${formatAOA(split.fee, locale)}`} />
          {split.leftover > 0 ? (
            <Line label={t("pub_leftover")} value={formatAOA(split.leftover, locale)} />
          ) : null}
          <View style={styles.dashed} />
          <Overline color="rgba(255,255,255,0.6)">{t("pub_total")}</Overline>
          <Txt style={styles.big} numberOfLines={1} adjustsFontSizeToFit>
            {rewardOk && peopleOk ? formatAOA(budget, locale) : "—"}
          </Txt>
          <Txt variant="mono" color="rgba(255,255,255,0.7)" style={styles.formula}>
            {`${people} × ${formatAOA(reward, locale)} ÷ 0,85`}
          </Txt>
        </View>

        {!valid && rewardOk && peopleOk ? (
          <Txt variant="smallStrong" color={theme.danger}>
            {t("fb_forbidden")}
          </Txt>
        ) : null}

        <View style={styles.block}>
          <SectionRule index={1} title={t("pub_rules_title")} />
          <Numbered items={[t("pub_rule_1"), t("pub_rule_2"), t("pub_rule_3"), t("pub_rule_4")]} />
        </View>

        <View style={[styles.demo, { borderLeftColor: palette.teal }]}>
          <Txt variant="small" color={theme.textSecondary}>
            {t("pub_demo")}
          </Txt>
        </View>
      </Screen>

      <ActionDock>
        <Button
          label={t("pub_pay", { v: formatAOA(budget, locale) })}
          icon={ShieldCheck}
          variant="teal"
          full
          disabled={!valid}
          onPress={pay}
        />
      </ActionDock>
    </View>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <Txt variant="small" color="rgba(255,255,255,0.7)" style={styles.flex}>
        {label}
      </Txt>
      <Txt variant="bodyStrong" color={palette.white}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  missing: { alignItems: "center", paddingVertical: Spacing.six },
  inputs: { flexDirection: "row", gap: Spacing.three },
  money: { fontFamily: Fonts.heading, fontSize: 20, minHeight: 56 },
  receipt: { borderRadius: 12, borderWidth: 1, padding: Spacing.four, gap: Spacing.two },
  line: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  dashed: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderTopColor: "rgba(255,255,255,0.25)",
    marginVertical: Spacing.two,
  },
  big: {
    fontFamily: Fonts.heading,
    fontSize: 56,
    lineHeight: 60,
    letterSpacing: -2,
    color: palette.white,
  },
  formula: { fontSize: 12 },
  block: { gap: Spacing.two },
  demo: { borderLeftWidth: 3, paddingLeft: Spacing.three, paddingVertical: Spacing.one },
});
