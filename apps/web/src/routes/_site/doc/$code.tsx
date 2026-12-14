import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { BrandLoader } from "#/components/app/States";
import { Seal } from "#/components/sales/SaleParts";
import { findOrderByCode, type Order } from "#/features/sales";
import { formatDate } from "#/lib/format";
import { seo } from "#/lib/seo";
import { m } from "#/paraglide/messages";

/**
 * Verificação pública de um documento vendido (QR do relatório). Mostra só o essencial — nunca o conteúdo.
 * Demo: consulta as vendas guardadas no browser; em produção a API valida o código.
 */
export const Route = createFileRoute("/_site/doc/$code")({
  head: () =>
    seo({
      title: m.doc_verify_title(),
      description: m.doc_verify_note(),
      path: "/doc",
      noindex: true,
    }),
  component: VerifyDocument,
});

const mask = (text: string) =>
  `${text.slice(0, 1)}${"•".repeat(Math.max(2, Math.min(8, text.length - 2)))}${text.slice(-1)}`;

function VerifyDocument() {
  const { code } = Route.useParams();
  const [state, setState] = useState<{ loading: boolean; order: Order | null }>({
    loading: true,
    order: null,
  });
  useEffect(() => setState({ loading: false, order: findOrderByCode(code) }), [code]);
  if (state.loading) return <BrandLoader />;
  const order = state.order;

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-10 text-center">
      {order ? (
        <>
          <div className="text-teal-ink">
            <Seal date={formatDate(order.createdAt)} size={150} />
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 inline-flex items-center gap-2 font-medium text-teal-ink"
          >
            <ShieldCheck className="size-5" /> {m.doc_verify_valid()}
          </motion.p>
          <h1 className="mt-2 text-2xl font-bold">{order.item.title}</h1>
          <dl className="mt-6 w-full divide-y rounded-2xl border bg-card text-left text-sm">
            {[
              [m.pdf_order(), order.id],
              [m.pdf_reference(), order.item.ref],
              [m.pdf_date(), formatDate(order.createdAt)],
              [m.pdf_seller(), `Member ID ${order.seller.memberRef}`],
              [m.pdf_buyer(), mask(order.buyer.organization ?? order.buyer.name)],
              [m.pdf_authenticity(), code.toUpperCase()],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <>
          <span className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="size-8" />
          </span>
          <h1 className="mt-6 text-2xl font-bold">{m.doc_verify_invalid()}</h1>
          <p className="mt-2 font-mono text-sm text-muted-foreground">{code}</p>
          <p className="mt-4 text-sm text-muted-foreground">{m.doc_verify_invalid_body()}</p>
        </>
      )}
      <p className="mt-8 text-xs text-muted-foreground">{m.doc_verify_note()}</p>
      <Link to="/" className="mt-4 text-sm font-medium hover:underline">
        {m.back_to_feed()}
      </Link>
    </div>
  );
}
