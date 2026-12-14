import { Check, FileText } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "#/components/ui/dialog";
import { legalDoc } from "#/content/legal";
import {
  acceptDocument,
  hasAcceptedCurrent,
  LEGAL_VERSIONS,
  type LegalDocument,
  useConsents,
} from "#/features/account";
import { formatDate } from "#/lib/format";
import { m } from "#/paraglide/messages";
import { getLocale } from "#/paraglide/runtime";

/** Página completa de um documento legal: índice fixo + secções com âncoras. */
export function LegalPage({ doc }: { doc: LegalDocument }) {
  const content = legalDoc(getLocale(), doc);
  const consents = useConsents();
  const [active, setActive] = useState(content.sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const s of content.sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [content.sections]);

  return (
    <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav className="sticky top-22 flex flex-col gap-0.5 text-sm" aria-label={content.title}>
          {content.sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`rounded-lg px-3 py-1.5 transition-colors ${active === s.id ? "bg-card font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {s.title}
            </a>
          ))}
        </nav>
      </aside>
      <article className="rounded-2xl border bg-card p-6 sm:p-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          {m.legal_version({ date: formatDate(`${LEGAL_VERSIONS[doc]}T12:00:00Z`) })}
        </p>
        <h1 className="mt-3 text-4xl font-bold">{content.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{content.intro}</p>
        <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
          {m.legal_draft_notice()}
        </p>
        {hasAcceptedCurrent(consents, doc) && (
          <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-teal-ink">
            <Check className="size-4" />{" "}
            {m.legal_accepted_on({ date: formatDate(consents[doc]?.acceptedAt ?? "") })}
          </p>
        )}
        <div className="mt-10 flex flex-col gap-10">
          {content.sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-heading text-xl font-bold">{s.title}</h2>
              <div className="mt-3 flex flex-col gap-3 leading-relaxed text-muted-foreground">
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}

/**
 * Leitura obrigatória antes de aceitar: o botão "Li e aceito" só fica activo depois de chegar ao fim.
 * A aceitação fica guardada com a versão e a data (em produção: members.consents).
 */
export function LegalDialog({
  doc,
  open,
  onOpenChange,
  onAccepted,
}: {
  doc: LegalDocument;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAccepted: () => void;
}) {
  const content = legalDoc(getLocale(), doc);
  const scroller = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reachedEnd, setReachedEnd] = useState(false);

  useEffect(() => {
    if (!open) return;
    setProgress(0);
    setReachedEnd(false);
  }, [open]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const ratio = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
    setProgress(Math.min(1, ratio));
    if (ratio > 0.97) setReachedEnd(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] max-w-2xl flex-col gap-0 overflow-hidden rounded-2xl p-0">
        <div className="border-b p-6 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted">
              <FileText className="size-5" />
            </span>
            <div>
              <DialogTitle className="font-heading text-xl font-bold">{content.title}</DialogTitle>
              <DialogDescription>
                {m.legal_version({ date: formatDate(`${LEGAL_VERSIONS[doc]}T12:00:00Z`) })}
              </DialogDescription>
            </div>
          </div>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-muted">
            <motion.span
              className="block h-full bg-teal"
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>
        <div ref={scroller} onScroll={onScroll} className="flex-1 overflow-y-auto px-6 py-5">
          <p className="leading-relaxed text-muted-foreground">{content.intro}</p>
          {content.sections.map((s) => (
            <section key={s.id} className="mt-6">
              <h3 className="font-heading font-bold">{s.title}</h3>
              {s.body.map((p) => (
                <p key={p} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
        <div className="flex flex-col gap-2 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {reachedEnd ? m.legal_ready() : m.legal_scroll_hint()}
          </p>
          <Button
            className="rounded-full px-6"
            disabled={!reachedEnd}
            onClick={() => {
              acceptDocument(doc);
              onAccepted();
              onOpenChange(false);
            }}
          >
            <Check /> {m.legal_accept()}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
