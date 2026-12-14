import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { BrandLoader, ErrorView, NotFound } from "./components/app/States";
import { getContext } from "./integrations/tanstack-query/root-provider";
import { deLocalizeUrl, localizeUrl } from "./paraglide/runtime";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const context = getContext();

  const router = createTanStackRouter({
    routeTree,
    context,
    // i18n: as rotas são definidas sem locale; /en/... é reescrito à entrada e à saída.
    // https://tanstack.com/router/latest/docs/guide/internationalization-i18n
    rewrite: {
      input: ({ url }) => deLocalizeUrl(url),
      output: ({ url }) => localizeUrl(url),
    },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    // Estados globais: carregamento (centrado), erro e página não encontrada.
    defaultPendingComponent: () => <BrandLoader fullscreen />,
    defaultPendingMs: 300,
    defaultPendingMinMs: 400,
    defaultErrorComponent: ErrorView,
    defaultNotFoundComponent: NotFound,
  });

  setupRouterSsrQueryIntegration({ router, queryClient: context.queryClient });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
