import { ANGOLA_PROVINCES, CATEGORY_SLUGS, DISCOVERY_CATEGORIES, provinceSlug } from "@pww/shared";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BadgeCheck, Compass, MapPin, Search, Users } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { initials } from "#/components/app/AppShell";
import { EmptyState } from "#/components/app/primitives";
import { AuthorAvatar } from "#/components/feed/FeedPost";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { matchesQuery, normalize } from "#/features/feed";
import { feedItems } from "#/features/feed-data";
import { allGroups } from "#/features/groups";
import { isOrganization, profiles } from "#/features/profiles";
import { categoryLabel, roleLabel } from "#/lib/labels";
import { seo } from "#/lib/seo";
import { m } from "#/paraglide/messages";

type Scope = "all" | "publications" | "people" | "groups" | "organizations";
const SCOPES: Scope[] = ["all", "publications", "people", "groups", "organizations"];

export const Route = createFileRoute("/_site/search")({
  validateSearch: (search: Record<string, unknown>): { q?: string; scope?: Scope } => ({
    q: typeof search.q === "string" && search.q.trim() ? search.q : undefined,
    scope: SCOPES.includes(search.scope as Scope) ? (search.scope as Scope) : undefined,
  }),
  // Páginas de resultados de pesquisa não se indexam (conteúdo duplicado/infinito); seguem os links.
  head: () =>
    seo({
      title: m.search_title(),
      description: m.search_subtitle(),
      path: "/search",
      noindex: true,
    }),
  component: SearchPage,
});

const EASE = [0.22, 1, 0.36, 1] as const;
const SCOPE_LABEL: Record<Scope, () => string> = {
  all: m.search_scope_all,
  publications: m.search_scope_publications,
  people: m.search_scope_people,
  groups: m.search_scope_groups,
  organizations: m.search_scope_organizations,
};
const POPULAR = ["café Huambo", "pescas Benguela", "turismo", "preços cimento", "energia solar"];

