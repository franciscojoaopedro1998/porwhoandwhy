import { useRouter } from "expo-router";
import { Send, Sparkles, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n";
import { Card, Chip, IconButton, Kicker, Screen, Txt } from "@/ui";

type Message = { id: number; role: "user" | "assistant"; text: string };

export function AssistantScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [nextId, setNextId] = useState(1);

  const send = (
    text: string,
    replyKey:
      | "assistant_reply_questions"
      | "assistant_reply_validate"
      | "assistant_reply_summary"
      | "assistant_reply_default",
  ) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [
      ...prev,
      { id: nextId, role: "user", text: clean },
      { id: nextId + 1, role: "assistant", text: t(replyKey) },
    ]);
    setNextId((value) => value + 2);
    setInput("");
  };

  const answer = () => {
    const text = input.toLowerCase();
    if (text.includes("pergunt") || text.includes("entrevist") || text.includes("question")) {
      return send(input, "assistant_reply_questions");
    }
    if (text.includes("valid") || text.includes("verific")) {
      return send(input, "assistant_reply_validate");
    }
    if (text.includes("resumo") || text.includes("resum") || text.includes("summary")) {
      return send(input, "assistant_reply_summary");
    }
    return send(input, "assistant_reply_default");
  };

  return (
    <Screen bottom="stack">
      <View style={styles.topBar}>
        <IconButton icon={X} label={t("action_close")} onPress={() => router.back()} />
        <Txt variant="bodyStrong">{t("assistant_kicker_short")}</Txt>
        <View style={styles.spacer} />
      </View>

      <View style={styles.heading}>
        <Kicker>{t("assistant_kicker_short")}</Kicker>
        <Txt variant="title">{t("assistant_title")}</Txt>
        <Txt variant="body" color={theme.textSecondary}>
          {t("assistant_intro")}
        </Txt>
      </View>

      <Card variant="accent" style={styles.introCard}>
        <View style={[styles.spark, { backgroundColor: theme.background }]}>
          <Sparkles size={18} color={theme.accentInk} />
        </View>
        <Txt variant="small" color={theme.textSecondary} style={styles.flex}>
          {t("assistant_demo_note")}
        </Txt>
      </Card>

      <View style={styles.suggestions}>
        <Chip
          label={t("assistant_suggestion_1")}
          onPress={() => send(t("assistant_suggestion_1"), "assistant_reply_questions")}
        />
        <Chip
          label={t("assistant_suggestion_2")}
          onPress={() => send(t("assistant_suggestion_2"), "assistant_reply_validate")}
        />
        <Chip
          label={t("assistant_suggestion_3")}
          onPress={() => send(t("assistant_suggestion_3"), "assistant_reply_summary")}
        />
      </View>

      <View style={styles.messages}>
        {messages.length === 0 ? (
          <View style={[styles.bubble, styles.bubbleAssistant, { backgroundColor: theme.surface }]}>
            <Txt variant="small" color={theme.textSecondary}>
              {t("assistant_reply_default")}
            </Txt>
          </View>
        ) : (
          messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.bubble,
                message.role === "user"
                  ? [styles.bubbleUser, { backgroundColor: theme.ink }]
                  : [styles.bubbleAssistant, { backgroundColor: theme.surface }],
              ]}
            >
              <Txt
                variant="small"
                color={message.role === "user" ? theme.inkForeground : theme.textSecondary}
              >
                {message.text}
              </Txt>
            </View>
          ))
        )}
      </View>

      <View style={[styles.composer, { borderColor: theme.border, backgroundColor: theme.card }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={t("assistant_placeholder")}
          placeholderTextColor={theme.muted}
          style={[styles.input, { color: theme.text }]}
          onSubmitEditing={answer}
          returnKeyType="send"
          accessibilityLabel={t("assistant_placeholder")}
        />
        <Pressable
          onPress={answer}
          accessibilityRole="button"
          accessibilityLabel={t("assistant_send")}
          style={({ pressed }) => [
            styles.sendButton,
            { backgroundColor: theme.ink, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Send size={17} color={theme.inkForeground} />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  spacer: { width: 40 },
  heading: { gap: Spacing.two },
  introCard: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  spark: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  suggestions: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
  messages: { gap: Spacing.two, paddingVertical: Spacing.two },
  bubble: { maxWidth: "88%", padding: Spacing.three, borderRadius: Radius.lg },
  bubbleAssistant: { alignSelf: "flex-start", borderTopLeftRadius: 4 },
  bubbleUser: { alignSelf: "flex-end", borderTopRightRadius: 4 },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingLeft: Spacing.three,
    paddingRight: 5,
    paddingVertical: 5,
  },
  input: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 15, minHeight: 38 },
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
});
