import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  BadgeCheck,
  Banknote,
  Briefcase,
  CalendarDays,
  Eye,
  EyeOff,
  FileCheck2,
  Languages,
  MapPin,
  Pencil,
  ShoppingBag,
  Target,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { initials } from "#/components/app/AppShell";
import { EmptyState, Ref } from "#/components/app/primitives";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { shareLink } from "#/components/feed/FeedPost";
import { CredibilityCard, Stars } from "#/components/profile/Credibility";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { useProfileSettings } from "#/features/account";
import { toggleFollowing, useFollowing } from "#/features/engagement";
import { allGroups } from "#/features/groups";
import { isOrganization, type Profile, profileQuery, publicationsOf } from "#/features/profiles";
import { useSession } from "#/features/session";
import { ratingAverage } from "#/lib/credibility";
import { formatAOA, formatCompact, formatDate } from "#/lib/format";
import { categoryLabel, roleLabel } from "#/lib/labels";
import { breadcrumbLd, profilePageLd, seo } from "#/lib/seo";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_site/u/$slug")({
  loader: async ({ params, context }) => {
    const profile = await context.queryClient.ensureQueryData(profileQuery(params.slug));
    if (!profile) throw notFound();
    return { profile };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.profile;
    if (!p) return {};
    const path = `/u/${p.slug}`;
    return seo({
      title: `${p.name} — ${roleLabel(p.role)} · ${p.province}`,
      description: p.bio,
      path,
      type: "profile",
      jsonLd: [
        profilePageLd({
          name: p.name,
          path,
          description: p.bio,
          jobTitle: roleLabel(p.role),
          region: p.province,
        }),
        breadcrumbLd([
          { name: "POR WHO? & WHY?", path: "/" },
          { name: p.name, path },
        ]),
      ],
    });
  },
  component: PublicProfile,
});

