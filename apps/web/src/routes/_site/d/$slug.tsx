import { CATEGORY_SLUGS, provinceSlug } from "@pww/shared";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowLeft, BadgeCheck, Check, Crown, Lock, ShieldCheck, Unlock } from "lucide-react";
import { motion } from "motion/react";
import { CategoryTag, Ref } from "#/components/app/primitives";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { EvidenceArt } from "#/components/feed/EvidenceArt";
import { AuthorAvatar, FeedPost } from "#/components/feed/FeedPost";
import { LockedSection } from "#/components/feed/Paywall";
import { Button } from "#/components/ui/button";
import { toggleFollowing, useAccess, useFollowing } from "#/features/engagement";
import { feedItemQuery, relatedTo } from "#/features/feed";
import type { FeedItem } from "#/features/feed-data";
import { feedItems } from "#/features/feed-data";
import { formatAOA, formatDate, formatRelative } from "#/lib/format";
import { categoryLabel, roleLabel } from "#/lib/labels";
import { breadcrumbLd, paywalledArticleLd, seo } from "#/lib/seo";
import { m } from "#/paraglide/messages";

/**
 * Página pública de uma descoberta/relatório: resumo e verificação abertos a todos;
 * dados completos atrás do paywall (desbloqueio individual ou Plano Business).
 */
export const Route = createFileRoute("/_site/d/$slug")({
  // Loader no servidor: conteúdo público + metadados no HTML (SEO). Links antigos por id → 301 para o slug.
  loader: async ({ params, context }) => {
    const item = await context.queryClient.ensureQueryData(feedItemQuery(params.slug));
    if (!item) throw notFound();
    if (item.slug !== params.slug) {
      throw redirect({ to: "/d/$slug", params: { slug: item.slug }, statusCode: 301 });
    }
    return { item };
  },
  head: ({ loaderData }) => {
    const item = loaderData?.item;
    if (!item) return {};
    const path = `/d/${item.slug}`;
    return seo({
      title: `${item.title} — ${item.region}`,
      description: item.teaser,
      path,
      type: "article",
      jsonLd: [
        paywalledArticleLd({
          headline: item.title,
          description: item.teaser,
          path,
          datePublished: item.createdAt,
          author: { name: item.author.name, path: `/u/${item.author.slug}` },
          region: item.region,
          isReport: item.kind === "report",
        }),
        breadcrumbLd([
          { name: "POR WHO? & WHY?", path: "/" },
          { name: categoryLabel(item.category), path: `/explore/${CATEGORY_SLUGS[item.category]}` },
          ...(item.province
            ? [
                {
                  name: item.province,
                  path: `/explore/${CATEGORY_SLUGS[item.category]}/${provinceSlug(item.province)}`,
                },
              ]
            : []),
          { name: item.title, path },
        ]),
      ],
    });
  },
  component: PublicDiscovery,
});

const EASE = [0.22, 1, 0.36, 1] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <h2 className="mb-4 font-heading text-base font-bold">{title}</h2>
      {children}
    </section>
  );
}

