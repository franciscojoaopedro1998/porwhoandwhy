import { palette } from "@pww/design-tokens";
import { type FormAnswer, type FormQuestion, isVoiceAnswer } from "@pww/shared";
import * as Haptics from "expo-haptics";
import { Check } from "lucide-react-native";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Input, Txt } from "@/ui";

import { PhotoAnswer, VoiceRecorder } from "./media";

const haptic = () => {
  if (Platform.OS !== "web") void Haptics.selectionAsync();
};

/** Campo de resposta por tipo de pergunta (formulários pagos e entregas de missões). */

export function AnswerInput({
  question,
  value,
  onChange,
}: {
  question: FormQuestion;
  value: FormAnswer | undefined;
  onChange: (value: FormAnswer) => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();

  if (question.type === "short_text" || question.type === "long_text") {
    // Pode escrever ou falar: com áudio gravado, o áudio é a resposta.
    if (isVoiceAnswer(value)) {
      return <VoiceRecorder value={value} onChange={(next) => onChange(next)} />;
    }
    return (
      <View style={styles.textOrVoice}>
        <Input
          value={typeof value === "string" ? value : ""}
          onChangeText={onChange}
          placeholder={t("ff_answer_ph")}
          multiline={question.type === "long_text"}
          maxLength={question.type === "short_text" ? 300 : 3000}
          style={styles.textAnswer}
          accessibilityLabel={question.title}
        />
        <View style={styles.or}>
          <View style={[styles.orLine, { backgroundColor: theme.border }]} />
          <Txt variant="caption" color={theme.muted}>
            {t("voice_or_type")}
          </Txt>
          <View style={[styles.orLine, { backgroundColor: theme.border }]} />
        </View>
        <VoiceRecorder value={undefined} onChange={(next) => onChange(next)} />
      </View>
    );
  }
  if (question.type === "photo") {
    return (
      <PhotoAnswer value={Array.isArray(value) ? value : []} onChange={(next) => onChange(next)} />
    );
  }
  if (question.type === "number") {
    return (
      <Input
        value={typeof value === "number" ? String(value) : ""}
        onChangeText={(text) => {
          const n = Number(text.replace(",", ".").replace(/[^\d.-]/g, ""));
          onChange(text.trim() === "" || !Number.isFinite(n) ? null : n);
        }}
        placeholder={t("ff_number_ph")}
        keyboardType="decimal-pad"
        autoFocus
        style={[styles.textAnswer, styles.numberAnswer]}
        accessibilityLabel={question.title}
      />
    );
  }

  const options =
    question.type === "yes_no"
      ? [
          { key: "yes", label: t("ff_yes"), value: true as FormAnswer },
          { key: "no", label: t("ff_no"), value: false as FormAnswer },
        ]
      : question.options.map((option) => ({
          key: option,
          label: option,
          value: option as FormAnswer,
        }));
  const multi = question.type === "multi_choice";

  return (
    <View style={styles.options}>
      {options.map((option, index) => {
        const selected = multi
          ? Array.isArray(value) && value.includes(option.label)
          : value === option.value;
        return (
          <Pressable
            key={option.key}
            onPress={() => {
              haptic();
              if (multi) {
                const list = Array.isArray(value) ? value : [];
                onChange(
                  list.includes(option.label)
                    ? list.filter((item) => item !== option.label)
                    : [...list, option.label],
                );
              } else onChange(option.value);
            }}
            accessibilityRole={multi ? "checkbox" : "radio"}
            accessibilityState={multi ? { checked: selected } : { selected }}
            style={({ pressed }) => [
              styles.option,
              {
                borderColor: selected ? theme.text : theme.border,
                backgroundColor: selected ? theme.text : theme.card,
              },
              pressed && styles.pressed,
            ]}
          >
            <Txt
              variant="mono"
              color={selected ? palette.teal : theme.muted}
              style={styles.optionKey}
            >
              {String.fromCharCode(65 + index)}
            </Txt>
            <Txt
              variant="bodyStrong"
              color={selected ? theme.background : theme.text}
              style={styles.flex}
            >
              {option.label}
            </Txt>
            {selected ? <Check size={18} color={palette.teal} strokeWidth={2.6} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  textOrVoice: { gap: Spacing.three },
  or: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  orLine: { flex: 1, height: StyleSheet.hairlineWidth },
  textAnswer: { minHeight: 56, fontSize: 17 },
  numberAnswer: { fontFamily: Fonts.heading, fontSize: 28 },
  options: { gap: Spacing.two },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    minHeight: 60,
    paddingHorizontal: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 8,
  },
  optionKey: { width: 16, fontSize: 13 },
  pressed: { opacity: 0.75 },
  flex: { flex: 1 },
});
