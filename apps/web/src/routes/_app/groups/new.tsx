import { DISCOVERY_CATEGORIES, type DiscoveryCategory } from "@pww/shared";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Plus, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { toast } from "sonner";
import { initials } from "#/components/app/AppShell";
import { Kicker } from "#/components/app/primitives";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { Textarea } from "#/components/ui/textarea";
import { normalize } from "#/features/feed";
import { createGroup, type GroupMember, type GroupRole, shareTotal } from "#/features/groups";
import { createInviteLink } from "#/features/invites";
import { isOrganization, profiles } from "#/features/profiles";
import { categoryLabel, groupRoleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/groups/new")({ component: NewGroup });

const me: GroupMember = {
  slug: "nzinga-domingos",
  name: "Nzinga Domingos",
  ref: "PWW-ANG-000128",
  role: "lead",
  share: 100,
};

/** Divide 100% igualmente (o resto vai para o primeiro — o coordenador). */
const evenSplit = (members: GroupMember[]) => {
  const base = Math.floor(100 / members.length);
  return members.map((x, i) => ({
    ...x,
    share: base + (i === 0 ? 100 - base * members.length : 0),
  }));
};

function NewGroup() {
  const id = useId();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [region, setRegion] = useState("");
  const [categories, setCategories] = useState<DiscoveryCategory[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([me]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const total = shareTotal(members);
  const candidates = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    return profiles
      .filter((p) => !isOrganization(p) && !members.some((x) => x.slug === p.slug))
      .filter((p) => normalize(`${p.name} ${p.ref}`).includes(q))
      .slice(0, 5);
  }, [query, members]);

  const errors = {
    name: name.trim().length < 3,
    split: total !== 100,
    agreed: !agreed,
  };

  const setShare = (slug: string, share: number) =>
    setMembers((prev) =>
      prev.map((x) => (x.slug === slug ? { ...x, share: Math.max(0, Math.min(100, share)) } : x)),
    );

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <Kicker>{m.nav_groups()}</Kicker>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{m.group_create()}</h1>
        <p className="mt-2 text-muted-foreground">{m.group_create_intro()}</p>
      </header>

      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          if (Object.values(errors).some(Boolean)) return;
          const group = createGroup({
            name: name.trim(),
            description: description.trim(),
            region: region.trim() || "Angola",
            categories,
            members,
            open,
          });
          createInviteLink({ kind: "group", name: group.name, slug: group.slug }, "researcher");
          toast.success(m.group_created_toast({ name: group.name }));
          void navigate({ to: "/g/$slug", params: { slug: group.slug } });
        }}
      >
        <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:p-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-name`}>{m.group_name()}</Label>
            <Input
              id={`${id}-name`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={m.group_name_ph()}
              className="h-12 text-base"
              aria-invalid={submitted && errors.name}
            />
            {submitted && errors.name && (
              <p className="text-xs text-destructive">{m.title_too_short()}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-desc`}>{m.group_description()}</Label>
            <Textarea
              id={`${id}-desc`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder={m.group_description_ph()}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-region`}>{m.key_region()}</Label>
            <Input
              id={`${id}-region`}
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder={m.field_location_ph()}
              className="h-12"
            />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">{m.field_category()}</p>
            <div className="flex flex-wrap gap-2">
              {DISCOVERY_CATEGORIES.map((c) => {
                const active = categories.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setCategories((prev) => (active ? prev.filter((x) => x !== c) : [...prev, c]))
                    }
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition-colors ${active ? "border-foreground bg-foreground text-background" : "hover:border-foreground/30"}`}
                  >
                    {active && <Check className="size-3.5" />} {categoryLabel(c)}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5 sm:p-6">
          <div>
            <h2 className="font-heading text-base font-bold">{m.group_members_title()}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{m.group_members_hint()}</p>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={m.group_search_members()}
              className="h-11 pl-10"
              aria-label={m.group_search_members()}
            />
            <AnimatePresence>
              {candidates.length > 0 && (
                <motion.ul
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-x-0 top-12 z-10 overflow-hidden rounded-xl border bg-popover shadow-lg"
                >
                  {candidates.map((p) => (
                    <li key={p.slug}>
                      <button
                        type="button"
                        onClick={() => {
                          setMembers((prev) =>
                            evenSplit([
                              ...prev,
                              {
                                slug: p.slug,
                                name: p.name,
                                ref: p.ref,
                                role: "researcher",
                                share: 0,
                              },
                            ]),
                          );
                          setQuery("");
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted"
                      >
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-muted text-[10px] font-semibold">
                            {initials(p.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{p.name}</span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {p.ref}
                          </span>
                        </span>
                        <Plus className="size-4 text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          <ul className="flex flex-col gap-2">
            {members.map((x) => (
              <motion.li
                layout
                key={x.slug}
                className="flex flex-wrap items-center gap-3 rounded-xl border p-3"
              >
                <Avatar className="size-9">
                  <AvatarFallback className="bg-ink text-[10px] font-semibold text-ink-foreground">
                    {initials(x.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{x.name}</p>
                  <p className="font-mono text-[10px] text-muted-foreground">{x.ref}</p>
                </div>
                <Select
                  value={x.role}
                  disabled={x.slug === me.slug}
                  onValueChange={(role) =>
                    setMembers((prev) =>
                      prev.map((y) => (y.slug === x.slug ? { ...y, role: role as GroupRole } : y)),
                    )
                  }
                >
                  <SelectTrigger className="h-9 w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["lead", "researcher", "reviewer"] as const).map((r) => (
                      <SelectItem key={r} value={r}>
                        {groupRoleLabel(r)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <label className="flex items-center gap-1 rounded-lg border px-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={x.share}
                    onChange={(e) => setShare(x.slug, Number(e.target.value))}
                    className="h-9 w-12 bg-transparent text-right font-mono text-sm outline-none"
                    aria-label={m.group_share_of({ name: x.name })}
                  />
                  <span className="text-sm text-muted-foreground">%</span>
                </label>
                {x.slug !== me.slug && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8 rounded-full"
                    aria-label={m.evidence_remove({ name: x.name })}
                    onClick={() =>
                      setMembers((prev) => evenSplit(prev.filter((y) => y.slug !== x.slug)))
                    }
                  >
                    <X className="size-4" />
                  </Button>
                )}
              </motion.li>
            ))}
          </ul>

          <div className="flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3 text-sm">
            <span>{m.group_split_total()}</span>
            <span
              className={`font-mono font-medium ${total === 100 ? "text-teal-ink" : "text-destructive"}`}
            >
              {total}%
            </span>
          </div>
          {submitted && errors.split && (
            <p className="-mt-2 text-xs text-destructive">{m.group_split_error()}</p>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => setMembers((prev) => evenSplit(prev))}
          >
            {m.group_split_even()}
          </Button>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 sm:p-6">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={open}
              onChange={(e) => setOpen(e.target.checked)}
              className="size-4 accent-[var(--pww-teal)]"
            />
            {m.group_open()}
          </label>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 size-4 accent-[var(--pww-teal)]"
            />
            {m.group_agreement()}
          </label>
          {submitted && errors.agreed && (
            <p className="text-xs text-destructive">{m.error_terms()}</p>
          )}
        </section>

        <Button type="submit" className="h-12 rounded-full text-base">
          {m.group_create()}
        </Button>
      </form>
    </div>
  );
}
