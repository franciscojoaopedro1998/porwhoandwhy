import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "#/lib/seo";

/** robots.txt: indexa a área pública; mantém fora o painel, contas e pesquisas internas. */
export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () => {
        const privatePaths = [
          "/dashboard",
          "/discoveries",
          "/missions",
          "/assistant",
          "/identity",
          "/groups",
          "/team",
          "/settings",
          "/login",
          "/signup",
          "/recover",
          "/welcome",
          "/join/",
          "/search",
        ];
        const lines = [
          "User-agent: *",
          "Allow: /",
          ...privatePaths.flatMap((p) => [`Disallow: ${p}`, `Disallow: /en${p}`]),
          "",
          `Sitemap: ${SITE_URL}/sitemap.xml`,
        ];
        return new Response(`${lines.join("\n")}\n`, {
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});
