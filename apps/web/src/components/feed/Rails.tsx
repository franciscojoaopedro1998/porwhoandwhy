import { CATEGORY_SLUGS, type DiscoveryCategory } from "@pww/shared";
import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Bookmark,
  Compass,
  Eye,
  FileStack,
  IdCard,
  LayoutDashboard,
  Megaphone,
  Plus,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { initials } from "#/components/app/AppShell";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { useProfileSettings } from "#/features/account";
import { toggleFollowing, useFollowing } from "#/features/engagement";
import { authors, feedItems } from "#/features/feed-data";
import { profiles } from "#/features/profiles";
import { useSession } from "#/features/session";
import { hashtag, useCollections } from "#/features/social";
import { credibility } from "#/lib/credibility";
import { formatAOA, formatDate } from "#/lib/format";
import { categoryLabel, roleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";
import { AuthorAvatar, CredibilityAvatar } from "./shared";

const EASE = [0.22, 1, 0.36, 1] as const;

function RailCard({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border bg-card p-5 ${className}`}>
      {title && <h2 className="mb-4 font-heading text-sm font-bold">{title}</h2>}
      {children}
    </section>
  );
}

/** Coluna esquerda (estilo LinkedIn): cartão de perfil com capa e números, atalhos e categorias. */
export function LeftRail({ onCategory }: { onCategory: (c: DiscoveryCategory) => void }) {
  const session = useSession();
  const settings = useProfileSettings();
  const collections = useCollections();
  const saved = new Set(collections.flatMap((c) => c.itemIds)).size;
  const me = profiles.find((p) => p.slug === "nzinga-domingos");
  const score = me ? credibility(me).score : null;
  const categories = [...new Set(feedItems.map((i) => i.category))];
  const links = [
    { to: "/dashboard" as const, label: m.nav_dashboard(), icon: LayoutDashboard },
    { to: "/saved" as const, label: m.nav_saved(), icon: Bookmark },
    { to: "/groups" as const, label: m.nav_groups(), icon: Users },
    { to: "/missions" as const, label: m.nav_missions(), icon: Target },
    { to: "/discoveries" as const, label: m.nav_my_discoveries(), icon: FileStack },
    { to: "/identity" as const, label: m.nav_identity(), icon: IdCard },
  ];

  return (
    <div className="flex flex-col gap-4">
      {session ? (
        <section className="overflow-hidden rounded-2xl border bg-card">
          <div className="relative h-16 bg-ink">
            <svg
              aria-hidden="true"
              viewBox="0 0 260 64"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full opacity-40"
            >
              <path
                d="M0 50 L60 28 L110 44 L170 14 L260 30"
                fill="none"
                stroke="#00C7B7"
                strokeWidth="0.8"
              />
              <path
                d="M0 22 L80 40 L150 20 L210 46 L260 18"
                fill="none"
                stroke="white"
                strokeWidth="0.5"
              />
            </svg>
          </div>
          <div className="px-5 pb-5">
            <Link
              to="/u/$slug"
              params={{ slug: settings.slug }}
              className="-mt-8 block w-fit rounded-full border-4 border-card"
            >
              <Avatar className="size-16">
                <AvatarFallback className="bg-muted text-lg font-bold">
                  {initials(session.user.name)}
                </AvatarFallback>
              </Avatar>
            </Link>
            <Link
              to="/u/$slug"
              params={{ slug: settings.slug }}
              className="mt-2 block font-heading font-bold hover:underline"
            >
              {session.user.name}
            </Link>
            <p className="line-clamp-2 text-xs text-muted-foreground">{settings.bio}</p>
            <dl className="mt-4 flex flex-col gap-1.5 border-t pt-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{m.cred_title()}</dt>
                <dd className="font-semibold text-teal-ink">{score ?? "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="inline-flex items-center gap-1 text-muted-foreground">
                  <Eye className="size-3" /> {m.rail_profile_views()}
                </dt>
                <dd className="font-semibold">34</dd>
              </div>
              <div className="flex justify-between">
                <dt className="inline-flex items-center gap-1 text-muted-foreground">
                  <Bookmark className="size-3" /> {m.nav_saved()}
                </dt>
                <dd className="font-semibold">{saved}</dd>
              </div>
            </dl>
          </div>
          <nav className="flex flex-col border-t p-2">
            {links.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon className="size-4" /> {label}
              </Link>
            ))}
          </nav>
        </section>
      ) : (
        <section className="relative overflow-hidden rounded-2xl bg-ink p-5 text-ink-foreground">
          <span
            aria-hidden="true"
            className="absolute -top-6 -right-2 font-heading text-[7rem] leading-none font-extrabold text-teal/20"
          >
            ?
          </span>
          <h2 className="relative font-heading text-lg font-bold">{m.rail_welcome_title()}</h2>
          <p className="relative mt-2 text-sm text-white/65">{m.rail_welcome_body()}</p>
          <div className="relative mt-5 flex flex-col gap-2">
            <Button asChild className="rounded-full bg-teal text-obsidian hover:bg-teal/90">
              <Link to="/signup">{m.nav_signup()}</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full text-white hover:bg-white/10 hover:text-white"
            >
              <Link to="/login">{m.nav_login()}</Link>
            </Button>
          </div>
        </section>
      )}

      <RailCard title={m.rail_categories()}>
        <ul className="flex flex-col">
          {categories.map((c) => (
            <li key={c} className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onCategory(c)}
                className="flex-1 truncate rounded-lg px-2 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {hashtag(categoryLabel(c))}
              </button>
            </li>
          ))}
        </ul>
        <Link
          to="/explore"
          className="mt-2 inline-flex items-center gap-1.5 px-2 text-xs font-medium hover:underline"
        >
          <Compass className="size-3.5" /> {m.explore_all()}
        </Link>
      </RailCard>
    </div>
  );
}

/** Coluna direita: "Em alta" (estilo X), quem seguir, novidades da rede (estilo LinkedIn) e rodapé. */
export function RightRail({ onCategory }: { onCategory: (c: DiscoveryCategory) => void }) {
  const following = useFollowing();
  const requireAuth = useRequireAuth();

  // Tendências: categoria × província com mais publicações (crescimento ilustrativo em modo demonstração)
  const combos = new Map<string, { category: DiscoveryCategory; province: string; n: number }>();
  for (const item of feedItems) {
    const key = `${item.category}|${item.province ?? item.region}`;
    const prev = combos.get(key);
    combos.set(key, {
      category: item.category,
      province: item.province ?? item.region,
      n: (prev?.n ?? 0) + 1 + item.stats.interested / 100,
    });
  }
  const trends = [...combos.values()].sort((a, b) => b.n - a.n).slice(0, 5);
  const explorers = [authors.mateus, authors.rosa, authors.joel, authors.helena];
  const missions = feedItems.filter((i) => i.kind === "mission").slice(0, 2);
  const news = [
    { title: m.news_1_t(), meta: m.news_1_m() },
    { title: m.news_2_t(), meta: m.news_2_m() },
    { title: m.news_3_t(), meta: m.news_3_m() },
  ];

  return (
    <div className="flex flex-col gap-4">
      <RailCard title={m.rail_trending()}>
        <ol className="flex flex-col">
          {trends.map((t, i) => (
            <motion.li
              key={`${t.category}-${t.province}`}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, ease: EASE }}
            >
              <button
                type="button"
                onClick={() => onCategory(t.category)}
                className="-mx-2 block w-[calc(100%+1rem)] rounded-lg px-2 py-2 text-left hover:bg-muted"
              >
                <p className="text-[11px] text-muted-foreground">
                  {i + 1} · {m.trend_in({ region: t.province })}
                </p>
                <p className="text-sm font-semibold">{hashtag(categoryLabel(t.category))}</p>
                <p className="inline-flex items-center gap-1 text-[11px] text-teal-ink">
                  <TrendingUp className="size-3" />{" "}
                  {m.rail_posts({ count: String(Math.round(t.n)) })}
                </p>
              </button>
            </motion.li>
          ))}
        </ol>
        <Link
          to="/explore/$category"
          params={{ category: CATEGORY_SLUGS[trends[0]?.category ?? "suppliers_producers"] }}
          className="mt-1 inline-flex text-xs font-medium text-teal-ink hover:underline"
        >
          {m.trend_more()}
        </Link>
      </RailCard>

      <RailCard title={m.rail_explorers()}>
        <ul className="flex flex-col gap-3">
          {explorers.map((a) => {
            const isFollowing = following.includes(a.id);
            return (
              <li key={a.id} className="flex items-center gap-3">
                <Link
                  to="/u/$slug"
                  params={{ slug: a.slug }}
                  className="group flex min-w-0 flex-1 items-center gap-3"
                >
                  <CredibilityAvatar author={a} size={40} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 truncate text-sm font-medium group-hover:underline">
                      {a.name} <BadgeCheck className="size-3.5 shrink-0 text-teal-ink" />
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      {roleLabel(a.role)}
                    </span>
                  </span>
                </Link>
                <Button
                  size="sm"
                  variant={isFollowing ? "secondary" : "outline"}
                  className="h-8 shrink-0 rounded-full px-3 text-xs"
                  onClick={() => {
                    const run = () => {
                      toggleFollowing(a.id);
                      if (!isFollowing) toast.success(m.follow_toast({ name: a.name }));
                    };
                    if (requireAuth("follow", run)) run();
                  }}
                >
                  {isFollowing ? (
                    m.rail_following()
                  ) : (
                    <>
                      <Plus className="size-3" /> {m.rail_follow()}
                    </>
                  )}
                </Button>
              </li>
            );
          })}
        </ul>
      </RailCard>

      <RailCard title={m.news_title()}>
        <ul className="flex flex-col gap-3">
          {news.map((n) => (
            <li key={n.title} className="flex gap-2.5">
              <Megaphone className="mt-0.5 size-4 shrink-0 text-teal-ink" />
              <div>
                <p className="text-sm leading-snug font-medium">{n.title}</p>
                <p className="text-[11px] text-muted-foreground">{n.meta}</p>
              </div>
            </li>
          ))}
        </ul>
      </RailCard>

      <RailCard title={m.rail_missions()}>
        <ul className="flex flex-col gap-3">
          {missions.map((mission) => (
            <li key={mission.id}>
              <Link
                to="/missions"
                className="flex gap-3 rounded-xl border p-3 transition-colors hover:border-teal"
              >
                <AuthorAvatar author={mission.author} className="size-9" />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-medium">{mission.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {mission.region} · {mission.mission && formatAOA(mission.mission.budget)} ·{" "}
                    {mission.mission && formatDate(mission.mission.deadline)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </RailCard>

      <footer className="flex flex-wrap gap-x-3 gap-y-1 px-2 text-[11px] text-muted-foreground">
        <Link to="/explore" className="hover:underline">
          {m.explore_kicker()}
        </Link>
        <Link to="/terms" className="hover:underline">
          {m.terms_link()}
        </Link>
        <Link to="/privacy" className="hover:underline">
          {m.privacy_link()}
        </Link>
        <span>© 2026 POR WHO? &amp; WHY?</span>
      </footer>
    </div>
  );
}
