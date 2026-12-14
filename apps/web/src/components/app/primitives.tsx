import { BrandMark } from "@pww/brand";
import { colors } from "@pww/design-tokens";
import type { DiscoveryCategory, DiscoveryStatus } from "@pww/shared";
import type { ReactNode } from "react";
import { categoryLabel, statusLabel } from "#/lib/labels";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

/** Wordmark compacto: os "?" em teal são a assinatura da marca. */
export function Logo({
  className,
  mark = true,
  animate = false,
}: {
  className?: string;
  mark?: boolean;
  animate?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[0.45em] font-heading font-extrabold tracking-tight",
        className,
      )}
    >
      {mark && <BrandMark size="1.75em" animate={animate} label={m.brand_mark_label()} />}
      <span>
        POR WHO<span className="text-teal">?</span> &amp; WHY<span className="text-teal">?</span>
      </span>
    </span>
  );
}

/** Estado da descoberta: ponto de cor + rótulo (a cor nunca é o único sinal). */
export function StatusBadge({
  status,
  className,
}: {
  status: DiscoveryStatus;
  className?: string;
}) {
  const tone = colors.status[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        className,
      )}
      style={{ borderColor: `${tone}40`, backgroundColor: `${tone}14` }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: tone }} />
      {statusLabel(status)}
    </span>
  );
}

export function CategoryTag({ category }: { category: DiscoveryCategory | null }) {
  if (!category) return null;
  return (
    <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
      {categoryLabel(category)}
    </span>
  );
}

export function Ref({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("font-mono text-xs tracking-wide text-muted-foreground", className)}>
      {value}
    </span>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">{children}</p>
  );
}

export function PageHeader({
  kicker,
  title,
  description,
  actions,
}: {
  kicker?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {kicker && <Kicker>{kicker}</Kicker>}
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-16 text-center">
      <span className="font-heading text-5xl font-extrabold text-teal">?</span>
      <p className="mt-4 font-heading text-lg font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card p-5 sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-heading text-base font-bold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
