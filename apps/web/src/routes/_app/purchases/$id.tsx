import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CreditCard,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Panel, Ref } from "#/components/app/primitives";
import { BrandLoader, NotFound } from "#/components/app/States";
import { EmailPreview, pdfLabels, Seal } from "#/components/sales/SaleParts";
import { Button } from "#/components/ui/button";
import { Textarea } from "#/components/ui/textarea";
import { allFeedItems } from "#/features/feed-data";
import { resendEmail, reviewOrder, shortCode, useOrder } from "#/features/sales";
import { downloadBlob } from "#/lib/card-export";
import { formatAOA, formatDate, formatDateTime } from "#/lib/format";
import { buildReportPdf } from "#/lib/report-pdf";
import { m } from "#/paraglide/messages";

/** Entrega de uma compra: estado, relatório PDF, e-mail enviado, vendedor (só Member ID) e avaliação. */
export const Route = createFileRoute("/_app/purchases/$id")({ component: Delivery });

const EASE = [0.22, 1, 0.36, 1] as const;
type Criteria = "accuracy" | "evidence" | "usefulness";

function StarPicker({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm">{label}</span>
      <fieldset className="flex" aria-label={label} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            aria-label={m.rating_aria({ value: String(n) })}
            aria-pressed={value === n}
            className="p-0.5"
          >
            <Star
              className={`size-6 transition-colors ${(hover || value) >= n ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`}
            />
          </button>
        ))}
      </fieldset>
    </div>
  );
}

