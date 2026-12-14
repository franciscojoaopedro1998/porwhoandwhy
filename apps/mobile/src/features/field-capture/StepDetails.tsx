import {
  ENTITY_NEEDS,
  type EntityDetails,
  type EntityWitness,
  FORMALITY_LEVELS,
  MAX_WITNESSES,
  PAYMENT_METHODS,
  type VerifiableEntityKind,
  WITNESS_RELATIONS,
} from "@pww/shared";
import * as Haptics from "expo-haptics";
import { Plus, X } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Chip, Field, IconButton, Input, Txt } from "@/ui";
import { SectionRule } from "@/ui/dossier";

const tap = () => {
  if (Platform.OS !== "web") void Haptics.selectionAsync();
};

const toggle = <T,>(list: readonly T[], item: T): T[] =>
  list.includes(item) ? list.filter((value) => value !== item) : [...list, item];

/**
 * Passo "Detalhes": o que um comprador ou um banco quer saber (pesquisa do bairro).
 * Produtor: produtos, quantidade e época. Negócio: desde quando, quantas pessoas, documentação.
 * Para os dois: como recebe, do que precisa e quem confirma no bairro. Tudo opcional.
 */
export function StepDetails({
  kind,
  details,
  witnesses,
  onDetails,
  onWitnesses,
}: {
  kind: VerifiableEntityKind | null;
  details: EntityDetails;
  witnesses: EntityWitness[];
  onDetails: (patch: Partial<EntityDetails>) => void;
  onWitnesses: (witnesses: EntityWitness[]) => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const [product, setProduct] = useState("");
  const producer = kind !== "business";
  const months = t("fc_months").split("|");

  const addProduct = () => {
    const value = product.trim();
    if (!value || details.products.includes(value)) return;
    tap();
    onDetails({ products: [...details.products, value] });
    setProduct("");
  };

  return (
    <View style={styles.root}>
      <View style={styles.title}>
        <Txt style={[styles.display, { color: theme.text }]}>{t("fc_s_details_title")}</Txt>
        <Txt variant="body" color={theme.textSecondary}>
          {t("fc_s_details_body")}
        </Txt>
      </View>

      <Block index={1} title={producer ? t("fc_products") : t("fc_payments")}>
        {producer ? (
          <>
            {details.products.length > 0 ? (
              <View style={styles.chips}>
                {details.products.map((item) => (
                  <Chip
                    key={item}
                    label={`${item}  ×`}
                    active
                    onPress={() => {
                      tap();
                      onDetails({ products: details.products.filter((value) => value !== item) });
                    }}
                  />
                ))}
              </View>
            ) : null}
            <View style={styles.inline}>
              <Input
                value={product}
                onChangeText={setProduct}
                placeholder={t("fc_products_ph")}
                onSubmitEditing={addProduct}
                returnKeyType="done"
                maxLength={60}
                style={styles.flex}
                accessibilityLabel={t("fc_products")}
              />
              <IconButton icon={Plus} label={t("fc_add")} variant="ink" onPress={addProduct} />
            </View>
            <Field label={t("fc_quantity")} optional>
              <Input
                value={details.quantity ?? ""}
                onChangeText={(quantity) => onDetails({ quantity })}
                placeholder={t("fc_quantity_ph")}
                maxLength={80}
                accessibilityLabel={t("fc_quantity")}
              />
            </Field>
          </>
        ) : (
          <Choices
            options={PAYMENT_METHODS}
            label={(item) => t(`pay_${item}`)}
            selected={details.payments}
            onToggle={(item) => onDetails({ payments: toggle(details.payments, item) })}
          />
        )}
      </Block>

      <Block index={2} title={producer ? t("fc_season") : t("fc_formality")}>
        {producer ? (
          <View style={styles.months}>
            {months.map((label, position) => {
              const month = position + 1;
              const active = details.season.includes(month);
              return (
                <Pressable
                  key={label}
                  onPress={() => {
                    tap();
                    onDetails({ season: toggle(details.season, month).sort((a, b) => a - b) });
                  }}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={label}
                  style={[
                    styles.month,
                    {
                      borderColor: theme.text,
                      backgroundColor: active ? theme.text : "transparent",
                    },
                  ]}
                >
                  <Txt
                    variant="mono"
                    color={active ? theme.background : theme.text}
                    style={styles.monthText}
                  >
                    {label}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <>
            <Choices
              options={FORMALITY_LEVELS}
              label={(item) => t(`form_${item}`)}
              selected={details.formality ? [details.formality] : []}
              onToggle={(item) =>
                onDetails({ formality: details.formality === item ? undefined : item })
              }
            />
            <View style={styles.row2}>
              <View style={styles.flex}>
                <Field label={t("fc_since")} optional>
                  <Input
                    value={details.sinceYear ? String(details.sinceYear) : ""}
                    onChangeText={(text) => {
                      const year = Number.parseInt(text.replace(/\D/g, ""), 10);
                      onDetails({ sinceYear: Number.isFinite(year) ? year : undefined });
                    }}
                    placeholder={t("fc_since_ph")}
                    keyboardType="number-pad"
                    maxLength={4}
                    accessibilityLabel={t("fc_since")}
                  />
                </Field>
              </View>
              <View style={styles.flex}>
                <Field label={t("fc_workers")} optional>
                  <Input
                    value={details.workers !== undefined ? String(details.workers) : ""}
                    onChangeText={(text) => {
                      const workers = Number.parseInt(text.replace(/\D/g, ""), 10);
                      onDetails({ workers: Number.isFinite(workers) ? workers : undefined });
                    }}
                    placeholder={t("fc_workers_ph")}
                    keyboardType="number-pad"
                    maxLength={5}
                    accessibilityLabel={t("fc_workers")}
                  />
                </Field>
              </View>
            </View>
          </>
        )}
      </Block>

      {producer ? (
        <Block index={3} title={t("fc_payments")}>
          <Choices
            options={PAYMENT_METHODS}
            label={(item) => t(`pay_${item}`)}
            selected={details.payments}
            onToggle={(item) => onDetails({ payments: toggle(details.payments, item) })}
          />
        </Block>
      ) : null}

      <Block index={producer ? 4 : 3} title={t("fc_needs")}>
        <Choices
          options={ENTITY_NEEDS}
          label={(item) => t(`need_${item}`)}
          selected={details.needs}
          onToggle={(item) => onDetails({ needs: toggle(details.needs, item) })}
        />
      </Block>

      <Block index={producer ? 5 : 4} title={t("fc_witnesses")}>
        <Txt variant="small" color={theme.textSecondary}>
          {t("fc_witnesses_hint")}
        </Txt>
        {witnesses.map((witness, position) => (
          <View
            // biome-ignore lint/suspicious/noArrayIndexKey: testemunhas não têm id; os campos são controlados
            key={`witness-${position + 1}`}
            style={[styles.witness, { borderColor: theme.border }]}
          >
            <View style={styles.inline}>
              <Txt variant="mono" color={theme.muted} style={styles.witnessIndex}>
                {String(position + 1).padStart(2, "0")}
              </Txt>
              <Input
                value={witness.name}
                onChangeText={(name) =>
                  onWitnesses(
                    witnesses.map((item, i) => (i === position ? { ...item, name } : item)),
                  )
                }
                placeholder={t("fc_witness_name")}
                autoCapitalize="words"
                maxLength={120}
                style={styles.flex}
                accessibilityLabel={t("fc_witness_name")}
              />
              <IconButton
                icon={X}
                label={t("fc_witness_remove")}
                onPress={() => onWitnesses(witnesses.filter((_, i) => i !== position))}
              />
            </View>
            <View style={styles.chips}>
              {WITNESS_RELATIONS.map((relation) => (
                <Chip
                  key={relation}
                  label={t(`rel_${relation}`)}
                  active={witness.relation === relation}
                  onPress={() => {
                    tap();
                    onWitnesses(
                      witnesses.map((item, i) => (i === position ? { ...item, relation } : item)),
                    );
                  }}
                />
              ))}
            </View>
          </View>
        ))}
        {witnesses.length < MAX_WITNESSES ? (
          <Pressable
            onPress={() => {
              tap();
              onWitnesses([...witnesses, { name: "", relation: "neighbour" }]);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.addWitness,
              { borderColor: theme.text },
              pressed && styles.pressed,
            ]}
          >
            <Plus size={18} color={theme.text} />
            <Txt variant="bodyStrong">{t("fc_witness_add")}</Txt>
          </Pressable>
        ) : null}
      </Block>
    </View>
  );
}

function Block({
  index,
  title,
  children,
}: {
  index: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.block}>
      <SectionRule index={index} title={title} />
      {children}
    </View>
  );
}

function Choices<T extends string>({
  options,
  label,
  selected,
  onToggle,
}: {
  options: readonly T[];
  label: (item: T) => string;
  selected: readonly T[];
  onToggle: (item: T) => void;
}) {
  return (
    <View style={styles.chips}>
      {options.map((item) => (
        <Chip
          key={item}
          label={label(item)}
          active={selected.includes(item)}
          onPress={() => {
            tap();
            onToggle(item);
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  root: { gap: Spacing.five },
  title: { gap: Spacing.two },
  display: { fontFamily: Fonts.heading, fontSize: 30, lineHeight: 35, letterSpacing: -0.8 },
  block: { gap: Spacing.three },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  inline: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  months: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  month: {
    width: "15%",
    minWidth: 48,
    minHeight: 44,
    borderWidth: 1.5,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  monthText: { fontSize: 12 },
  row2: { flexDirection: "row", gap: Spacing.three },
  witness: { gap: Spacing.two, paddingVertical: Spacing.two, borderBottomWidth: 1 },
  witnessIndex: { width: 20, fontSize: 12 },
  addWitness: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    minHeight: 52,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 8,
  },
});
