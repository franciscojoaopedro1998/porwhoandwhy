import { Check, Copy, Link2, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import {
  createInviteLink,
  type InviteTarget,
  inviteStatus,
  inviteUrl,
  revokeInviteLink,
  useInviteLinks,
} from "#/features/invites";
import { formatDate } from "#/lib/format";
import { m } from "#/paraglide/messages";

/** Gerar, copiar e revogar links de convite (organização ou grupo). */
export function InviteLinkPanel({
  target,
  roles,
}: {
  target: InviteTarget;
  roles: { value: string; label: string }[];
}) {
  const links = useInviteLinks().filter(
    (l) => l.target.kind === target.kind && l.target.name === target.name,
  );
  const [role, setRole] = useState(roles[0]?.value ?? "");
  const [days, setDays] = useState("7");
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (token: string) => {
    try {
      await navigator.clipboard.writeText(inviteUrl(token));
      setCopied(token);
      toast.success(m.invite_link_copied());
      setTimeout(() => setCopied(null), 1600);
    } catch {
      toast(inviteUrl(token));
    }
  };
  const roleLabel = (value: string) => roles.find((r) => r.value === value)?.label ?? value;
  const statusLabel = {
    valid: m.invite_status_valid(),
    expired: m.invite_status_expired(),
    revoked: m.invite_status_revoked(),
    exhausted: m.invite_status_exhausted(),
  } as const;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="h-10 sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {roles.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="h-10 sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["1", "7", "30"].map((d) => (
              <SelectItem key={d} value={d}>
                {m.invite_valid_days({ days: d })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          className="h-10 rounded-full"
          onClick={() => {
            const link = createInviteLink(target, role, Number(days));
            void copy(link.token);
          }}
        >
          <Plus /> {m.invite_create_link()}
        </Button>
      </div>

      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {links.map((link) => {
            const status = inviteStatus(link);
            const active = status === "valid";
            return (
              <motion.li
                key={link.token}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center ${active ? "" : "opacity-60"}`}
              >
                <Link2 className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs">{inviteUrl(link.token)}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {roleLabel(link.role)} · {statusLabel[status]} ·{" "}
                    {m.invite_expires({ date: formatDate(link.expiresAt) })} ·{" "}
                    {m.invite_uses({ uses: String(link.uses), max: String(link.maxUses) })}
                  </p>
                </div>
                {active && (
                  <div className="flex shrink-0 gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => copy(link.token)}
                    >
                      {copied === link.token ? <Check /> : <Copy />} {m.invite_copy()}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-8 rounded-full"
                      aria-label={m.invite_revoke()}
                      onClick={() => {
                        revokeInviteLink(link.token);
                        toast(m.invite_revoked_toast());
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
