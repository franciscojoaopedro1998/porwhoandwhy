import type { DiscoveryStatus } from "@pww/shared";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { CategoryTag, EmptyState, PageHeader, Ref, StatusBadge } from "#/components/app/primitives";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { useMyDiscoveries } from "#/features/queries";
import { formatRelative } from "#/lib/format";
import { statusLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/discoveries/")({ component: MyDiscoveries });

type Filter = { key: string; label: () => string; statuses: DiscoveryStatus[] | null };

const FILTERS: Filter[] = [
  { key: "all", label: m.mine_all, statuses: null },
  { key: "draft", label: () => statusLabel("draft"), statuses: ["draft"] },
  {
    key: "review",
    label: m.stat_in_review,
    statuses: ["registered", "evidence_provided", "under_review"],
  },
  { key: "update", label: () => statusLabel("needs_update"), statuses: ["needs_update"] },
  { key: "verified", label: m.stat_verified, statuses: ["verified", "buyer_confirmed"] },
  { key: "rejected", label: () => statusLabel("rejected"), statuses: ["rejected"] },
];

function MyDiscoveries() {
  const { data, isLoading } = useMyDiscoveries();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const all = data ?? [];
  const active = FILTERS.find((f) => f.key === filter) ?? FILTERS[0];
  const rows = active?.statuses ? all.filter((d) => active.statuses?.includes(d.status)) : all;
  const countFor = (f: Filter) =>
    f.statuses ? all.filter((d) => f.statuses?.includes(d.status)).length : all.length;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.nav_my_discoveries()}
        title={m.mine_title()}
        description={m.mine_subtitle()}
        actions={
          <Button asChild className="min-h-11 rounded-full px-5">
            <Link to="/discoveries/new">
              <Plus /> {m.nav_new_discovery()}
            </Link>
          </Button>
        }
      />

      <div className="-mx-4 flex gap-1 overflow-x-auto border-b px-4 [scrollbar-width:none]">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`relative shrink-0 px-3 pt-1 pb-3 text-sm transition-colors ${
              filter === f.key
                ? "font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.label()}
            <span className="ml-1.5 font-mono text-xs text-muted-foreground">{countFor(f)}</span>
            {filter === f.key && (
              <motion.span
                layoutId="mine-tab"
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-teal"
              />
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={`row-${i}`} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          title={m.mine_empty_title()}
          body={m.mine_empty_body()}
          action={
            <Button asChild className="rounded-full">
              <Link to="/discoveries/new">
                <Plus /> {m.nav_new_discovery()}
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop: tabela */}
          <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">{m.col_reference()}</th>
                  <th className="px-5 py-3 font-medium">{m.col_title()}</th>
                  <th className="px-5 py-3 font-medium">{m.col_category()}</th>
                  <th className="px-5 py-3 font-medium">{m.col_status()}</th>
                  <th className="px-5 py-3 text-right font-medium">{m.col_updated()}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d, i) => (
                  <motion.tr
                    key={d.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => navigate({ to: "/discoveries/$id", params: { id: d.id } })}
                    className="cursor-pointer border-b transition-colors last:border-0 hover:bg-muted/60"
                  >
                    <td className="px-5 py-4">
                      {d.ref ? (
                        <Ref value={d.ref} />
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="max-w-80 px-5 py-4">
                      <Link
                        to="/discoveries/$id"
                        params={{ id: d.id }}
                        className="block truncate font-medium hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {d.title}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      {d.category ? (
                        <CategoryTag category={d.category} />
                      ) : (
                        <span className="text-xs text-muted-foreground">{m.no_category()}</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-5 py-4 text-right text-xs whitespace-nowrap text-muted-foreground">
                      {formatRelative(d.updatedAt)}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Telemóvel: lista */}
          <ul className="flex flex-col gap-2 md:hidden">
            {rows.map((d) => (
              <li key={d.id}>
                <Link
                  to="/discoveries/$id"
                  params={{ id: d.id }}
                  className="flex items-center gap-3 rounded-xl border bg-card p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{d.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StatusBadge status={d.status} />
                      <span className="text-xs text-muted-foreground">
                        {formatRelative(d.updatedAt)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
