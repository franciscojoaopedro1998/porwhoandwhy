import { isSlug } from "@pww/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Download, ExternalLink, FileText, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { AccountPanel } from "#/components/account/AccountPanel";
import { InterestsPicker } from "#/components/account/InterestsPicker";
import { PageHeader, Panel } from "#/components/app/primitives";
import { LegalDialog } from "#/components/legal/Legal";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import {
  exportMyData,
  hasAcceptedCurrent,
  LEGAL_VERSIONS,
  type LegalDocument,
  saveInterests,
  saveProfileSettings,
  useConsents,
  useDeletionRequest,
  useInterestTopics,
  useProfileSettings,
} from "#/features/account";
import { formatDate, formatDateTime } from "#/lib/format";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/settings/")({ component: Settings });

function Settings() {
  const id = useId();
  const saved = useProfileSettings();
  const interests = useInterestTopics();
  const consents = useConsents();
  const deletion = useDeletionRequest();
  const [profile, setProfile] = useState(saved);
  const [topics, setTopics] = useState({
    categories: interests.categories,
    provinces: interests.provinces,
  });
  const [reading, setReading] = useState<LegalDocument | null>(null);
  const slugValid = isSlug(profile.slug) && profile.slug.length >= 3;

  const toggles: {
    key: "showFullName" | "showProvince" | "showEarnings";
    label: string;
    hint: string;
  }[] = [
    { key: "showFullName", label: m.settings_show_name(), hint: m.settings_show_name_hint() },
    {
      key: "showProvince",
      label: m.settings_show_province(),
      hint: m.settings_show_province_hint(),
    },
    {
      key: "showEarnings",
      label: m.settings_show_earnings(),
      hint: m.settings_show_earnings_hint(),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.nav_settings()}
        title={m.settings_title()}
        description={m.settings_subtitle()}
      />

      <AccountPanel />

      <Panel
        title={m.settings_public_profile()}
        action={
          <Link
            to="/u/$slug"
            params={{ slug: saved.slug }}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            {m.settings_view_profile()} <ExternalLink className="size-3.5" />
          </Link>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-slug`}>{m.settings_slug()}</Label>
            <div className="flex items-center overflow-hidden rounded-md border focus-within:border-teal">
              <span className="border-r bg-muted px-3 py-2.5 font-mono text-sm text-muted-foreground">
                /u/
              </span>
              <input
                id={`${id}-slug`}
                value={profile.slug}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, "-")
                      .slice(0, 40),
                  })
                }
                className="h-10 flex-1 bg-transparent px-3 font-mono text-sm outline-none"
                aria-invalid={!slugValid}
              />
            </div>
            <p className={`text-xs ${slugValid ? "text-muted-foreground" : "text-destructive"}`}>
              {slugValid ? m.settings_slug_hint() : m.settings_slug_error()}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-bio`}>{m.settings_bio()}</Label>
            <Textarea
              id={`${id}-bio`}
              value={profile.bio}
              maxLength={280}
              rows={3}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            />
            <p className="text-right text-xs text-muted-foreground">{profile.bio.length}/280</p>
          </div>
          <ul className="divide-y rounded-xl border">
            {toggles.map(({ key, label, hint }) => (
              <li key={key} className="flex items-center justify-between gap-4 p-4">
                <div>
                  <Label htmlFor={`${id}-${key}`} className="font-medium">
                    {label}
                  </Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
                </div>
                <Switch
                  id={`${id}-${key}`}
                  checked={profile[key]}
                  onCheckedChange={(v) => setProfile({ ...profile, [key]: v })}
                />
              </li>
            ))}
          </ul>
          <Button
            className="self-start rounded-full"
            disabled={!slugValid}
            onClick={() => {
              saveProfileSettings(profile);
              toast.success(m.settings_saved());
            }}
          >
            <Check /> {m.settings_save()}
          </Button>
        </div>
      </Panel>

      <Panel title={m.interests_title()}>
        <p className="-mt-2 mb-5 text-sm text-muted-foreground">{m.interests_subtitle()}</p>
        <InterestsPicker
          categories={topics.categories}
          provinces={topics.provinces}
          onChange={setTopics}
        />
        <Button
          className="mt-6 rounded-full"
          onClick={() => {
            saveInterests(topics);
            toast.success(m.interests_saved());
          }}
        >
          <Check /> {m.settings_save()}
        </Button>
      </Panel>

      <Panel title={m.settings_consents()}>
        <p className="-mt-2 mb-4 text-sm text-muted-foreground">{m.settings_consents_hint()}</p>
        <ul className="flex flex-col gap-2">
          {(["terms", "privacy"] as const).map((doc) => {
            const accepted = consents[doc];
            const current = hasAcceptedCurrent(consents, doc);
            return (
              <li
                key={doc}
                className="flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-center"
              >
                <FileText className="hidden size-5 text-muted-foreground sm:block" />
                <div className="flex-1">
                  <p className="font-medium">
                    {doc === "terms" ? m.terms_link() : m.privacy_link()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {accepted
                      ? m.settings_consent_line({
                          version: accepted.version,
                          date: formatDateTime(accepted.acceptedAt),
                        })
                      : m.settings_consent_missing()}
                    {accepted &&
                      !current &&
                      ` · ${m.settings_consent_outdated({ version: LEGAL_VERSIONS[doc] })}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button asChild size="sm" variant="ghost" className="rounded-full">
                    <Link to={doc === "terms" ? "/terms" : "/privacy"}>{m.legal_open()}</Link>
                  </Button>
                  {!current && (
                    <Button size="sm" className="rounded-full" onClick={() => setReading(doc)}>
                      {m.legal_accept()}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel title={m.settings_data()}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{m.settings_export()}</p>
              <p className="text-sm text-muted-foreground">{m.settings_export_hint()}</p>
            </div>
            <Button variant="outline" className="rounded-full" onClick={exportMyData}>
              <Download /> {m.settings_export_button()}
            </Button>
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-destructive">{m.delete_title()}</p>
              <p className="text-sm text-muted-foreground">
                {deletion
                  ? m.delete_scheduled_short({ date: formatDate(deletion.scheduledFor) })
                  : m.delete_hint()}
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Link to="/settings/delete">
                <Trash2 /> {deletion ? m.delete_manage() : m.delete_button()}
              </Link>
            </Button>
          </div>
        </div>
      </Panel>

      {reading && (
        <LegalDialog
          doc={reading}
          open
          onOpenChange={(open) => !open && setReading(null)}
          onAccepted={() => toast.success(m.settings_saved())}
        />
      )}
    </div>
  );
}
