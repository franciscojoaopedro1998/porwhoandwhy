// ÚNICA configuração do Paraglide (plugin do Vite). Português de Angola é a base, sem prefixo;
// inglês em /en/... Para acrescentar francês: locale no project.inlang + messages/fr.json + padrão abaixo.
export const paraglideOptions = {
  project: "./project.inlang",
  outdir: "./src/paraglide",
  strategy: ["url", "cookie", "preferredLanguage", "baseLocale"] as (
    | "url"
    | "cookie"
    | "preferredLanguage"
    | "baseLocale"
  )[],
  cookieName: "PWW_LOCALE",
  emitTsDeclarations: true,
  urlPatterns: [
    {
      pattern: "/:path(.*)?",
      localized: [
        // O MAIS ESPECÍFICO PRIMEIRO: o padrão do pt (/:path) apanharia também /en/...
        ["en", "/en/:path(.*)?"],
        ["pt", "/:path(.*)?"],
      ] as [string, string][],
    },
  ],
};
