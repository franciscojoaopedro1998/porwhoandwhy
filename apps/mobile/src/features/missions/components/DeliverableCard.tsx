import { palette } from "@pww/design-tokens";
import { CHOICE_TYPES, FORM_MAX_OPTIONS, type FormQuestion, QUESTION_TYPES } from "@pww/shared";
import { Plus, Trash2, X } from "lucide-react-native";
import { Pressable, StyleSheet, Switch, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { TYPE_ICON } from "@/features/forms/FormBuilderScreen";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { IconButton, Input, Txt } from "@/ui";
import { Overline } from "@/ui/dossier";

/** Uma entrega pedida pela empresa: o que é, como se responde, e se é obrigatória. */
export function DeliverableCard({
  index,
  value,
  invalid,
  onChange,
  onRemove,
}: {
  index: number;
  value: FormQuestion;
  invalid: boolean;
  onChange: (change: Partial<FormQuestion>) => void;
  onRemove: () => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const choice = CHOICE_TYPES.includes(value.type);

  return (
    <View
      style={[
        styles.card,
        { borderColor: invalid ? theme.danger : theme.text, backgroundColor: theme.card },
      ]}
    >
      <View style={styles.head}>
        <Txt variant="mono" color={palette.teal} style={styles.index}>
          {String(index + 1).padStart(2, "0")}
        </Txt>
        <Overline>{t(`qt_${value.type}`)}</Overline>
        <View style={styles.flex} />
        <IconButton icon={Trash2} label={t("mc_remove")} size={36} onPress={onRemove} />
      </View>

      <Input
        value={value.title}
        onChangeText={(title) => onChange({ title })}
        placeholder={t("mc_deliverable_ph")}
        maxLength={300}
        multiline
        accessibilityLabel={t("mc_deliverable_ph")}
      />

      <View style={styles.types}>
        {QUESTION_TYPES.map((type) => {
          const Icon = TYPE_ICON[type];
          const active = value.type === type;
          return (
            <Pressable
              key={type}
              onPress={() =>
                onChange({
                  type,
                  options: CHOICE_TYPES.includes(type)
                    ? value.options.length >= 2
                      ? value.options
                      : ["", ""]
                    : [],
                })
              }
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={t(`qt_${type}`)}
              style={[
                styles.type,
                {
                  borderColor: active ? theme.text : theme.border,
                  backgroundColor: active ? theme.text : "transparent",
                },
              ]}
            >
              <Icon size={16} color={active ? theme.background : theme.text} />
            </Pressable>
          );
        })}
      </View>

      {choice ? (
        <View style={styles.options}>
          {value.options.map((option, position) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: opções sem id; campos controlados
            <View key={`${value.id}-${position}`} style={styles.optionRow}>
              <Input
                value={option}
                onChangeText={(text) =>
                  onChange({ options: value.options.map((o, i) => (i === position ? text : o)) })
                }
                placeholder={t("fb_option_ph", { n: position + 1 })}
                maxLength={120}
                style={styles.flex}
                accessibilityLabel={t("fb_option_ph", { n: position + 1 })}
              />
              {value.options.length > 2 ? (
                <IconButton
                  icon={X}
                  label={t("mc_remove")}
                  size={36}
                  onPress={() =>
                    onChange({ options: value.options.filter((_, i) => i !== position) })
                  }
                />
              ) : null}
            </View>
          ))}
          {value.options.length < FORM_MAX_OPTIONS ? (
            <Pressable
              onPress={() => onChange({ options: [...value.options, ""] })}
              accessibilityRole="button"
              style={styles.addOption}
            >
              <Plus size={16} color={theme.text} />
              <Txt variant="smallStrong">{t("fb_add_option")}</Txt>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={[styles.required, { borderTopColor: theme.border }]}>
        <Txt variant="small" style={styles.flex}>
          {t("fb_required")}
        </Txt>
        <Switch
          value={value.required}
          onValueChange={(required) => onChange({ required })}
          trackColor={{ true: palette.teal, false: theme.border }}
          accessibilityLabel={t("fb_required")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderWidth: 1.5, borderRadius: 8, padding: Spacing.three, gap: Spacing.three },
  head: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  index: { fontSize: 12 },
  types: { flexDirection: "row", gap: 6 },
  type: {
    flex: 1,
    minHeight: 40,
    borderWidth: 1.5,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  options: { gap: Spacing.two },
  optionRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  addOption: { flexDirection: "row", alignItems: "center", gap: Spacing.two, minHeight: 44 },
  required: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.two,
  },
});
