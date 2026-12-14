import { CATEGORY_SLUGS, provinceSlug } from "@pww/shared";
import { createFileRoute } from "@tanstack/react-router";
import { indexableCombos } from "#/features/explore";
import { feedItems } from "#/features/feed-data";
import { seedGroups } from "#/features/groups";
import { isOrganization, profiles } from "#/features/profiles";
import { SITE_URL } from "#/lib/seo";

/**
 * sitemap.xml gerado dos dados: páginas estáticas, publicações, perfis, grupos e páginas programáticas
 * (só as que têm conteúdo). Cada URL declara a alternativa pt/en (hreflang) — o Google usa isto para
 * mostrar a língua certa.
 */
const entry = (path: string, lastmod?: string, priority = 0.6) => {
  const pt = `${SITE_URL}${path}`;
  const en = `${SITE_URL}/en${path === "/" ? "" : path}`;
  return `  <url>
    <loc>${pt}</loc>${lastmod ? `\n    <lastmod>${lastmod.slice(0, 10)}</lastmod>` : ""}
    <priority>${priority.toFixed(1)}</priority>
    <xhtml:link rel="alternate" hreflang="pt-AO" href="${pt}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${pt}"/>
  </url>`;
};

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const { categories, provinces, pairs } = indexableCombos();
        const urls = [
          entry("/", undefined, 1),
          entry("/explore", undefined, 0.9),
          entry("/terms", "2026-12-11", 0.2),
          entry("/privacy", "2026-12-11", 0.2),
          ...feedItems
            .filter((i) => i.kind !== "mission")
            .map((i) => entry(`/d/${i.slug}`, i.createdAt, 0.8)),
          ...profiles
            .filter((p) => !isOrganization(p))
            .map((p) => entry(`/u/${p.slug}`, undefined, 0.5)),
          ...seedGroups.map((g) => entry(`/g/${g.slug}`, undefined, 0.5)),
          ...categories.map((c) => entry(`/explore/${CATEGORY_SLUGS[c]}`, undefined, 0.7)),
          ...provinces.map((p) => entry(`/regions/${provinceSlug(p)}`, undefined, 0.7)),
          ...pairs.map(([c, p]) =>
            entry(`/explore/${CATEGORY_SLUGS[c]}/${provinceSlug(p)}`, undefined, 0.6),
          ),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