const EASE = [0.22, 1, 0.36, 1] as const;
type Tab = "publications" | "reviews" | "about";

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  hint?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </p>
      <p className="mt-2 font-heading text-2xl font-extrabold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function RatingSummary({ profile }: { profile: Profile }) {
  const avg = ratingAverage(profile);
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    n: profile.reviews.filter((r) => r.rating === star).length,
  }));
  const max = Math.max(1, ...counts.map((c) => c.n));
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <div className="text-center sm:w-40">
        <p className="font-heading text-5xl font-extrabold">{avg ? avg.toFixed(1) : "—"}</p>
        <Stars value={avg} />
        <p className="mt-1 text-xs text-muted-foreground">
          {m.reviews_count({ count: String(profile.reviews.length) })}
        </p>
      </div>
      <ul className="flex flex-1 flex-col gap-1.5">
        {counts.map(({ star, n }) => (
          <li key={star} className="flex items-center gap-3 text-xs">
            <span className="w-3 text-muted-foreground">{star}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full bg-amber-400"
                initial={{ width: 0 }}
                whileInView={{ width: `${(n / max) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: EASE }}
              />
            </span>
            <span className="w-4 text-right font-mono text-muted-foreground">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PublicProfile() {
  const loaded = Route.useLoaderData().profile;
  const session = useSession();
  const settings = useProfileSettings();
  const following = useFollowing();
  const requireAuth = useRequireAuth();
  const [tab, setTab] = useState<Tab>("publications");

  // O próprio membro vê o perfil com as escolhas que fez nas Definições (bio, mostrar arrecadado…).
  const isMe = Boolean(session) && loaded.slug === "nzinga-domingos";
  const profile: Profile = isMe
    ? { ...loaded, bio: settings.bio, showEarnings: settings.showEarnings }
    : loaded;
  const org = isOrganization(profile);
  const publications = publicationsOf(profile.slug);
  const groups = allGroups().filter((g) => g.members.some((x) => x.slug === profile.slug));
  const followId = `profile:${profile.slug}`;
  const isFollowing = following.includes(followId);
  const verifiedRate = profile.stats.published
    ? Math.round((profile.stats.verified / profile.stats.published) * 100)
    : 0;

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "publications", label: m.profile_tab_publications(), count: publications.length },
    ...(org
      ? []
      : [
          { id: "reviews" as const, label: m.profile_tab_reviews(), count: profile.reviews.length },
        ]),
    { id: "about", label: m.profile_tab_about() },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Capa + identidade */}
      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="relative h-36 bg-ink sm:h-44">
          <svg
            aria-hidden="true"
            viewBox="0 0 600 160"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full opacity-30"
          >
            <path
              d="M0 120 L120 70 L220 110 L340 40 L460 90 L600 30"
              fill="none"
              stroke="white"
              strokeWidth="0.8"
            />
            <path
              d="M0 60 L140 100 L260 50 L380 120 L520 60 L600 80"
              fill="none"
              stroke="white"
              strokeWidth="0.5"
            />
            {[120, 220, 340, 460].map((x, i) => (
              <circle
                key={x}
                cx={x}
                cy={[70, 110, 40, 90][i]}
                r="3"
                fill={i === 2 ? "#00C7B7" : "white"}
              />
            ))}
          </svg>
          <span
            aria-hidden="true"
            className="absolute -bottom-10 right-4 font-heading text-[10rem] leading-none font-extrabold text-teal/20"
          >
            ?
          </span>
        </div>
        <div className="relative px-5 pb-6 sm:px-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="-mt-12 w-fit rounded-full border-4 border-card"
          >
            <Avatar className={`size-24 ${org ? "rounded-2xl" : ""}`}>
              <AvatarFallback
                className={`text-2xl font-bold ${org ? "rounded-2xl bg-ink text-ink-foreground" : "bg-muted"}`}
              >
                {initials(profile.name.replace(/\(.*\)/, ""))}
              </AvatarFallback>
            </Avatar>
          </motion.div>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="flex items-center gap-2 text-3xl font-bold">
                {profile.name}
                {profile.verified && <BadgeCheck className="size-6 shrink-0 text-teal-ink" />}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span>{roleLabel(profile.role)}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" /> {profile.province}, Angola
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5" />{" "}
                  {m.card_since({ year: String(new Date(profile.since).getFullYear()) })}
                </span>
                <Ref value={profile.ref} />
              </p>
              {profile.badges.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {profile.badges.map((b) => (
                    <li
                      key={b}
                      className="rounded-full bg-teal/12 px-2.5 py-1 text-xs font-medium text-teal-ink"
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              {isMe ? (
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/settings">
                    <Pencil /> {m.profile_edit()}
                  </Link>
                </Button>
              ) : (
                <Button
                  variant={isFollowing ? "secondary" : "default"}
                  className="rounded-full px-6"
                  onClick={() => {
                    const run = () => toggleFollowing(followId);
                    if (requireAuth("follow", run)) run();
                  }}
                >
                  {isFollowing ? m.rail_following() : m.rail_follow()}
                </Button>
              )}
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => shareLink(`/u/${profile.slug}`)}
              >
                {m.action_share()}
              </Button>
            </div>
          </div>
          <p className="mt-5 max-w-2xl leading-relaxed">{profile.bio}</p>
          {!org && (
            <p className="mt-3 text-sm text-muted-foreground">
              <Users className="mr-1 inline size-4" />
              {m.profile_followers({
                count: formatCompact(profile.followers + (isFollowing ? 1 : 0)),
              })}
            </p>
          )}
        </div>
      </section>

      {!org && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Números que constroem a credibilidade */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat
              icon={FileCheck2}
              label={m.profile_stat_published()}
              value={String(profile.stats.published)}
            />
            <Stat
              icon={BadgeCheck}
              label={m.profile_stat_verified()}
              value={String(profile.stats.verified)}
              hint={m.profile_stat_verified_rate({ rate: String(verifiedRate) })}
            />
            <Stat
              icon={ShoppingBag}
              label={m.profile_stat_sold()}
              value={String(profile.stats.sold)}
            />
            <Stat
              icon={Banknote}
              label={m.profile_stat_earnings()}
              value={profile.showEarnings ? formatAOA(profile.stats.earnings) : m.profile_private()}
              hint={
                <span className="inline-flex items-center gap-1">
                  {profile.showEarnings ? (
                    <Eye className="size-3" />
                  ) : (
                    <EyeOff className="size-3" />
                  )}
                  {profile.showEarnings
                    ? m.profile_earnings_public()
                    : m.profile_earnings_private()}
                </span>
              }
            />
            <Stat
              icon={Target}
              label={m.profile_stat_missions()}
              value={String(profile.stats.missionsCompleted)}
            />
            <Stat
              icon={Briefcase}
              label={m.profile_stat_rating()}
              value={profile.reviews.length ? ratingAverage(profile).toFixed(1) : "—"}
              hint={
                profile.reviews.length ? (
                  <Stars value={ratingAverage(profile)} size="size-3" />
                ) : (
                  m.profile_no_reviews()
                )
              }
            />
          </div>
          <CredibilityCard profile={profile} />
        </div>
      )}

      {/* Separadores */}
      <div className="flex gap-1 border-b">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative px-4 pt-1 pb-3 text-sm ${tab === t.id ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {t.label}
            {t.count !== undefined && (
              <span className="ml-1.5 font-mono text-xs text-muted-foreground">{t.count}</span>
            )}
            {tab === t.id && (
              <motion.span
                layoutId="profile-tab"
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-teal"
              />
            )}
          </button>
        ))}
      </div>

      {tab === "publications" &&
        (publications.length === 0 ? (
          <EmptyState title={m.profile_no_publications()} body="" />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {publications.map((item, i) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.45, ease: EASE }}
              >
                {item.kind === "mission" ? (
                  <Link
                    to="/missions"
                    className="block h-full rounded-xl border bg-card p-5 transition-colors hover:border-teal"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-teal-ink">
                      {m.mission_label()}
                    </p>
                    <p className="mt-2 font-heading font-bold">{item.title}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{item.region}</p>
                  </Link>
                ) : (
                  <Link
                    to="/d/$slug"
                    params={{ slug: item.slug }}
                    className="block h-full rounded-xl border bg-card p-5 transition-colors hover:border-teal"
                  >
                    <p className="text-xs text-muted-foreground">
                      {categoryLabel(item.category)} · {item.region}
                    </p>
                    <p className="mt-2 font-heading leading-snug font-bold">{item.title}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.teaser}</p>
                  </Link>
                )}
              </motion.li>
            ))}
          </ul>
        ))}

      {tab === "reviews" && (
        <section className="rounded-2xl border bg-card p-5 sm:p-6">
          <RatingSummary profile={profile} />
          <ul className="mt-8 flex flex-col divide-y">
            {profile.reviews.map((review) => (
              <li key={review.id} className="py-5 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{review.author}</p>
                  <span className="text-xs text-muted-foreground">{formatDate(review.at)}</span>
                </div>
                <Stars value={review.rating} size="size-3.5" />
                <p className="mt-2 text-sm leading-relaxed">{review.text}</p>
                {review.about && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {m.review_about({ title: review.about })}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">{m.reviews_policy()}</p>
        </section>
      )}

      {tab === "about" && (
        <div className="grid gap-4 md:grid-cols-2">
          {profile.skills.length > 0 && (
            <section className="rounded-2xl border bg-card p-5">
              <h2 className="font-heading text-sm font-bold">{m.identity_skills()}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {profile.skills.map((s) => (
                  <li key={s} className="rounded-full border px-3 py-1 text-sm">
                    {s}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="flex items-center gap-1.5 font-heading text-sm font-bold">
              <Languages className="size-4" /> {m.profile_languages()}
            </h2>
            <p className="mt-3 text-sm">{profile.languages.join(" · ")}</p>
          </section>
          {groups.length > 0 && (
            <section className="rounded-2xl border bg-card p-5 md:col-span-2">
              <h2 className="font-heading text-sm font-bold">{m.profile_groups()}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {groups.map((g) => (
                  <li key={g.slug}>
                    <Link
                      to="/g/$slug"
                      params={{ slug: g.slug }}
                      className="flex items-center gap-3 rounded-xl border p-3 hover:border-teal"
                    >
                      <span className="flex size-10 items-center justify-center rounded-lg bg-ink font-heading font-bold text-teal">
                        {initials(g.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{g.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {m.group_members_count({ count: String(g.members.length) })}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
