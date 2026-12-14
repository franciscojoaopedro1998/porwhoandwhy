import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Banknote, CalendarDays, FileCheck2, MapPin, ShoppingBag, Users } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { initials } from "#/components/app/AppShell";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { shareLink } from "#/components/feed/FeedPost";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { feedItems } from "#/features/feed-data";
import { allGroups } from "#/features/groups";
import { formatAOA, formatDate } from "#/lib/format";
import { categoryLabel, groupRoleLabel } from "#/lib/labels";
import { breadcrumbLd, seo } from "#/lib/seo";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_site/g/$slug")({
  loader: ({ params }) => {
    const group = allGroups().find((g) => g.slug === params.slug);
    if (!group) throw notFound();
    return { group };
  },
  head: ({ loaderData }) => {
    const g = loaderData?.group;
    if (!g) return {};
    const path = `/g/${g.slug}`;
    return seo({
      title: `${g.name} — ${m.group_label()}`,
      description: g.description,
      path,
      jsonLd: [
        {
          "@type": "Organization",
          name: g.name,
          description: g.description,
          member: g.members.map((x) => ({ "@type": "Person", name: x.name })),
        },
        breadcrumbLd([
          { name: "POR WHO? & WHY?", path: "/" },
          { name: g.name, path },
        ]),
      ],
    });
  },
  component: GroupPage,
});

const EASE = [0.22, 1, 0.36, 1] as const;
const SPLIT_COLORS = [
  "bg-teal",
  "bg-foreground",
  "bg-muted-foreground",
  "bg-amber-500",
  "bg-sky-500",
];

function GroupPage() {
  const { group } = Route.useLoaderData();
  const requireAuth = useRequireAuth();
  const publications = feedItems.filter((i) => group.publications.includes(i.id));

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <section className="relative overflow-hidden rounded-2xl bg-ink p-6 text-ink-foreground sm:p-8">
        <span
          aria-hidden="true"
          className="absolute -top-8 right-2 font-heading text-[11rem] leading-none font-extrabold text-teal/15"
        >
          ?
        </span>
        <p className="relative font-mono text-[10px] uppercase tracking-[0.25em] text-teal">
          {m.group_label()}
        </p>
        <h1 className="relative mt-3 text-3xl font-bold sm:text-5xl">{group.name}</h1>
        <p className="relative mt-3 max-w-2xl text-white/70">{group.description}</p>
        <p className="relative mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/60">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" /> {group.region}
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" /> {formatDate(group.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" />{" "}
            {m.group_members_count({ count: String(group.members.length) })}
          </span>
        </p>
        <ul className="relative mt-4 flex flex-wrap gap-1.5">
          {group.categories.map((c) => (
            <li key={c} className="rounded-full bg-white/10 px-2.5 py-1 text-xs">
              {categoryLabel(c)}
            </li>
          ))}
        </ul>
        <div className="relative mt-6 flex flex-wrap gap-2">
          {group.open && (
            <Button
              className="rounded-full bg-teal text-obsidian hover:bg-teal/90"
              onClick={() => {
                const run = () => toast.success(m.group_join_requested());
                if (requireAuth("follow", run)) run();
              }}
            >
              {m.group_request_join()}
            </Button>
          )}
          <Button
            variant="ghost"
            className="rounded-full text-white hover:bg-white/10 hover:text-white"
            onClick={() => shareLink(`/g/${group.slug}`)}
          >
            {m.action_share()}
          </Button>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-3">
        {[
          {
            icon: FileCheck2,
            label: m.group_stat_publications(),
            value: String(group.publications.length),
          },
          { icon: ShoppingBag, label: m.profile_stat_sold(), value: String(group.stats.sold) },
          {
            icon: Banknote,
            label: m.profile_stat_earnings(),
            value: formatAOA(group.stats.earnings),
          },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon className="size-3.5" /> {label}
            </p>
            <p className="mt-2 font-heading text-xl font-extrabold sm:text-2xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border bg-card p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold">{m.group_publications()}</h2>
          {publications.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">{m.profile_no_publications()}</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {publications.map((item) => (
                <li key={item.id}>
                  <Link
                    to="/d/$slug"
                    params={{ slug: item.slug }}
                    className="block rounded-xl border p-4 transition-colors hover:border-teal"
                  >
                    <p className="text-xs text-muted-foreground">
                      {categoryLabel(item.category)} · {item.region}
                    </p>
                    <p className="mt-1 font-medium">{item.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border bg-card p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold">{m.group_split_title()}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{m.group_split_body()}</p>
          <div className="mt-5 flex h-3 overflow-hidden rounded-full">
            {group.members.map((x, i) => (
              <motion.span
                key={x.slug}
                className={`${SPLIT_COLORS[i % SPLIT_COLORS.length]} h-full border-r-2 border-card last:border-0`}
                initial={{ width: 0 }}
                animate={{ width: `${x.share}%` }}
                transition={{ duration: 0.9, delay: 0.2 + i * 0.1, ease: EASE }}
              />
            ))}
          </div>
          <ul className="mt-5 flex flex-col gap-3">
            {group.members.map((x, i) => (
              <li key={x.slug} className="flex items-center gap-3">
                <span
                  className={`size-2.5 shrink-0 rounded-full ${SPLIT_COLORS[i % SPLIT_COLORS.length]}`}
                />
                <Link
                  to="/u/$slug"
                  params={{ slug: x.slug }}
                  className="flex min-w-0 flex-1 items-center gap-2.5"
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-muted text-[10px] font-semibold">
                      {initials(x.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium hover:underline">
                      {x.name}
                    </span>
                    <span className="text-xs text-muted-foreground">{groupRoleLabel(x.role)}</span>
                  </span>
                </Link>
                <span className="font-mono text-sm font-medium">{x.share}%</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
