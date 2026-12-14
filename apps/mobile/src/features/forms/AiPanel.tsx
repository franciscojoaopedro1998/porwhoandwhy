import { palette } from "@pww/design-tokens";
import { FORM_AI_QUESTION_COUNTS } from "@pww/shared";
import { Sparkles } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Button, Input, Txt } from "@/ui";
import { Overline } from "@/ui/dossier";

import { type GeneratedDraft, generateForm } from "./ai";

/** Painel "Gerar com IA": quem cria descreve o que quer saber e escolhe quantas perguntas. */
export function AiPanel({ onResult }: { onResult: (form: GeneratedDraft) => void }) {
  const theme = useTheme();
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [count, setCount] = useState<number>(8);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (prompt.trim().length < 10) {
      setError(t("ai_prompt_short"));
      return;
    }
    setBusy(true);
    setError(null);
    const result = await generateForm({ prompt: prompt.trim(), questions: count, locale });
    setBusy(false);
    if (result.ok) {
      onResult(result.form);
      setOpen(false);
      return;
    }
    setError(
      result.reason === "unavailable"
        ? t("ai_unavailable")
        : result.reason === "offline"
          ? t("ai_offline")
          : t("ai_error", { msg: result.message ?? "—" }),
    );
  };

  return (
    <View style={[styles.panel, { backgroundColor: theme.panel, borderColor: theme.panelBorder }]}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.head}
      >
        <View style={styles.spark}>
          <Sparkles size={18} color={palette.obsidian} />
        </View>
        <View style={styles.flex}>
          <Txt variant="bodyStrong" color={palette.white}>
            {t("ai_title")}
          </Txt>
          <Txt variant="caption" color="rgba(255,255,255,0.65)">
            {t("ai_hint")}
          </Txt>
        </View>
      </Pressable>

      {open ? (
        <View style={styles.body}>
          <Input
            value={prompt}
            onChangeText={setPrompt}
            placeholder={t("ai_prompt_ph")}
            multiline
            maxLength={1000}
            style={styles.prompt}
            accessibilityLabel={t("ai_title")}
          />
          <Overline color="rgba(255,255,255,0.6)">{t("ai_count")}</Overline>
          <View style={styles.counts}>
            {FORM_AI_QUESTION_COUNTS.map((n) => {
              const active = n === count;
              return (
                <Pressable
                  key={n}
                  onPress={() => setCount(n)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.count,
                    {
                      borderColor: active ? palette.teal : "rgba(255,255,255,0.25)",
                      backgroundColor: active ? palette.teal : "transparent",
                    },
                  ]}
                >
                  <Txt variant="bodyStrong" color={active ? palette.obsidian : palette.white}>
                    {n}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
          {count > 20 ? (
            <Txt variant="caption" color="rgba(255,255,255,0.7)">
              {t("fb_long_min")}
            </Txt>
          ) : null}
          {error ? (
            <Txt variant="smallStrong" color={palette.teal}>
              {error}
            </Txt>
          ) : null}
          {busy ? (
            <View style={styles.busy}>
              <ActivityIndicator color={palette.teal} />
              <Txt variant="small" color={palette.white}>
                {t("ai_generating")}
              </Txt>
            </View>
          ) : (
            <Button
              label={t("ai_generate")}
              icon={Sparkles}
              variant="teal"
              full
              onPress={() => void run()}
            />
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  panel: { borderRadius: 12, borderWidth: 1, padding: Spacing.three, gap: Spacing.three },
  head: { flexDirection: "row", alignItems: "center", gap: Spacing.three, minHeight: 44 },
  spark: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { gap: Spacing.three },
  prompt: { minHeight: 88 },
  counts: { flexDirection: "row", gap: Spacing.two },
  count: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1.5,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  busy: { flexDirection: "row", alignItems: "center", gap: Spacing.two, minHeight: 52 },
});