function SearchPage() {
  const { q = "", scope = "all" } = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  const [value, setValue] = useState(q);
  useEffect(() => setValue(q), [q]);

  const words = normalize(q);
  const has = (text: string) => normalize(text).includes(words);
  const publications = q
    ? feedItems.filter((i) => matchesQuery(i, q) || has(categoryLabel(i.category)))
    : [];
  const people = q
    ? profiles.filter(
        (p) =>
          !isOrganization(p) &&
          (has(p.name) || has(p.province) || has(p.bio) || p.skills.some(has)),
      )
    : [];
  const organizations = q
    ? profiles.filter((p) => isOrganization(p) && (has(p.name) || has(p.bio)))
    : [];
  const groups = q
    ? allGroups().filter((g) => has(g.name) || has(g.description) || has(g.region))
    : [];
  // Atalhos para as páginas de categoria/região (ligação interna + SEO)
  const categoryHits = q ? DISCOVERY_CATEGORIES.filter((c) => has(categoryLabel(c))) : [];
  const provinceHits = q
    ? ANGOLA_PROVINCES.filter((p) =>
        words.split(/\s+/).some((w) => w.length > 2 && normalize(p).includes(w)),
      )
    : [];
  const total = publications.length + people.length + organizations.length + groups.length;
  const show = (s: Scope) => scope === "all" || scope === s;

  const setScope = (s: Scope) =>
    void navigate({ search: (prev) => ({ ...prev, scope: s === "all" ? undefined : s }) });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void navigate({ search: { q: value.trim() || undefined, scope } });
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={m.search_placeholder()}
          aria-label={m.search_placeholder()}
          className="h-14 w-full rounded-full border bg-card pr-5 pl-14 text-lg outline-none transition-colors focus:border-teal"
        />
      </form>

      {!q ? (
        <div className="flex flex-col items-center py-10 text-center">
          <span className="font-heading text-6xl font-extrabold text-teal">?</span>
          <h1 className="mt-4 text-2xl font-bold">{m.search_title()}</h1>
          <p className="mt-2 max-w-md text-muted-foreground">{m.search_subtitle()}</p>
          <p className="mt-8 text-xs font-medium text-muted-foreground">{m.search_popular()}</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {POPULAR.map((term) => (
              <li key={term}>
                <Link
                  to="/search"
                  search={{ q: term }}
                  className="inline-block rounded-full border bg-card px-4 py-2 text-sm hover:border-teal"
                >
                  {term}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            to="/explore"
            className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
          >
            <Compass className="size-4" /> {m.explore_all()}
          </Link>
        </div>
      ) : (
        <>
          <div className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
            {SCOPES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm ${scope === s ? "font-medium text-background" : "text-muted-foreground hover:text-foreground"}`}
              >
                {scope === s && (
                  <motion.span
                    layoutId="search-scope"
                    className="absolute inset-0 rounded-full bg-foreground"
                  />
                )}
                <span className="relative">{SCOPE_LABEL[s]()}</span>
              </button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            {m.search_results({ count: String(total), q })}
          </p>

          {(categoryHits.length > 0 || provinceHits.length > 0) && (
            <div className="flex flex-wrap gap-2">
              {categoryHits.map((c) => (
                <Link
                  key={c}
                  to="/explore/$category"
                  params={{ category: CATEGORY_SLUGS[c] }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-teal/12 px-3 py-1.5 text-sm text-teal-ink"
                >
                  <Compass className="size-3.5" /> {categoryLabel(c)}
                </Link>
              ))}
              {provinceHits.map((p) => (
                <Link
                  key={p}
                  to="/regions/$region"
                  params={{ region: provinceSlug(p) }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm"
                >
                  <MapPin className="size-3.5" /> {p}
                </Link>
              ))}
            </div>
          )}

          {total === 0 && <EmptyState title={m.discover_empty_title()} body={m.feed_empty()} />}

          {show("publications") && publications.length > 0 && (
            <section>
              <h2 className="mb-3 font-heading text-sm font-bold">
                {m.search_scope_publications()}
              </h2>
              <ul className="flex flex-col gap-2">
                {publications.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03, ease: EASE }}
                  >
                    <Link
                      to={item.kind === "mission" ? "/missions" : "/d/$slug"}
                      params={item.kind === "mission" ? undefined : { slug: item.slug }}
                      className="flex gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-teal"
                    >
                      <AuthorAvatar author={item.author} />
                      <span className="min-w-0">
                        <span className="block text-xs text-muted-foreground">
                          {categoryLabel(item.category)} · {item.region}
                        </span>
                        <span className="mt-0.5 block font-medium">{item.title}</span>
                        <span className="mt-1 line-clamp-1 block text-sm text-muted-foreground">
                          {item.teaser}
                        </span>
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </section>
          )}

          {show("people") && people.length > 0 && (
            <section>
              <h2 className="mb-3 font-heading text-sm font-bold">{m.search_scope_people()}</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {people.map((p) => (
                  <li key={p.slug}>
                    <Link
                      to="/u/$slug"
                      params={{ slug: p.slug }}
                      className="flex items-center gap-3 rounded-xl border bg-card p-3 hover:border-teal"
                    >
                      <Avatar className="size-10">
                        <AvatarFallback className="bg-muted text-xs font-semibold">
                          {initials(p.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1 truncate text-sm font-medium">
                          {p.name} {p.verified && <BadgeCheck className="size-3.5 text-teal-ink" />}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {roleLabel(p.role)} · {p.province}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {show("groups") && groups.length > 0 && (
            <section>
              <h2 className="mb-3 font-heading text-sm font-bold">{m.search_scope_groups()}</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {groups.map((g) => (
                  <li key={g.slug}>
                    <Link
                      to="/g/$slug"
                      params={{ slug: g.slug }}
                      className="flex items-center gap-3 rounded-xl border bg-card p-3 hover:border-teal"
                    >
                      <span className="flex size-10 items-center justify-center rounded-lg bg-ink font-heading text-sm font-bold text-teal">
                        {initials(g.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{g.name}</span>
                        <span className="text-xs text-muted-foreground">
                          <Users className="mr-1 inline size-3" />
                          {m.group_members_count({ count: String(g.members.length) })}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {show("organizations") && organizations.length > 0 && (
            <section>
              <h2 className="mb-3 font-heading text-sm font-bold">
                {m.search_scope_organizations()}
              </h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {organizations.map((p) => (
                  <li key={p.slug}>
                    <Link
                      to="/u/$slug"
                      params={{ slug: p.slug }}
                      className="flex items-center gap-3 rounded-xl border bg-card p-3 hover:border-teal"
                    >
                      <Avatar className="size-10 rounded-lg">
                        <AvatarFallback className="rounded-lg bg-ink text-xs font-semibold text-ink-foreground">
                          {initials(p.name.replace(/\(.*\)/, ""))}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate text-sm font-medium">{p.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
