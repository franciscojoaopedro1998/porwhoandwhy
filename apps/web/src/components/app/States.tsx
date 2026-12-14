import { type ErrorComponentProps, Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Compass, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { m } from "#/paraglide/messages";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Carregamento da marca: um "?" que pulsa dentro de um anel teal em órbita. Sempre centrado —
 * `fullscreen` ocupa o ecrã inteiro (transições de página); sem ele, centra-se na área disponível.
 */
export function BrandLoader({
  fullscreen = false,
  label,
}: {
  fullscreen?: boolean;
  label?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <output
      aria-live="polite"
      className={`flex w-full flex-col items-center justify-center gap-5 ${
        fullscreen ? "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" : "min-h-[60vh]"
      }`}
    >
      <div className="relative size-20">
        {/* anel de fundo */}
        <span className="absolute inset-0 rounded-full border-2 border-muted" />
        {/* arco teal em rotação */}
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-teal border-r-teal/40"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 1.1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        />
        {/* ponto em órbita: "uma descoberta a caminho" */}
        <motion.span
          className="absolute inset-0"
          animate={reduce ? undefined : { rotate: -360 }}
          transition={{ duration: 2.4, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        >
          <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-foreground" />
        </motion.span>
        <motion.span
          className="absolute inset-0 flex items-center justify-center font-heading text-3xl font-extrabold text-teal"
          animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 1.4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
        >
          ?
        </motion.span>
      </div>
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
        {label ?? m.loading_label()}
      </p>
    </output>
  );
}

/** Pontos que se ligam por trás do 404/erro (decoração silenciosa, sem distrair). */
function Constellation() {
  const reduce = useReducedMotion();
  const points = [
    [12, 20],
    [28, 62],
    [46, 30],
    [64, 72],
    [80, 26],
    [90, 58],
  ] as const;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      {points.slice(1).map(([x, y], i) => {
        const [px, py] = points[i] ?? [0, 0];
        return (
          <motion.line
            key={`l-${x}-${y}`}
            x1={px}
            y1={py}
            x2={x}
            y2={y}
            className="stroke-foreground/10"
            strokeWidth="0.15"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: reduce ? 0 : 1.2,
              delay: reduce ? 0 : 0.3 + i * 0.15,
              ease: EASE,
            }}
          />
        );
      })}
      {points.map(([x, y], i) => (
        <motion.circle
          key={`p-${x}-${y}`}
          cx={x}
          cy={y}
          r="0.6"
          className={i === 2 ? "fill-teal" : "fill-foreground/25"}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: reduce ? 0 : 0.2 + i * 0.12 }}
        />
      ))}
    </svg>
  );
}

function StateLayout({
  big,
  kicker,
  title,
  body,
  children,
}: {
  big: React.ReactNode;
  kicker: string;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-[80vh] w-full items-center justify-center overflow-hidden px-4 py-16">
      <Constellation />
      <div className="relative flex max-w-xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="font-heading text-[clamp(6rem,22vw,11rem)] leading-none font-extrabold tracking-[-0.06em]"
        >
          {big}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          className="flex flex-col items-center"
        >
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-teal-ink">
            {kicker}
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-3 text-muted-foreground">{body}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}

/** 404 — "Esta página ainda não foi descoberta." */
export function NotFound() {
  const router = useRouter();
  const reduce = useReducedMotion();
  return (
    <StateLayout
      kicker={m.notfound_kicker()}
      title={m.notfound_title()}
      body={m.notfound_body()}
      big={
        <span className="inline-flex items-baseline">
          4
          <motion.span
            className="inline-block text-teal"
            animate={reduce ? undefined : { rotate: [0, -12, 10, 0] }}
            transition={{
              duration: 2.4,
              repeat: Number.POSITIVE_INFINITY,
              repeatDelay: 1.2,
              ease: "easeInOut",
            }}
          >
            ?
          </motion.span>
          4
        </span>
      }
    >
      <Button asChild className="h-11 rounded-full px-6">
        <Link to="/">
          <Compass /> {m.notfound_back()}
        </Link>
      </Button>
      <Button
        variant="outline"
        className="h-11 rounded-full px-6"
        onClick={() => router.history.back()}
      >
        <ArrowLeft /> {m.go_back()}
      </Button>
    </StateLayout>
  );
}

/** Erro inesperado numa rota: mensagem humana, tentar de novo e detalhes técnicos (dobráveis). */
export function ErrorView({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const message = error instanceof Error ? error.message : error ? String(error) : "";
  const [open, setOpen] = useState(false);
  return (
    <StateLayout
      kicker={m.error_kicker()}
      title={m.error_title()}
      body={m.error_body()}
      big={
        <span className="inline-flex items-baseline">
          <span className="text-teal">?</span>!
        </span>
      }
    >
      <Button
        className="h-11 rounded-full px-6"
        onClick={() => {
          reset();
          void router.invalidate();
        }}
      >
        <RotateCcw /> {m.error_retry()}
      </Button>
      <Button asChild variant="outline" className="h-11 rounded-full px-6">
        <Link to="/">
          <Compass /> {m.notfound_back()}
        </Link>
      </Button>
      {message && (
        <div className="w-full">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mt-2 text-xs text-muted-foreground underline-offset-4 hover:underline"
            aria-expanded={open}
          >
            {m.error_details()}
          </button>
          {open && (
            <pre className="mt-3 max-h-40 overflow-auto rounded-lg bg-muted p-3 text-left font-mono text-xs whitespace-pre-wrap">
              {message}
            </pre>
          )}
        </div>
      )}
    </StateLayout>
  );
}
