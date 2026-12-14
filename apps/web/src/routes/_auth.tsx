import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { Logo } from "#/components/app/primitives";
import { ThemeToggle } from "#/components/app/ThemeToggle";
import { AuthArt } from "#/components/auth/AuthArt";
import LocaleSwitcher from "#/components/LocaleSwitcher";
import { m } from "#/paraglide/messages";

// Layout das páginas de autenticação: marca à esquerda (desktop), formulário à direita.
export const Route = createFileRoute("/_auth")({ component: AuthLayout });

function AuthLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <AuthArt />
      <div className="flex min-h-screen flex-col px-5 py-5 sm:px-10">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> {m.back_to_feed()}
          </Link>
          <div className="flex items-center gap-1">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            <Logo className="text-lg lg:hidden" />
            <Outlet />
          </motion.div>
        </div>
        <p className="text-center text-[11px] text-muted-foreground">{m.auth_demo()}</p>
      </div>
    </div>
  );
}
