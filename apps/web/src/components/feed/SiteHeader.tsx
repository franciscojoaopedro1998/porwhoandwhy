import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { IdCard, LayoutDashboard, LogOut, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { initials } from "#/components/app/AppShell";
import { Logo } from "#/components/app/primitives";
import { ThemeToggle } from "#/components/app/ThemeToggle";
import LocaleSwitcher from "#/components/LocaleSwitcher";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { signOut, useSession } from "#/features/session";
import { m } from "#/paraglide/messages";

/** Cabeçalho do feed público: pesquisa sempre à mão; entrar/criar conta ou o menu do membro. */
export function SiteHeader() {
  const session = useSession();
  const navigate = useNavigate();
  const location = useRouterState({ select: (s) => s.location });
  const currentQ = (location.search as { q?: string }).q ?? "";
  const [q, setQ] = useState(currentQ);
  useEffect(() => setQ(currentQ), [currentQ]);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="shrink-0">
          <Logo className="text-[15px]" />
        </Link>

        <form
          className="relative mx-auto hidden w-full max-w-md md:block"
          onSubmit={(event) => {
            event.preventDefault();
            void navigate({ to: "/search", search: { q: q.trim() || undefined } });
          }}
        >
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={m.search_placeholder()}
            aria-label={m.search_placeholder()}
            className="h-10 w-full rounded-full border bg-muted/60 pr-4 pl-10 text-sm outline-none transition-colors focus:border-teal focus:bg-background"
          />
        </form>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <div className="hidden lg:block">
            <LocaleSwitcher />
          </div>
          <ThemeToggle />
          {session ? (
            <>
              <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex">
                <Link to="/discoveries/new">
                  <Plus /> {m.nav_new_discovery()}
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Avatar className="size-9">
                    <AvatarFallback className="bg-ink text-xs font-semibold text-ink-foreground">
                      {initials(session.user.name)}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <p className="truncate">{session.user.name}</p>
                    <p className="truncate text-xs font-normal text-muted-foreground">
                      {session.user.email}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard">
                      <LayoutDashboard /> {m.nav_dashboard()}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/identity">
                      <IdCard /> {m.nav_identity()}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      signOut();
                      toast(m.logout_toast());
                      void navigate({ to: "/" });
                    }}
                  >
                    <LogOut /> {m.nav_logout()}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="rounded-full">
                <Link to="/login" search={{ redirect: location.href }}>
                  {m.nav_login()}
                </Link>
              </Button>
              <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex">
                <Link to="/signup" search={{ redirect: location.href }}>
                  {m.nav_signup()}
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