function Delivery() {
  const { id } = Route.useParams();
  const order = useOrder(id);
  const [tab, setTab] = useState<"email" | "review">("email");
  const [pdfBusy, setPdfBusy] = useState(false);
  const [ratings, setRatings] = useState<Record<Criteria, number>>({
    accuracy: 0,
    evidence: 0,
    usefulness: 0,
  });
  const [comment, setComment] = useState("");

  // Compras de demo vivem no browser: espera pela hidratação antes de decidir que não existe.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <BrandLoader />;
  if (!order) return <NotFound />;
  const item = allFeedItems().find((i) => i.id === order.item.id);
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const verifyUrl = `${origin}/doc/${shortCode(order.authenticity)}`;
  const date = formatDate(order.createdAt);
  const vat = Math.round(order.price - order.price / 1.14);

  const steps = [
    { label: m.delivery_paid(), at: order.createdAt, done: true },
    { label: m.delivery_report(), at: order.deliveredAt, done: true },
    { label: m.delivery_emailed(), at: order.emailSentAt, done: true },
    { label: m.delivery_reviewed(), at: order.review?.at, done: Boolean(order.review) },
  ];

  const downloadPdf = async () => {
    if (!item) return;
    setPdfBusy(true);
    try {
      const blob = await buildReportPdf(order, item, verifyUrl, pdfLabels());
      downloadBlob(blob, `${order.id.toLowerCase()}-${order.item.ref.toLowerCase()}.pdf`);
      toast.success(m.delivery_pdf_ready());
    } catch {
      toast.error(m.error_title());
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/purchases"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {m.nav_purchases()}
      </Link>

      <header className="flex flex-col gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          {m.delivery_kicker()}
        </p>
        <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{order.item.title}</h1>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Ref value={order.id} /> · <Ref value={order.item.ref} /> · {date}
        </p>
      </header>

      {/* Estado da entrega */}
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((s, i) => (
          <motion.li
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, ease: EASE }}
            className={`rounded-xl border p-4 ${s.done ? "border-teal/40 bg-teal/[0.06]" : "border-dashed"}`}
          >
            <span
              className={`flex size-7 items-center justify-center rounded-full ${s.done ? "bg-teal text-obsidian" : "bg-muted text-muted-foreground"}`}
            >
              {s.done ? <Check className="size-4" /> : <Star className="size-3.5" />}
            </span>
            <p className="mt-3 text-sm font-medium">{s.label}</p>
            <p className="text-xs text-muted-foreground">
              {s.at ? formatDateTime(s.at) : m.delivery_pending()}
            </p>
          </motion.li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Certificado / documento */}
        <section className="relative overflow-hidden rounded-2xl bg-ink p-6 text-ink-foreground sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-teal">
                {m.pdf_subtitle()}
              </p>
              <h2 className="mt-2 text-2xl font-bold">{m.pdf_title()}</h2>
              <p className="mt-2 max-w-md text-sm text-white/65">{m.delivery_doc_body()}</p>
              <ul className="mt-4 flex flex-col gap-1.5 text-sm text-white/80">
                {[
                  m.delivery_inc_1(),
                  m.delivery_inc_2(),
                  m.delivery_inc_3(),
                  m.delivery_inc_4(),
                ].map((x) => (
                  <li key={x} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-teal" /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="shrink-0 self-center text-teal sm:self-start">
              <Seal date={date} />
            </div>
          </div>
          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-white/60">{m.pdf_authenticity()}</p>
            <p className="mt-1 font-mono text-xl font-bold tracking-wider">
              {shortCode(order.authenticity)}
            </p>
            <a
              href={verifyUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs text-teal hover:underline"
            >
              {m.delivery_verify_link()} <ExternalLink className="size-3" />
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              className="rounded-full bg-teal text-obsidian hover:bg-teal/90"
              onClick={downloadPdf}
              disabled={pdfBusy || !item}
            >
              {pdfBusy ? <Loader2 className="animate-spin" /> : <Download />}{" "}
              {m.delivery_download_pdf()}
            </Button>
            <Button
              variant="ghost"
              className="rounded-full text-white hover:bg-white/10 hover:text-white"
              onClick={() => {
                resendEmail(order.id);
                toast.success(m.delivery_resent({ email: order.buyer.email }));
              }}
            >
              <RotateCcw /> {m.delivery_resend()}
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full text-white hover:bg-white/10 hover:text-white"
            >
              <Link to="/d/$slug" params={{ slug: order.item.slug }}>
                {m.action_view_data()}
              </Link>
            </Button>
          </div>
        </section>

        <div className="flex flex-col gap-6">
          {/* Vendedor: só Member ID (anti-fraude) */}
          <Panel title={m.delivery_seller()}>
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-muted">
                <ShieldCheck className="size-5 text-teal-ink" />
              </span>
              <div>
                <p className="font-mono text-sm font-bold">{order.seller.memberRef}</p>
                <p className="text-xs text-muted-foreground">
                  {m.cred_title()}:{" "}
                  <span className="font-medium text-foreground">
                    {order.seller.credibility ?? "—"}/100
                  </span>{" "}
                  · {m.profile_stat_sold()}: {order.seller.verifiedSales}
                </p>
              </div>
            </div>
            <p className="mt-4 flex gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
              <BadgeCheck className="mt-0.5 size-4 shrink-0 text-teal-ink" /> {m.pdf_seller_note()}
            </p>
          </Panel>

          <Panel title={m.delivery_receipt()}>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  {order.product === "single" ? m.checkout_single() : m.checkout_business()}
                </dt>
                <dd>{formatAOA(order.price - vat)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{m.pdf_vat()} (14%)</dt>
                <dd>{formatAOA(vat)}</dd>
              </div>
              <div className="flex justify-between border-t pt-2 font-medium">
                <dt>{m.checkout_total()}</dt>
                <dd>{formatAOA(order.price)}</dd>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                {order.method === "card" ? (
                  <CreditCard className="size-3.5" />
                ) : (
                  <Receipt className="size-3.5" />
                )}
                {
                  {
                    multicaixa: m.method_multicaixa(),
                    reference: m.method_reference(),
                    card: m.method_card(),
                  }[order.method]
                }
              </div>
            </dl>
          </Panel>
        </div>
      </div>

      {/* E-mail enviado / Avaliação */}
      <div className="flex gap-1 border-b">
        {(
          [
            { id: "email", label: m.delivery_tab_email(), icon: Mail },
            {
              id: "review",
              label: order.review ? m.delivery_tab_review_done() : m.delivery_tab_review(),
              icon: Star,
            },
          ] as const
        ).map(({ id: t, label, icon: Icon }) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`relative inline-flex items-center gap-1.5 px-4 pt-1 pb-3 text-sm ${tab === t ? "font-medium" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Icon className="size-4" /> {label}
            {tab === t && (
              <motion.span
                layoutId="delivery-tab"
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-teal"
              />
            )}
          </button>
        ))}
      </div>

      {tab === "email" && <EmailPreview order={order} verifyUrl={verifyUrl} />}

      {tab === "review" &&
        (order.review ? (
          <Panel>
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-teal text-obsidian">
                <Check className="size-5" />
              </span>
              <div>
                <p className="font-medium">{m.review_thanks()}</p>
                <p className="text-xs text-muted-foreground">{formatDateTime(order.review.at)}</p>
              </div>
            </div>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              {(["accuracy", "evidence", "usefulness"] as const).map((k) => (
                <li key={k} className="flex justify-between">
                  <span className="text-muted-foreground">
                    {
                      {
                        accuracy: m.review_accuracy(),
                        evidence: m.review_evidence(),
                        usefulness: m.review_usefulness(),
                      }[k]
                    }
                  </span>
                  <span className="font-medium">{"★".repeat(order.review?.ratings[k] ?? 0)}</span>
                </li>
              ))}
            </ul>
            {order.review.comment && (
              <p className="mt-4 rounded-lg bg-muted/60 p-3 text-sm">{order.review.comment}</p>
            )}
          </Panel>
        ) : (
          <Panel title={m.purchase_review_title()}>
            <p className="-mt-2 mb-5 text-sm text-muted-foreground">{m.review_intro()}</p>
            <form
              className="flex max-w-xl flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (Object.values(ratings).some((v) => v === 0))
                  return toast.error(m.purchase_review_missing());
                reviewOrder(order.id, { ratings, comment: comment.trim() });
                toast.success(m.review_thanks());
              }}
            >
              <StarPicker
                label={m.review_accuracy()}
                value={ratings.accuracy}
                onChange={(v) => setRatings({ ...ratings, accuracy: v })}
              />
              <StarPicker
                label={m.review_evidence()}
                value={ratings.evidence}
                onChange={(v) => setRatings({ ...ratings, evidence: v })}
              />
              <StarPicker
                label={m.review_usefulness()}
                value={ratings.usefulness}
                onChange={(v) => setRatings({ ...ratings, usefulness: v })}
              />
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={m.review_comment_ph()}
                rows={3}
                maxLength={600}
              />
              <p className="text-xs text-muted-foreground">{m.reviews_policy()}</p>
              <Button type="submit" className="self-start rounded-full">
                {m.review_submit()}
              </Button>
            </form>
          </Panel>
        ))}
    </div>
  );
}
