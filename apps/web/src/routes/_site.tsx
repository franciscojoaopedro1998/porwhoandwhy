import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { MobileTabBar } from "#/components/app/AppShell";
import { SiteHeader } from "#/components/feed/SiteHeader";
import { Button } from "#/components/ui/button";
import { useSession } from "#/features/session";
import { m } from "#/paraglide/messages";

// Área pública (feed e descobertas): visível sem conta, como numa rede social.
export const Route = createFileRoute("/_site")({ component: SiteLayout });

function GuestBar() {
  const href = useRouterState({ select: (s) => s.location.href });
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t bg-background/90 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
      <Button asChild variant="outline" className="h-11 flex-1 rounded-full">
        <Link to="/login" search={{ redirect: href }}>
          {m.nav_login()}
        </Link>
      </Button>
      <Button asChild className="h-11 flex-1 rounded-full">
        <Link to="/signup" search={{ redirect: href }}>
          {m.nav_signup()}
        </Link>
      </Button>
    </div>
  );
}

function SiteLayout() {
  const session = useSession();
  return (
    <div className="min-h-screen bg-muted/40 dark:bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {m.skip_to_content()}
      </a>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-7xl px-4 pt-6 pb-32 sm:px-6 lg:pb-12">
        <Outlet />
      </main>
      {session ? <MobileTabBar /> : <GuestBar />}
    </div>
  );
}
