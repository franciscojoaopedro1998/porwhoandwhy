import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "#/components/app/AppShell";
import { readSession } from "#/features/session";

// Painel do membro (sidebar, topbar, barra inferior no telemóvel). Requer sessão.
export const Route = createFileRoute("/_app")({
  // Navegação no browser: sem sessão → login (com regresso à página pedida).
  // No primeiro carregamento (SSR) a guarda corre no AppShell, porque a sessão de demo vive no browser.
  beforeLoad: ({ location }) => {
    if (typeof window !== "undefined" && !readSession()) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
  },
  component: AppShell,
});
