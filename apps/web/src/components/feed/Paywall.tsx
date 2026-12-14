import { Link, useRouterState } from "@tanstack/react-router";
import {
  Check,
  CreditCard,
  Crown,
  FileText,
  Loader2,
  Lock,
  Mail,
  Receipt,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { Button } from "#/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "#/components/ui/dialog";
import { unlock } from "#/features/engagement";
import { BUSINESS_PLAN_PRICE, type FeedItem } from "#/features/feed-data";
import { readOrganizationName } from "#/features/organization";
import { profiles } from "#/features/profiles";
import { createOrder, type Order } from "#/features/sales";
import { activateBusinessPlan, useSession } from "#/features/session";
import { credibility } from "#/lib/credibility";
import { formatAOA } from "#/lib/format";
import { m } from "#/paraglide/messages";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Conteúdo de substituição mostrado por baixo do véu: só formas, NUNCA os dados reais
 * (sem acesso, os dados não chegam ao browser — em produção a API nem os devolve).
 */
export function LockedPlaceholder({ rows = 5 }: { rows?: number }) {
  const widths = ["92%", "78%", "86%", "64%", "88%", "70%", "81%"];
  return (
    <div aria-hidden="true" className="pointer-events-none select-none blur-[5px]">
      <div className="flex flex-col gap-3">
        {Array.from({ length: rows }, (_, i) => (
          <div key={`ph-${i}`} className="flex items-center gap-4">
            <span
              className="h-3 rounded-full bg-foreground/20"
              style={{ width: widths[i % widths.length] }}
            />
          </div>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={`cell-${i}`} className="rounded-lg border p-3">
            <span className="block h-2.5 w-1/2 rounded-full bg-foreground/15" />
            <span className="mt-2 block h-4 w-3/4 rounded-full bg-foreground/30" />
          </div>
        ))}
      </div>
    </div>
  );
}

type Method = "multicaixa" | "reference" | "card";
type Product = "single" | "business";

/** Checkout de demonstração: escolhe produto e forma de pagamento — não pede nem guarda dados de pagamento. */
export function CheckoutDialog({
  item,
  open,
  onOpenChange,
}: {
  item: FeedItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [product, setProduct] = useState<Product>("single");
  const [method, setMethod] = useState<Method>("multicaixa");
  const [phase, setPhase] = useState<"choose" | "processing" | "done">("choose");
  const price = product === "single" ? (item.price ?? 0) : BUSINESS_PLAN_PRICE;

  useEffect(() => {
    if (open) setPhase("choose");
  }, [open]);

  const [order, setOrder] = useState<Order | null>(null);
  const session = useSession();

  const pay = () => {
    setPhase("processing");
    setTimeout(async () => {
      if (product === "single") unlock(item.id);
      else activateBusinessPlan();
      // Venda institucional: encomenda + relatório com carimbo + envio por e-mail ao comprador.
      const created = await createOrder({
        item,
        product,
        method,
        price,
        buyer: {
          name: session?.user.name ?? "",
          email: session?.user.email ?? "",
          organization:
            session?.accountType === "organization" ? readOrganizationName() : undefined,
        },
        credibility: (ref) => {
          const p = profiles.find((x) => x.ref === ref);
          return p ? credibility(p).score : null;
        },
      });
      setOrder(created);
      setPhase("done");
    }, 1700);
  };

  const methods: { id: Method; label: string; icon: ReactNode }[] = [
    { id: "multicaixa", label: m.method_multicaixa(), icon: <Smartphone className="size-4" /> },
    { id: "reference", label: m.method_reference(), icon: <Receipt className="size-4" /> },
    { id: "card", label: m.method_card(), icon: <CreditCard className="size-4" /> },
  ];

  const option = (active: boolean) =>
    `flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
      active ? "border-foreground bg-muted/60" : "hover:border-foreground/30"
    }`;

  return (
    <Dialog open={open} onOpenChange={(v) => phase !== "processing" && onOpenChange(v)}>
      <DialogContent className="max-w-md gap-0 rounded-2xl p-0">
        <AnimatePresence mode="wait" initial={false}>
          {phase === "choose" && (
            <motion.div
              key="choose"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              <DialogTitle className="font-heading text-xl font-bold">
                {m.checkout_title()}
              </DialogTitle>
              <DialogDescription className="mt-1 line-clamp-2">{item.title}</DialogDescription>

              <p className="mt-6 text-xs font-medium text-muted-foreground">
                {m.checkout_product()}
              </p>
              <div className="mt-2 flex flex-col gap-2">
                <button
                  type="button"
                  className={option(product === "single")}
                  onClick={() => setProduct("single")}
                >
                  <Lock className="mt-0.5 size-4" />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{m.checkout_single()}</span>
                    <span className="block text-xs text-muted-foreground">
                      {m.checkout_single_hint()}
                    </span>
                  </span>
                  <span className="font-mono text-sm">{formatAOA(item.price ?? 0)}</span>
                </button>
                <button
                  type="button"
                  className={option(product === "business")}
                  onClick={() => setProduct("business")}
                >
                  <Crown className="mt-0.5 size-4 text-teal-ink" />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{m.checkout_business()}</span>
                    <span className="block text-xs text-muted-foreground">
                      {m.checkout_business_hint()}
                    </span>
                  </span>
                  <span className="font-mono text-sm">
                    {formatAOA(BUSINESS_PLAN_PRICE)}
                    <span className="text-xs text-muted-foreground">{m.checkout_month()}</span>
                  </span>
                </button>
              </div>

              <p className="mt-6 text-xs font-medium text-muted-foreground">
                {m.checkout_method()}
              </p>
              <div className="mt-2 grid gap-2">
                {methods.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => setMethod(x.id)}
                    className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors ${
                      method === x.id ? "border-foreground" : "hover:border-foreground/30"
                    }`}
                  >
                    {x.icon} {x.label}
                    <span
                      className={`ml-auto flex size-4 items-center justify-center rounded-full border ${
                        method === x.id ? "border-foreground bg-foreground" : ""
                      }`}
                    >
                      {method === x.id && <span className="size-1.5 rounded-full bg-background" />}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between border-t pt-4">
                <span className="text-sm text-muted-foreground">{m.checkout_total()}</span>
                <span className="font-heading text-2xl font-extrabold">{formatAOA(price)}</span>
              </div>
              <Button className="mt-4 h-12 w-full rounded-full text-base" onClick={pay}>
                {m.checkout_pay({ price: formatAOA(price) })}
              </Button>
              <p className="mt-3 text-center text-[11px] text-muted-foreground">
                {m.checkout_demo()}
              </p>
            </motion.div>
          )}

          {phase === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center px-6 py-16 text-center"
            >
              <DialogTitle className="sr-only">{m.checkout_processing()}</DialogTitle>
              <Loader2 className="size-8 animate-spin text-teal-ink" />
              <p className="mt-4 font-medium">{m.checkout_processing()}</p>
              <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-muted">
                <motion.span
                  className="block h-full bg-teal"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.6, ease: "easeInOut" }}
                />
              </div>
            </motion.div>
          )}

          {phase === "done" && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center px-6 py-12 text-center"
            >
              <motion.span
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 14 }}
                className="flex size-16 items-center justify-center rounded-full bg-teal text-obsidian"
              >
                <Check className="size-8" />
              </motion.span>
              <DialogTitle className="mt-5 font-heading text-2xl font-bold">
                {m.checkout_success()}
              </DialogTitle>
              <DialogDescription className="mt-1">{m.checkout_success_body()}</DialogDescription>
              {order && (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-xs">
                  <Mail className="size-3.5 text-teal-ink" />{" "}
                  {m.checkout_emailed({ email: order.buyer.email })}
                </p>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                {order && (
                  <Button asChild className="h-11 rounded-full px-6">
                    <Link
                      to="/purchases/$id"
                      params={{ id: order.id }}
                      onClick={() => onOpenChange(false)}
                    >
                      <FileText /> {m.checkout_delivery()}
                    </Link>
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="h-11 rounded-full px-6"
                  onClick={() => onOpenChange(false)}
                >
                  {m.checkout_view()}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Secção protegida: sem acesso mostra formas esbatidas + véu translúcido com a oferta;
 * com acesso, o véu dissolve-se e os dados aparecem.
 */
export function LockedSection({
  item,
  unlocked,
  children,
}: {
  item: FeedItem;
  unlocked: boolean;
  children: ReactNode;
}) {
  const session = useSession();
  const requireAuth = useRequireAuth();
  const href = useRouterState({ select: (s) => s.location.href });
  const [checkout, setCheckout] = useState(false);

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {unlocked ? (
          <motion.div
            key="open"
            initial={{ opacity: 0, filter: "blur(14px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            {children}
          </motion.div>
        ) : (
          <motion.div
            key="locked"
            exit={{ opacity: 0, filter: "blur(20px)" }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="rounded-2xl border bg-card p-6">
              <LockedPlaceholder rows={6} />
              <div className="mt-6">
                <LockedPlaceholder rows={3} />
              </div>
            </div>

            {/* Véu translúcido */}
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-gradient-to-b from-background/10 via-background/60 to-background/90 p-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
                className="w-full max-w-md rounded-2xl border bg-background/75 p-6 text-center shadow-[0_30px_80px_-30px_rgba(16,16,16,0.45)] backdrop-blur-xl"
              >
                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-ink text-teal">
                  <Lock className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold">{m.paywall_title()}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{m.paywall_body()}</p>
                {item.locked && (
                  <ul className="mt-4 flex flex-wrap justify-center gap-1.5">
                    {item.locked.includes.map((x) => (
                      <li
                        key={x}
                        className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs"
                      >
                        <Check className="size-3 text-teal-ink" /> {x}
                      </li>
                    ))}
                  </ul>
                )}
                {session ? (
                  <div className="mt-6 flex flex-col gap-2">
                    <Button
                      className="h-12 rounded-full text-base"
                      onClick={() => setCheckout(true)}
                    >
                      {m.paywall_unlock({ price: formatAOA(item.price ?? 0) })}
                    </Button>
                    <Button
                      variant="ghost"
                      className="rounded-full text-sm"
                      onClick={() => setCheckout(true)}
                    >
                      <Crown className="size-4 text-teal-ink" />
                      {m.paywall_plan({ price: formatAOA(BUSINESS_PLAN_PRICE) })}
                    </Button>
                  </div>
                ) : (
                  <div className="mt-6 flex flex-col gap-2">
                    <Button
                      className="h-12 rounded-full text-base"
                      onClick={() => requireAuth("unlock", () => setCheckout(true))}
                    >
                      {m.paywall_unlock({ price: formatAOA(item.price ?? 0) })}
                    </Button>
                    <Button asChild variant="ghost" className="rounded-full text-sm">
                      <Link to="/login" search={{ redirect: href }}>
                        {m.paywall_login()}
                      </Link>
                    </Button>
                  </div>
                )}
                <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <ShieldCheck className="size-3.5" /> {m.paywall_privacy()}
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <CheckoutDialog item={item} open={checkout} onOpenChange={setCheckout} />
    </div>
  );
}
