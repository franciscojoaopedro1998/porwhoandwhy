import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useId, useState } from "react";
import { CardActions } from "#/components/app/CardActions";
import { IdentityCard } from "#/components/app/IdentityCard";
import { PageHeader, Panel } from "#/components/app/primitives";
import { BrandLoader } from "#/components/app/States";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { Switch } from "#/components/ui/switch";
import { useProfileSettings } from "#/features/account";
import { useMe } from "#/features/queries";
import type { Credential } from "#/features/types";
import { formatDate } from "#/lib/format";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/identity")({ component: Identity });

const EASE = [0.22, 1, 0.36, 1] as const;

function CredentialItem({ credential, index }: { credential: Credential; index: number }) {
  const active = credential.status === "active";
  const label = {
    active: m.credential_active(),
    expired: m.credential_expired(),
    revoked: m.credential_revoked(),
  }[credential.status];
  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: EASE }}
      className={`rounded-xl border p-4 ${active ? "" : "opacity-60"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">{credential.mission}</p>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            active ? "bg-teal/15 text-teal-ink" : "bg-muted text-muted-foreground"
          }`}
        >
          {label}
        </span>
      </div>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">{m.credential_role()}</dt>
          <dd>{credential.role}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{m.credential_org()}</dt>
          <dd>{credential.organizer}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        {m.credential_valid({ date: formatDate(credential.validUntil) })}
      </p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {credential.permissions.map((p) => (
          <li key={p} className="rounded-md bg-muted px-2 py-1 text-xs">
            {p}
          </li>
        ))}
      </ul>
    </motion.li>
  );
}

function Identity() {
  const { data: me } = useMe();
  const { slug: profileSlug } = useProfileSettings();
  const id = useId();
  const [privacy, setPrivacy] = useState({ name: true, photo: false, credentials: true });

  if (!me) return <BrandLoader />;

  const toggles: { key: keyof typeof privacy; label: string }[] = [
    { key: "name", label: m.privacy_name() },
    { key: "photo", label: m.privacy_photo() },
    { key: "credentials", label: m.privacy_credentials() },
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.nav_identity()}
        title={m.identity_title()}
        description={m.identity_subtitle()}
        actions={
          <>
            <Button asChild className="rounded-full">
              <Link to="/u/$slug" params={{ slug: profileSlug }}>
                {m.settings_view_profile()}
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/verify/$ref" params={{ ref: me.ref }} target="_blank">
                {m.identity_open_public()} <ExternalLink />
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -3 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <IdentityCard member={me} />
          </motion.div>
          <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {m.card_scan()}
          </p>
          <CardActions member={me} profileSlug={profileSlug} />
          <p className="text-center text-xs text-muted-foreground">{m.card_share_hint()}</p>
        </div>

        <div className="flex flex-col gap-6">
          <Panel title={m.identity_privacy()}>
            <p className="-mt-2 mb-4 text-sm text-muted-foreground">{m.identity_privacy_hint()}</p>
            <ul className="divide-y">
              {toggles.map(({ key, label }) => (
                <li key={key} className="flex items-center justify-between gap-4 py-3">
                  <Label htmlFor={`${id}-${key}`} className="font-normal">
                    {label}
                  </Label>
                  <Switch
                    id={`${id}-${key}`}
                    checked={privacy[key]}
                    onCheckedChange={(checked) =>
                      setPrivacy((prev) => ({ ...prev, [key]: checked }))
                    }
                  />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title={m.identity_skills()}>
            <ul className="flex flex-wrap gap-2">
              {me.skills.map((s) => (
                <li key={s} className="rounded-full border px-3 py-1 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <Panel title={m.identity_credentials()}>
        <p className="-mt-2 mb-5 flex items-start gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-ink" />{" "}
          {m.identity_credentials_hint()}
        </p>
        <ul className="grid gap-4 md:grid-cols-2">
          {me.credentials.map((c, i) => (
            <CredentialItem key={c.id} credential={c} index={i} />
          ))}
        </ul>
      </Panel>
    </div>
  );
}
