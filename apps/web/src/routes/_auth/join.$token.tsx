import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, CalendarClock, Link2Off, Users } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { inviteStatus, redeemInvite, useInviteLink } from "#/features/invites";
import { useSession } from "#/features/session";
import { formatDate } from "#/lib/format";
import { groupRoleLabel, teamRoleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

/** Página aberta por um link de convite (/join/<token>): mostra o convite e aceita-o. */
export const Route = createFileRoute("/_auth/join/$token")({ component: Join });

function Join() {
  const { token } = Route.useParams();
  const link = useInviteLink(token);
  const session = useSession();
  const navigate = useNavigate();
  const href = `/join/${token}`;

  if (!link || inviteStatus(link) !== "valid") {
    return (
      <div className="mt-8 flex flex-col items-start lg:mt-0">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted">
          <Link2Off className="size-6" />
        </span>
        <h1 className="mt-6 text-3xl font-bold">{m.join_invalid_title()}</h1>
        <p className="mt-2 text-muted-foreground">{m.join_invalid_body()}</p>
        <Button asChild variant="outline" className="mt-8 rounded-full">
          <Link to="/">{m.back_to_feed()}</Link>
        </Button>
      </div>
    );
  }

  const isOrg = link.target.kind === "organization";
  const role = isOrg
    ? teamRoleLabel(link.role)
    : groupRoleLabel(link.role as "lead" | "researcher" | "reviewer");

  return (
    <div className="mt-8 lg:mt-0">
      <motion.span
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="flex size-16 items-center justify-center rounded-2xl bg-ink text-teal"
      >
        {isOrg ? <Building2 className="size-7" /> : <Users className="size-7" />}
      </motion.span>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
        {m.join_title()}
      </p>
      <h1 className="mt-2 text-3xl leading-tight font-bold">
        {isOrg
          ? m.join_invited_org({ name: link.target.name })
          : m.join_invited_group({ name: link.target.name })}
      </h1>
      <ul className="mt-5 flex flex-col gap-2 text-sm text-muted-foreground">
        <li>{m.join_role({ role })}</li>
        <li className="inline-flex items-center gap-1.5">
          <CalendarClock className="size-4" />{" "}
          {m.join_expires({ date: formatDate(link.expiresAt) })}
        </li>
      </ul>
      <div className="mt-8 flex flex-col gap-2">
        {session ? (
          <Button
            className="h-12 rounded-full text-base"
            onClick={() => {
              redeemInvite(token);
              toast.success(m.join_accepted_toast({ name: link.target.name }));
              if (link.target.kind === "group" && link.target.slug)
                void navigate({ to: "/g/$slug", params: { slug: link.target.slug } });
              else void navigate({ to: "/dashboard" });
            }}
          >
            {m.join_accept()}
          </Button>
        ) : (
          <>
            <Button asChild className="h-12 rounded-full text-base">
              <Link to="/signup" search={{ redirect: href }}>
                {m.nav_signup()}
              </Link>
            </Button>
            <Button asChild variant="ghost" className="rounded-full">
              <Link to="/login" search={{ redirect: href }}>
                {m.join_login_first()}
              </Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
