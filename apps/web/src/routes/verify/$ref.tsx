import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Logo } from "#/components/app/primitives";
import { Skeleton } from "#/components/ui/skeleton";
import { useMemberByRef } from "#/features/queries";
import { formatDate } from "#/lib/format";
import { roleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

/**
 * Página pública aberta pelo QR do cartão. Mostra SÓ informação autorizada: identificador, nome público,
 * estado e credenciais activas. Nunca contactos, localização ou histórico (secção 9 do documento-base).
 */
export const Route = createFileRoute("/verify/$ref")({ component: Verify });

const EASE = [0.22, 1, 0.36, 1] as const;

function Verify() {
  const { ref } = Route.useParams();
  const { data: member, isLoading } = useMemberByRef(ref);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  useEffect(() => setCheckedAt(new Date().toISOString()), []);
  const active = member?.credentials.filter((c) => c.status === "active") ?? [];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-muted/50 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="w-full max-w-md rounded-2xl border bg-card p-7 shadow-[0_30px_60px_-40px_rgba(16,16,16,0.5)]"
      >
        <div className="flex items-center justify-between">
          <Logo className="text-sm" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {m.verify_title()}
          </span>
        </div>

        {isLoading ? (
          <div className="mt-8 flex flex-col gap-3">
            <Skeleton className="h-16 w-16 rounded-full" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        ) : member ? (
          <>
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
              className="mt-8 flex size-16 items-center justify-center rounded-full bg-teal text-obsidian"
            >
              <BadgeCheck className="size-8" />
            </motion.div>
            <p className="mt-5 text-sm font-medium text-teal-ink">{m.verify_valid()}</p>
            <h1 className="mt-1 text-3xl font-bold">{member.publicName}</h1>
            <p className="mt-1 text-muted-foreground">
              {roleLabel(member.role)} · Angola ·{" "}
              {m.card_since({ year: String(new Date(member.since).getFullYear()) })}
            </p>
            <p className="mt-5 rounded-lg bg-muted px-4 py-3 font-mono text-lg tracking-wider">
              {member.ref}
            </p>

            {active.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-medium text-muted-foreground">
                  {m.identity_credentials()}
                </p>
                <ul className="mt-2 flex flex-col gap-2">
                  {active.map((c) => (
                    <li key={c.id} className="rounded-lg border p-3 text-sm">
                      <p className="font-medium">{c.mission}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {c.role} · {c.organizer} ·{" "}
                        {m.credential_valid({ date: formatDate(c.validUntil) })}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mt-8 flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="size-8" />
            </div>
            <h1 className="mt-5 text-2xl font-bold">{m.verify_invalid()}</h1>
            <p className="mt-2 font-mono text-sm text-muted-foreground">{ref}</p>
            <p className="mt-4 text-sm text-muted-foreground">{m.verify_invalid_body()}</p>
          </>
        )}

        <div className="mt-8 border-t pt-4 text-xs text-muted-foreground">
          <p>{m.verify_note()}</p>
          {checkedAt && <p className="mt-1">{m.verify_checked({ date: formatDate(checkedAt) })}</p>}
        </div>
      </motion.div>
    </main>
  );
}
