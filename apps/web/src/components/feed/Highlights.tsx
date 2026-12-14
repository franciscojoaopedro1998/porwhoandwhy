import { Link, useNavigate } from "@tanstack/react-router";
import { Camera, FileText, MapPin, Tag } from "lucide-react";
import { motion } from "motion/react";
import { initials } from "#/components/app/AppShell";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { feedItems } from "#/features/feed-data";
import { useSession } from "#/features/session";
import { categoryLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";
import { EvidenceArt } from "./EvidenceArt";

const EASE = [0.22, 1, 0.36, 1] as const;

/** "O que descobriste hoje?" — o convite principal da rede, no topo do feed. */
export function Composer() {
  const session = useSession();
  const requireAuth = useRequireAuth();
  const navigate = useNavigate();
  const go = () => {
    const run = () => navigate({ to: "/discoveries/new" });
    if (requireAuth("compose", run)) void run();
  };
  const chips = [
    { icon: Camera, label: m.composer_photo() },
    { icon: MapPin, label: m.composer_location() },
    { icon: Tag, label: m.composer_category() },
  ];
  return (
    <section className="rounded-2xl border bg-card p-4">
      <div className="flex items-center gap-3">
        <Avatar className="size-10">
          <AvatarFallback className="bg-ink text-xs font-semibold text-ink-foreground">
            {session ? initials(session.user.name) : "?"}
          </AvatarFallback>
        </Avatar>
        <button
          type="button"
          onClick={go}
          className="h-11 flex-1 rounded-full border bg-muted/60 px-5 text-left text-[15px] text-muted-foreground transition-colors hover:bg-muted"
        >
          {m.composer_placeholder()}
        </button>
      </div>
      <div className="mt-3 flex gap-1 border-t pt-3">
        {chips.map(({ icon: Icon, label }) => (
          <button
            key={label}
            type="button"
            onClick={go}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Icon className="size-4 text-teal-ink" /> {label}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Faixa horizontal de destaques (estilo "stories"), com a missão ao vivo e o relatório do mês. */
export function Highlights() {
  const featured = feedItems.filter((i) => i.featured);
  const rest = feedItems.filter((i) => !i.featured && i.kind === "discovery").slice(0, 3);
  const items = [...featured, ...rest];

  return (
    <section aria-label={m.highlights_title()}>
      <h2 className="mb-3 px-1 font-heading text-sm font-bold">{m.highlights_title()}</h2>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
        {items.map((item, i) => {
          const content = (
            <>
              {item.kind === "discovery" && item.evidence[0] ? (
                <EvidenceArt
                  seed={item.evidence[0].id}
                  kind={item.evidence[0].kind}
                  className="absolute inset-0 blur-[1px]"
                />
              ) : (
                <div
                  className={`absolute inset-0 ${item.kind === "mission" ? "bg-teal" : "bg-ink"}`}
                >
                  {item.kind === "report" && (
                    <FileText className="absolute top-1/2 left-1/2 size-16 -translate-x-1/2 -translate-y-1/2 text-white/10" />
                  )}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              {item.kind === "mission" && (
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-75" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-red-500" />
                  </span>
                  {m.highlight_live()}
                </span>
              )}
              {item.kind !== "mission" && (
                <Avatar className="absolute top-3 left-3 size-8 ring-2 ring-teal">
                  <AvatarFallback className="bg-ink text-[10px] font-semibold text-ink-foreground">
                    {initials(item.author.name.replace(/\(.*\)/, ""))}
                  </AvatarFallback>
                </Avatar>
              )}
              <div className="absolute inset-x-3 bottom-3 text-white">
                <p className="font-mono text-[9px] uppercase tracking-wider text-white/70">
                  {categoryLabel(item.category)}
                </p>
                <p className="mt-1 line-clamp-3 text-sm leading-snug font-semibold">{item.title}</p>
              </div>
            </>
          );
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}
              whileHover={{ y: -4 }}
              className="relative aspect-[3/4] w-36 shrink-0 snap-start overflow-hidden rounded-2xl sm:w-40"
            >
              {item.kind === "mission" ? (
                <Link to="/missions" className="absolute inset-0">
                  {content}
                </Link>
              ) : (
                <Link to="/d/$slug" params={{ slug: item.slug }} className="absolute inset-0">
                  {content}
                </Link>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
