import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Compass, Star } from "lucide-react";
import { motion } from "motion/react";
import { EmptyState, PageHeader, Ref } from "#/components/app/primitives";
import { Button } from "#/components/ui/button";
import { shortCode, useOrders } from "#/features/sales";
import { formatAOA, formatDate } from "#/lib/format";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/purchases/")({ component: Purchases });

function Purchases() {
  const orders = useOrders();
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.nav_purchases()}
        title={m.purchases_title()}
        description={m.purchases_subtitle()}
      />
      {orders.length === 0 ? (
        <EmptyState
          title={m.purchases_empty_title()}
          body={m.purchases_empty_body()}
          action={
            <Button asChild className="rounded-full">
              <Link to="/">
                <Compass /> {m.nav_feed()}
              </Link>
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((o, i) => (
            <motion.li
              key={o.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link
                to="/purchases/$id"
                params={{ id: o.id }}
                className="flex flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-teal sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{o.item.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Ref value={o.id} className="text-[11px]" /> · {formatDate(o.createdAt)} ·{" "}
                    {m.pdf_authenticity()}{" "}
                    <span className="font-mono">{shortCode(o.authenticity)}</span>
                  </p>
                </div>
                <span
                  className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs ${o.review ? "bg-teal/12 text-teal-ink" : "bg-amber-500/12 text-amber-700 dark:text-amber-400"}`}
                >
                  <Star className="size-3" />{" "}
                  {o.review ? m.delivery_tab_review_done() : m.delivery_tab_review()}
                </span>
                <span className="font-mono text-sm">{formatAOA(o.price)}</span>
                <ChevronRight className="hidden size-4 text-muted-foreground sm:block" />
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
