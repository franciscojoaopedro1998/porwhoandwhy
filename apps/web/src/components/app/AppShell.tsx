import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  Compass,
  FileStack,
  IdCard,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { type ComponentType, useEffect } from "react";
import { toast } from "sonner";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "#/components/ui/tooltip";
import { DEMO_MODE } from "#/features/api";
import { useMe } from "#/features/queries";
import { readSession, signOut, useSession } from "#/features/session";
import { roleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";
import { NotificationMenu } from "./NotificationMenu";
import { Logo } from "./primitives";
import { ThemeToggle } from "./ThemeToggle";

const LANDING_URL = import.meta.env.VITE_LANDING_URL ?? "http://localhost:5174";
const EASE = [0.22, 1, 0.36, 1] as const;

type NavItem = {
  to:
    | "/dashboard"
    | "/"
    | "/missions"
    | "/discoveries"
    | "/groups"
    | "/purchases"
    | "/saved"
    | "/team"
    | "/assistant"
    | "/identity"
    | "/settings";
  label: () => string;
  icon: ComponentType<{ className?: string }>;
};

const NAV: NavItem[] = [
  { to: "/dashboard", label: m.nav_overview, icon: LayoutDashboard },
  { to: "/", label: m.nav_feed, icon: Compass },
  { to: "/missions", label: m.nav_missions, icon: Target },
  { to: "/discoveries", label: m.nav_my_discoveries, icon: FileStack },
  { to: "/groups", label: m.nav_groups, icon: Users },
  { to: "/saved", label: m.nav_saved, icon: Bookmark },
  { to: "/purchases", label: m.nav_purchases, icon: ShoppingBag },
  { to: "/team", label: m.nav_team, icon: Building2 },
  { to: "/assistant", label: m.nav_assistant, icon: Sparkles },
  { to: "/identity", label: m.nav_identity, icon: IdCard },
  { to: "/settings", label: m.nav_settings, icon: Settings },
];

/** Contexto do cabeçalho: a rota actual traduzida (as sub-rotas herdam a secção). */
const SECTION_LABELS: { path: string; label: () => string; exact?: boolean }[] = [
  { path: "/discoveries/new", label: m.nav_new_discovery },
  { path: "/discoveries", label: m.nav_my_discoveries },
  { path: "/dashboard", label: m.nav_overview },
  { path: "/missions", label: m.nav_missions },
  { path: "/groups", label: m.nav_groups },
  { path: "/saved", label: m.nav_saved },
  { path: "/purchases", label: m.nav_purchases },
  { path: "/team", label: m.nav_team },
  { path: "/assistant", label: m.nav_assistant },
  { path: "/identity", label: m.nav_identity },
  { path: "/settings", label: m.nav_settings },
  { path: "/", label: m.nav_feed, exact: true },
];

function sectionLabel(pathname: string) {
  const match = SECTION_LABELS.find(({ path, exact }) =>
    exact ? pathname === path : pathname === path || pathname.startsWith(`${path}/`),
  );
  return (match?.label ?? m.nav_overview)();
}

export const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function Sidebar() {
  const { data: me } = useMe();
  const navigate = useNavigate();
  const session = useSession();
  return (
    <aside className="sticky top-0 hidden h-screen flex-col border-r bg-sidebar px-4 py-5 lg:flex">
      <Link to="/" className="px-2">
        <Logo className="text-[15px]" />
        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
          {m.brand_category()}
        </p>
      </Link>

      <Button asChild className="mt-7 min-h-11 justify-start rounded-full px-5">
        <Link to="/discoveries/new">
          <Plus /> {m.nav_new_discovery()}
        </Link>
      </Button>

      <p className="mt-8 px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {m.nav_workspace()}
      </p>
      <nav className="mt-2 flex flex-col gap-0.5">
        {NAV.filter((item) => item.to !== "/team" || session?.accountType === "organization").map(
          ({ to, label, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/" }} className="relative">
              {({ isActive }) => (
                <span
                  className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-lg bg-sidebar-accent shadow-[0_1px_2px_rgba(16,16,16,0.06)]"
                      transition={{ duration: 0.35, ease: EASE }}
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="nav-dot"
                      className="absolute top-1/2 -left-4 h-5 w-[3px] -translate-y-1/2 rounded-r bg-teal"
                      transition={{ duration: 0.35, ease: EASE }}
                    />
                  )}
                  <Icon className="relative size-[18px]" />
                  <span className="relative">{label()}</span>
                </span>
              )}
            </Link>
          ),
        )}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        {DEMO_MODE && (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="mx-1 inline-flex w-fit cursor-help items-center gap-2 rounded-full border border-dashed px-3 py-1 text-[11px] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-amber-500" /> {m.demo_mode()}
              </p>
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-56">
              {m.demo_mode_hint()}
            </TooltipContent>
          </Tooltip>
        )}
        <a
          href={LANDING_URL}
          className="mx-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          {m.nav_back_to_site()} <ArrowUpRight className="size-3" />
        </a>
        {me && (
          <div className="flex items-center gap-1 rounded-xl border bg-background p-2 pl-3">
            <Link to="/identity" className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar className="size-9">
                <AvatarFallback className="bg-ink text-xs font-semibold text-ink-foreground">
                  {initials(me.fullName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{me.fullName}</p>
                <p className="font-mono text-[10px] text-muted-foreground">
                  {me.ref} · {roleLabel(me.role)}
                </p>
              </div>
            </Link>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 rounded-full"
                  aria-label={m.nav_logout()}
                  onClick={() => {
                    signOut();
                    toast(m.logout_toast());
                    void navigate({ to: "/" });
                  }}
                >
                  <LogOut className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{m.nav_logout()}</TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>
    </aside>
  );
}

function Topbar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: me } = useMe();
  const session = useSession();
  const navigate = useNavigate();
  const name = me?.fullName ?? session?.user.name ?? "";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur-md sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Link to="/" className="shrink-0 lg:hidden">
          <Logo className="text-sm" />
        </Link>
        <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal opacity-40" />
            <span className="relative inline-flex size-2 rounded-full bg-teal" />
          </span>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {m.nav_member_area()}
          </p>
          <span aria-hidden="true" className="text-border">
            /
          </span>
          <p className="truncate text-sm font-medium">{sectionLabel(pathname)}</p>
        </div>
      </div>
      <div className="flex items-center gap-0.5 sm:gap-1">
        <div className="hidden sm:block">
          <LocaleSwitcher />
        </div>
        <ThemeToggle />
        <NotificationMenu />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={m.nav_profile()}
              className="ml-0.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Avatar className="size-8 sm:size-9">
                <AvatarFallback className="bg-ink text-[11px] font-semibold text-ink-foreground">
                  {name ? initials(name) : "?"}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel>
              <p className="truncate">{name || m.nav_member_area()}</p>
              <p className="truncate font-mono text-[10px] font-normal text-muted-foreground">
                {me ? `${me.ref} · ${roleLabel(me.role)}` : session?.user.email}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/dashboard">
                <LayoutDashboard /> {m.nav_overview()}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/identity">
                <IdCard /> {m.nav_identity()}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings /> {m.nav_settings()}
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
      </div>
    </header>
  );
}

/** Barra inferior no telemóvel: Feed · Painel · Registar (destaque) · Missões · Perfil. */
export function MobileTabBar() {
  const items = [
    { to: "/" as const, label: m.nav_feed(), icon: Compass },
    { to: "/dashboard" as const, label: m.nav_dashboard(), icon: LayoutDashboard },
    { to: "/discoveries/new" as const, label: m.nav_submit(), icon: Plus, primary: true },
    { to: "/missions" as const, label: m.nav_missions(), icon: Target },
    { to: "/identity" as const, label: m.nav_profile(), icon: IdCard },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {items.map(({ to, label, icon: Icon, primary }) => (
          <li key={to} className="flex items-center justify-center">
            <Link
              to={to}
              activeOptions={{ exact: true }}
              className="flex flex-col items-center gap-1 text-[10px] text-muted-foreground data-[status=active]:text-foreground"
            >
              {primary ? (
                <span className="-mt-7 flex size-14 items-center justify-center rounded-full bg-teal text-obsidian shadow-[0_10px_24px_-8px_rgba(0,199,183,0.7)]">
                  <Icon className="size-6" />
                </span>
              ) : (
                <Icon className="size-5" />
              )}
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const href = useRouterState({ select: (s) => s.location.href });
  const navigate = useNavigate();
  // Guarda no browser (a sessão de demonstração vive no localStorage; o SSR não a conhece).
  // Lê o armazenamento directamente: na hidratação o hook ainda devolve o valor do servidor (null).
  useEffect(() => {
    if (!readSession()) void navigate({ to: "/login", search: { redirect: href }, replace: true });
  }, [navigate, href]);
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[264px_1fr]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {m.skip_to_content()}
      </a>
      <Sidebar />
      <div className="min-w-0">
        <Topbar />
        <main id="main" className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-8 lg:pb-16">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
