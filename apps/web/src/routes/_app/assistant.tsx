import { createFileRoute } from "@tanstack/react-router";
import { ArrowUp, Info, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { initials } from "#/components/app/AppShell";
import { PageHeader } from "#/components/app/primitives";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { useMe } from "#/features/queries";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/assistant")({
  component: Assistant,
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === "string" && search.q.trim() ? search.q : undefined,
  }),
});

const EASE = [0.22, 1, 0.36, 1] as const;

type Answer = { intro: string; items: string[] } | { text: string };
type Message = { id: string; role: "user" | "assistant"; content: string; answer?: Answer };

/**
 * Modo demonstração: sem modelo ligado, só há respostas preparadas para as três sugestões.
 * Nunca se gera conteúdo que pareça um facto — as respostas são guias e listas de verificação.
 */
function answerFor(prompt: string): Answer {
  const presets: [string, () => Answer][] = [
    [
      m.ai_suggest_1(),
      () => ({
        intro: m.ai_a1_intro(),
        items: [m.ai_a1_1(), m.ai_a1_2(), m.ai_a1_3(), m.ai_a1_4(), m.ai_a1_5()],
      }),
    ],
    [
      m.ai_suggest_2(),
      () => ({
        intro: m.ai_a2_intro(),
        items: [m.ai_a2_1(), m.ai_a2_2(), m.ai_a2_3(), m.ai_a2_4(), m.ai_a2_5()],
      }),
    ],
    [
      m.ai_suggest_3(),
      () => ({
        intro: m.ai_a3_intro(),
        items: [m.ai_a3_1(), m.ai_a3_2(), m.ai_a3_3(), m.ai_a3_4(), m.ai_a3_5()],
      }),
    ],
  ];
  const match = presets.find(([q]) => q.trim().toLowerCase() === prompt.trim().toLowerCase());
  return match ? match[1]() : { text: m.ai_generic_answer() };
}

function Thinking() {
  return (
    <div className="flex gap-1.5 px-1 py-2">
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="size-1.5 rounded-full bg-teal"
          animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Number.POSITIVE_INFINITY, duration: 0.8, delay: dot * 0.15 }}
        />
      ))}
    </div>
  );
}

function AssistantAnswer({ answer }: { answer: Answer }) {
  if ("text" in answer)
    return <p className="leading-relaxed text-muted-foreground">{answer.text}</p>;
  return (
    <div>
      <p className="leading-relaxed">{answer.intro}</p>
      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-teal-ink">
        {m.ai_hypothesis()}
      </p>
      <ol className="mt-2 flex flex-col gap-2">
        {answer.items.map((item, i) => (
          <motion.li
            key={item}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1, duration: 0.45, ease: EASE }}
            className="flex gap-3 rounded-lg bg-muted/70 px-3 py-2.5 text-sm"
          >
            <span className="font-mono text-teal-ink">{i + 1}</span>
            {item}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function Assistant() {
  const { q } = Route.useSearch();
  const { data: me } = useMe();
  const [input, setInput] = useState(q ?? "");
  const [messages, setMessages] = useState<Message[]>([]);
  const [thinking, setThinking] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const suggestions = [m.ai_suggest_1(), m.ai_suggest_2(), m.ai_suggest_3()];

  useEffect(() => {
    if (messages.length || thinking)
      bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  const send = (text: string) => {
    const prompt = text.trim();
    if (!prompt || thinking) return;
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", content: prompt }]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", content: "", answer: answerFor(prompt) },
      ]);
      setThinking(false);
    }, 900);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader kicker={m.nav_assistant()} title={m.ai_title()} description={m.ai_subtitle()} />

      <p className="flex items-start gap-2 rounded-lg border border-dashed px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" /> {m.ai_demo_notice()}
      </p>

      <div className="flex min-h-[460px] flex-col rounded-2xl border bg-card">
        <div className="flex flex-1 flex-col gap-6 p-5 sm:p-7">
          {messages.length === 0 && !thinking && (
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-teal text-obsidian">
                <Sparkles className="size-5" />
              </span>
              <p className="mt-4 font-heading text-xl font-bold">{m.ai_name()}</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{m.ai_rule()}</p>
              <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-3">
                {suggestions.map((s, i) => (
                  <motion.button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.08, duration: 0.45, ease: EASE }}
                    whileHover={{ y: -3 }}
                    className="rounded-xl border bg-background p-4 text-left text-sm transition-colors hover:border-teal"
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                {msg.role === "user" ? (
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-ink text-[10px] font-semibold text-ink-foreground">
                      {me ? initials(me.fullName) : m.ai_you()}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal text-obsidian">
                    <Sparkles className="size-4" />
                  </span>
                )}
                <div
                  className={
                    msg.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm text-primary-foreground"
                      : "max-w-[90%] flex-1"
                  }
                >
                  {msg.role === "user"
                    ? msg.content
                    : msg.answer && <AssistantAnswer answer={msg.answer} />}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {thinking && (
            <div className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal text-obsidian">
                <Sparkles className="size-4" />
              </span>
              <Thinking />
            </div>
          )}
          <div ref={bottom} />
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
          className="sticky bottom-20 flex items-end gap-2 border-t bg-card/95 p-3 backdrop-blur sm:p-4 lg:bottom-0"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder={m.ai_placeholder()}
            aria-label={m.ai_placeholder()}
            className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:border-teal"
          />
          <Button
            type="submit"
            size="icon"
            className="size-11 rounded-full"
            disabled={!input.trim() || thinking}
            aria-label={m.ai_send()}
          >
            <ArrowUp />
          </Button>
        </form>
      </div>
    </div>
  );
}
