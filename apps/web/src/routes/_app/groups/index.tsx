import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Plus, Users } from "lucide-react";
import { motion } from "motion/react";
import { initials } from "#/components/app/AppShell";
import { EmptyState, PageHeader } from "#/components/app/primitives";
import { Button } from "#/components/ui/button";
import { allGroups, useCreatedGroups } from "#/features/groups";
import { formatAOA } from "#/lib/format";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/groups/")({ component: Groups });

const ME = "nzinga-domingos";

function Groups() {
  useCreatedGroups(); // re-renderiza quando um grupo é criado
  const groups = allGroups();
  const mine = groups.filter((g) => g.members.some((x) => x.slug === ME));
  const others = groups.filter((g) => !mine.includes(g));

  const card = (g: (typeof groups)[number], i: number) => (
    <motion.li
      key={g.slug}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.05 }}
    >
      <Link
        to="/g/$slug"
        params={{ slug: g.slug }}
        className="group flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-teal"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-ink font-heading font-bold text-teal">
            {initials(g.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading font-bold">{g.name}</p>
            <p className="text-xs text-muted-foreground">
              <Users className="mr-1 inline size-3" />
              {m.group_members_count({ count: String(g.members.length) })} · {g.region}
            </p>
          </div>
          <ArrowUpRight className="ml-auto size-4 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{g.description}</p>
        <p className="mt-auto pt-4 text-xs text-muted-foreground">
          {m.profile_stat_sold()}:{" "}
          <span className="font-medium text-foreground">{g.stats.sold}</span> ·{" "}
          {formatAOA(g.stats.earnings)}
        </p>
      </Link>
    </motion.li>
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.nav_groups()}
        title={m.groups_title()}
        description={m.groups_subtitle()}
        actions={
          <Button asChild className="min-h-11 rounded-full px-5">
            <Link to="/groups/new">
              <Plus /> {m.group_create()}
            </Link>
          </Button>
        }
      />
      <section>
        <h2 className="mb-3 font-heading text-base font-bold">{m.groups_mine()}</h2>
        {mine.length === 0 ? (
          <EmptyState
            title={m.groups_empty_title()}
            body={m.groups_empty_body()}
            action={
              <Button asChild className="rounded-full">
                <Link to="/groups/new">
                  <Plus /> {m.group_create()}
                </Link>
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">{mine.map(card)}</ul>
        )}
      </section>
      <section>
        <h2 className="mb-3 font-heading text-base font-bold">{m.groups_discover()}</h2>
        <ul className="grid gap-4 md:grid-cols-2">{others.map(card)}</ul>
      </section>
    </div>
  );
}