function UnlockedContent({ item }: { item: FeedItem }) {
  const locked = item.locked;
  if (!locked) return null;
  return (
    <div className="flex flex-col gap-5">
      <Section title={m.locked_details()}>
        <p className="leading-relaxed">{locked.details}</p>
      </Section>
      <Section title={m.locked_data()}>
        <dl className="grid gap-3 sm:grid-cols-2">
          {locked.data.map(([label, value], i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.07, ease: EASE }}
              className="rounded-xl border p-4"
            >
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-heading text-2xl font-extrabold">{value}</dd>
            </motion.div>
          ))}
        </dl>
      </Section>
      {item.evidence.length > 0 && (
        <Section title={`${m.locked_evidence()} · ${item.evidence.length}`}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {item.evidence.map((e) => (
              <EvidenceArt
                key={e.id}
                seed={e.id}
                kind={e.kind}
                className="aspect-[4/3] rounded-lg"
              />
            ))}
          </div>
        </Section>
      )}
      <Section title={m.locked_contacts()}>
        <ul className="flex flex-col gap-3">
          {locked.contacts.map((c) => (
            <li
              key={c.role}
              className="flex flex-col gap-1 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{c.role}</p>
                <p className="text-sm text-muted-foreground">{c.channel}</p>
              </div>
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-teal/12 px-2.5 py-1 text-xs font-medium text-teal-ink">
                <ShieldCheck className="size-3.5" /> {m.contact_authorized()}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title={m.locked_sources()}>
        <ul className="flex flex-col gap-2 text-sm">
          {locked.sources.map((s) => (
            <li key={s} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-teal-ink" /> {s}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">{locked.method}</p>
      </Section>
    </div>
  );
}

function PublicDiscovery() {
  const { item } = Route.useLoaderData();
  const { unlocked, viaPlan } = useAccess(item.id);
  const following = useFollowing();
  const requireAuth = useRequireAuth();

  // Missões nunca têm paywall: mostra a publicação tal como no feed.
  if (item.kind === "mission") {
    return (
      <div className="mx-auto max-w-[640px]">
        <FeedPost item={item} />
      </div>
    );
  }

  const isFollowing = following.includes(item.author.id);
  const authorCount = feedItems.filter((x) => x.author.id === item.author.id && x.proof).length;
  const facts = [
    { label: m.key_region(), value: item.region },
    { label: m.key_category(), value: categoryLabel(item.category) },
    { label: m.key_observed(), value: formatRelative(item.createdAt) },
    { label: m.key_evidence(), value: String(item.evidence.length) },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-6">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> {m.back_to_feed()}
        </Link>
        <nav
          aria-label="breadcrumb"
          className="-mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link
            to="/explore/$category"
            params={{ category: CATEGORY_SLUGS[item.category] }}
            className="hover:text-foreground hover:underline"
          >
            {categoryLabel(item.category)}
          </Link>
          {item.province && (
            <>
              <span>/</span>
              <Link
                to="/explore/$category/$region"
                params={{
                  category: CATEGORY_SLUGS[item.category],
                  region: provinceSlug(item.province),
                }}
                className="hover:text-foreground hover:underline"
              >
                {item.province}
              </Link>
            </>
          )}
        </nav>

        <header>
          <div className="flex flex-wrap items-center gap-2">
            {item.kind === "report" && (
              <span className="rounded-md bg-ink px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-foreground">
                {m.report_label()} · {item.report?.period}
              </span>
            )}
            <CategoryTag category={item.category} />
            <Ref value={item.ref} />
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mt-4 text-3xl leading-tight font-bold sm:text-5xl"
          >
            {item.title}
          </motion.h1>
          <div className="mt-5 flex items-center gap-3">
            <AuthorAvatar author={item.author} />
            <div className="text-sm">
              <p className="flex items-center gap-1 font-semibold">
                <Link to="/u/$slug" params={{ slug: item.author.slug }} className="hover:underline">
                  {item.author.name}
                </Link>
                {item.author.verified && <BadgeCheck className="size-4 text-teal-ink" />}
              </p>
              <p className="text-xs text-muted-foreground">
                {roleLabel(item.author.role)} · {formatRelative(item.createdAt)}
              </p>
            </div>
          </div>
        </header>

        <p className="text-lg leading-relaxed">{item.teaser}</p>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="rounded-xl border bg-card p-4">
              <dt className="text-xs text-muted-foreground">{f.label}</dt>
              <dd className="mt-1 truncate text-sm font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>

        {item.proof && (
          <section className="flex gap-4 rounded-2xl border border-teal/30 bg-teal/[0.06] p-5">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal-ink" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-teal-ink">
                {m.detail_proof()}
              </p>
              <p className="mt-1 text-sm font-medium">
                {m.post_verified_by({ who: item.proof.by, date: formatDate(item.proof.at) })}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{item.proof.note}</p>
            </div>
          </section>
        )}

        <div id="dados" className="paywalled scroll-mt-24">
          <LockedSection item={item} unlocked={unlocked}>
            <UnlockedContent item={item} />
          </LockedSection>
        </div>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-22 lg:self-start">
        <section
          className={`rounded-2xl border p-5 ${unlocked ? "border-teal/40 bg-teal/[0.06]" : "bg-card"}`}
        >
          {unlocked ? (
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-teal text-obsidian">
                {viaPlan ? <Crown className="size-5" /> : <Unlock className="size-5" />}
              </span>
              <p className="font-medium">{viaPlan ? m.plan_active() : m.unlocked_badge()}</p>
            </div>
          ) : (
            <>
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5" /> {m.locked_label()}
              </p>
              <p className="mt-2 font-heading text-3xl font-extrabold">
                {formatAOA(item.price ?? 0)}
              </p>
              <p className="mt-4 text-xs font-medium text-muted-foreground">
                {m.paywall_includes()}
              </p>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                {item.locked?.includes.map((x) => (
                  <li key={x} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-teal-ink" /> {x}
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-5 h-11 w-full rounded-full">
                <a href="#dados">{m.action_view_data()}</a>
              </Button>
            </>
          )}
        </section>

        <section className="rounded-2xl border bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">{m.author_title()}</p>
          <div className="mt-3 flex items-center gap-3">
            <Link to="/u/$slug" params={{ slug: item.author.slug }} aria-label={item.author.name}>
              <AuthorAvatar author={item.author} className="size-12" />
            </Link>
            <div className="min-w-0">
              <Link
                to="/u/$slug"
                params={{ slug: item.author.slug }}
                className="block truncate font-semibold hover:underline"
              >
                {item.author.name}
              </Link>
              <p className="text-xs text-muted-foreground">
                {m.author_discoveries({ count: String(authorCount) })}
              </p>
            </div>
          </div>
          <Button
            variant={isFollowing ? "secondary" : "outline"}
            className="mt-4 w-full rounded-full"
            onClick={() => {
              const run = () => toggleFollowing(item.author.id);
              if (requireAuth("follow", run)) run();
            }}
          >
            {isFollowing ? m.rail_following() : m.rail_follow()}
          </Button>
        </section>

        {relatedTo(item).length > 0 && (
          <section className="rounded-2xl border bg-card p-5">
            <p className="text-xs font-medium text-muted-foreground">{m.related_title()}</p>
            <ul className="mt-3 flex flex-col gap-3">
              {relatedTo(item).map((r) => (
                <li key={r.id}>
                  <Link to="/d/$slug" params={{ slug: r.slug }} className="group flex gap-3">
                    {r.evidence[0] ? (
                      <EvidenceArt
                        seed={r.evidence[0].id}
                        kind={r.evidence[0].kind}
                        className="size-14 shrink-0 rounded-lg"
                      />
                    ) : (
                      <span className="size-14 shrink-0 rounded-lg bg-ink" />
                    )}
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm font-medium group-hover:underline">
                        {r.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{r.region}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </div>
  );
}
