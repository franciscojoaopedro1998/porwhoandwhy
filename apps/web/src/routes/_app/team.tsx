import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, CheckCircle2, Mail, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { motion } from "motion/react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { InviteLinkPanel } from "#/components/account/InviteLinkPanel";
import { initials } from "#/components/app/AppShell";
import { EmptyState, PageHeader, Panel } from "#/components/app/primitives";
import { isEmail } from "#/components/auth/fields";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { Progress } from "#/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { Textarea } from "#/components/ui/textarea";
import {
  acceptInvite,
  inviteMembers,
  removeMember,
  type TeamRole,
  updateMemberRole,
  useOrganization,
} from "#/features/organization";
import { formatDate } from "#/lib/format";
import { teamRoleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/team")({ component: Team });

const ROLES: TeamRole[] = ["admin", "researcher", "reviewer", "finance"];
const ROLE_DESC: Record<TeamRole, () => string> = {
  admin: m.team_role_admin_d,
  researcher: m.team_role_researcher_d,
  reviewer: m.team_role_reviewer_d,
  finance: m.team_role_finance_d,
};

function Team() {
  const id = useId();
  const org = useOrganization();
  const [emails, setEmails] = useState("");
  const [role, setRole] = useState<TeamRole>("researcher");

  if (!org) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader kicker={m.nav_team()} title={m.team_title()} />
        <EmptyState
          title={m.team_not_org_title()}
          body={m.team_not_org_body()}
          action={
            <Button asChild className="rounded-full">
              <Link to="/signup" search={{ type: "organization" }}>
                <Building2 /> {m.team_create_org()}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const used = org.team.length;
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={org.name}
        title={m.team_title()}
        description={m.team_subtitle()}
        actions={
          <div className="w-48 rounded-xl border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">
              {m.team_seats({ used: String(used), total: String(org.seats) })}
            </p>
            <Progress value={(used / org.seats) * 100} className="mt-2 h-1.5" />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={m.team_invite_title()}>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const list = emails.split(/[\s,;]+/).filter((x) => isEmail(x));
              if (!list.length) return toast.error(m.team_invite_none());
              inviteMembers(list, role);
              setEmails("");
              toast.success(m.team_invited_toast({ count: String(list.length) }));
            }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${id}-emails`}>{m.team_invite_emails()}</Label>
              <Textarea
                id={`${id}-emails`}
                rows={3}
                value={emails}
                onChange={(e) => setEmails(e.target.value)}
                placeholder={m.team_invite_emails_ph()}
              />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col gap-2">
                <Label htmlFor={`${id}-role`}>{m.team_invite_role()}</Label>
                <Select value={role} onValueChange={(v) => setRole(v as TeamRole)}>
                  <SelectTrigger id={`${id}-role`} className="h-10 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {teamRoleLabel(r)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="h-10 rounded-full">
                <Mail /> {m.team_invite_send()}
              </Button>
            </div>
          </form>
        </Panel>

        <Panel title={m.team_link_title()}>
          <p className="-mt-2 mb-4 text-sm text-muted-foreground">{m.team_link_hint()}</p>
          <InviteLinkPanel
            target={{ kind: "organization", name: org.name }}
            roles={ROLES.filter((r) => r !== "admin").map((r) => ({
              value: r,
              label: teamRoleLabel(r),
            }))}
          />
        </Panel>
      </div>

      <Panel title={m.team_members_title()}>
        <ul className="flex flex-col divide-y">
          {org.team.map((member, i) => (
            <motion.li
              key={member.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar className="size-10">
                  <AvatarFallback className="bg-muted text-xs font-semibold">
                    {initials(member.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{member.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {member.email}
                    {member.ref && <span className="ml-2 font-mono">{member.ref}</span>}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                  member.status === "active"
                    ? "bg-teal/12 text-teal-ink"
                    : "bg-amber-500/12 text-amber-700 dark:text-amber-400"
                }`}
              >
                {member.status === "active" ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  <Mail className="size-3.5" />
                )}
                {member.status === "active"
                  ? m.team_status_active()
                  : `${m.team_status_invited()} · ${formatDate(member.invitedAt)}`}
              </span>
              <Select
                value={member.role}
                disabled={member.role === "admin" && i === 0}
                onValueChange={(v) => updateMemberRole(member.id, v as TeamRole)}
              >
                <SelectTrigger className="h-9 w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {teamRoleLabel(r)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {i > 0 && (
                <div className="flex gap-1">
                  {member.status === "invited" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-full text-xs"
                      onClick={() => acceptInvite(member.id)}
                    >
                      <UserPlus className="size-3.5" /> {m.team_simulate_accept()}
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 rounded-full"
                    aria-label={m.team_remove()}
                    onClick={() => {
                      removeMember(member.id);
                      toast(m.team_removed_toast());
                    }}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              )}
            </motion.li>
          ))}
        </ul>
      </Panel>

      <Panel title={m.team_roles_title()}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ROLES.map((r) => (
            <li key={r} className="flex gap-3 rounded-xl border p-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal-ink" />
              <div>
                <p className="font-medium">{teamRoleLabel(r)}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{ROLE_DESC[r]()}</p>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
