import { Link } from "@tanstack/react-router";
import { BadgeCheck, CornerDownRight, ShieldAlert, ThumbsUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { initials } from "#/components/app/AppShell";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import type { FeedItem } from "#/features/feed-data";
import { useSession } from "#/features/session";
import { askQuestion, containsContact, useQuestions } from "#/features/social";
import { formatRelative } from "#/lib/format";
import { m } from "#/paraglide/messages";
import { AuthorAvatar } from "../shared";

/**
 * Perguntas ao autor antes de comprar (fio público, estilo comentários). Sem contactos: a regra anti-fraude
 * bloqueia telefones, e-mails e redes — os contactos verificados fazem parte dos dados desbloqueados.
 */
export function Questions({ item }: { item: FeedItem }) {
  const list = useQuestions(item.id);
  const session = useSession();
  const requireAuth = useRequireAuth();
  const [text, setText] = useState("");
  const blocked = containsContact(text);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="mt-3 flex flex-col gap-4 border-t pt-4">
        <form
          className="flex gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim() || blocked) return;
            const run = () => {
              askQuestion(item.id, session?.user.name ?? m.ai_you(), text);
              setText("");
              toast.success(m.qa_sent());
            };
            if (requireAuth("interest", run)) run();
          }}
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-ink text-[10px] font-semibold text-ink-foreground">
              {session ? initials(session.user.name) : "?"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div
              className={`flex items-center gap-2 rounded-2xl border px-3 py-1.5 transition-colors focus-within:border-teal ${blocked ? "border-destructive" : ""}`}
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={m.qa_placeholder()}
                aria-label={m.qa_placeholder()}
                maxLength={400}
                className="h-8 flex-1 bg-transparent text-sm outline-none"
              />
              <Button
                type="submit"
                size="sm"
                className="h-7 rounded-full px-3"
                disabled={!text.trim() || blocked}
              >
                {m.qa_send()}
              </Button>
            </div>
            <AnimatePresence>
              {blocked && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-1.5 flex items-start gap-1.5 text-xs text-destructive"
                >
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0" /> {m.qa_contact_blocked()}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </form>

        <ul className="flex flex-col gap-4">
          {list.map((q) => (
            <li key={q.id} className="flex gap-3">
              <Avatar className={`size-8 ${q.author.org ? "rounded-lg" : ""}`}>
                <AvatarFallback
                  className={`text-[10px] font-semibold ${q.author.org ? "rounded-lg bg-ink text-ink-foreground" : "bg-muted"}`}
                >
                  {initials(q.author.name.replace(/\(.*\)/, ""))}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="rounded-2xl rounded-tl-sm bg-muted/70 px-3.5 py-2.5">
                  <p className="text-xs font-semibold">
                    {q.author.slug ? (
                      <Link
                        to="/u/$slug"
                        params={{ slug: q.author.slug }}
                        className="hover:underline"
                      >
                        {q.author.name}
                      </Link>
                    ) : (
                      q.author.name
                    )}
                  </p>
                  <p className="mt-0.5 text-sm">{q.text}</p>
                </div>
                <p className="mt-1 flex gap-3 px-2 text-[11px] text-muted-foreground">
                  <span>{formatRelative(q.at)}</span>
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="size-3" /> {q.helpful}
                  </span>
                </p>
                {q.answer ? (
                  <div className="mt-2 flex gap-2">
                    <CornerDownRight className="mt-2 size-4 shrink-0 text-muted-foreground" />
                    <AuthorAvatar author={item.author} className="size-7" />
                    <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-teal/30 bg-teal/[0.06] px-3.5 py-2.5">
                      <p className="flex items-center gap-1 text-xs font-semibold">
                        {item.author.name} <BadgeCheck className="size-3.5 text-teal-ink" />
                        <span className="font-normal text-muted-foreground">· {m.qa_author()}</span>
                      </p>
                      <p className="mt-0.5 text-sm">{q.answer.text}</p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 px-2 text-[11px] text-amber-700 dark:text-amber-400">
                    {m.qa_awaiting()}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
        {list.length === 0 && (
          <p className="text-center text-xs text-muted-foreground">{m.qa_empty()}</p>
        )}
      </div>
    </motion.div>
  );
}
