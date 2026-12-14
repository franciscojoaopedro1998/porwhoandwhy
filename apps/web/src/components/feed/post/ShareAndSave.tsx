import { Bookmark, Check, Link2, Plus, Repeat2, Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { Button } from "#/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "#/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import type { FeedItem } from "#/features/feed-data";
import { useSession } from "#/features/session";
import {
  createCollection,
  isSavedAnywhere,
  repost,
  toggleInCollection,
  useCollections,
} from "#/features/social";
import { m } from "#/paraglide/messages";
import { EvidenceArt } from "../EvidenceArt";
import { shareLink } from "../shared";

const absolute = (path: string) =>
  typeof window === "undefined" ? path : `${window.location.origin}${path}`;

function BrandIcon({ name }: { name: "whatsapp" | "linkedin" | "x" | "facebook" }) {
  const paths = {
    whatsapp:
      "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88M20.46 3.49A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41",
    linkedin:
      "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13M7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0",
    x: "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93 6.06-6.93zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41z",
    facebook:
      "M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07",
  };
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

/** Partilhar: repost com comentário (no feed), copiar link, WhatsApp, LinkedIn, X e Facebook. */
export function ShareMenu({
  item,
  path,
  compact = false,
}: {
  item: FeedItem;
  path: string;
  compact?: boolean;
}) {
  const requireAuth = useRequireAuth();
  const session = useSession();
  const [repostOpen, setRepostOpen] = useState(false);
  const [comment, setComment] = useState("");
  const url = absolute(path);
  const text = `${item.title} — POR WHO? & WHY?`;
  const open = (href: string) =>
    window.open(href, "_blank", "noopener,noreferrer,width=640,height=640");

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Share2 className="size-[18px]" />
            {!compact && <span className="hidden sm:inline">{m.action_share()}</span>}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          {item.kind !== "mission" && (
            <>
              <DropdownMenuItem
                onSelect={() => {
                  const run = () => setRepostOpen(true);
                  if (requireAuth("interest", run)) run();
                }}
              >
                <Repeat2 /> {m.share_repost()}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem onSelect={() => shareLink(path)}>
            <Link2 /> {m.action_copy_link()}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`)}
          >
            <BrandIcon name="whatsapp" /> WhatsApp
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`)
            }
          >
            <BrandIcon name="linkedin" /> LinkedIn
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              open(
                `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
              )
            }
          >
            <BrandIcon name="x" /> X
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)
            }
          >
            <BrandIcon name="facebook" /> Facebook
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={repostOpen} onOpenChange={setRepostOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogTitle className="font-heading text-lg font-bold">{m.share_repost()}</DialogTitle>
          <DialogDescription>{m.share_repost_hint()}</DialogDescription>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={280}
            rows={3}
            autoFocus
            placeholder={m.share_repost_ph()}
            className="w-full resize-none rounded-xl border bg-background p-3 text-sm outline-none focus:border-teal"
          />
          <div className="flex gap-3 rounded-xl border p-3">
            <EvidenceArt seed={item.id} kind="photo" className="size-16 shrink-0 rounded-lg" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{item.author.name}</p>
              <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{comment.length}/280</span>
            <Button
              className="rounded-full"
              onClick={() => {
                repost(item.id, comment, session?.user.name ?? "");
                setComment("");
                setRepostOpen(false);
                toast.success(m.share_reposted());
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <Repeat2 /> {m.share_repost_button()}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Guardar em colecções (estilo Pinterest). */
export function SaveButton({
  item,
  compact = false,
  variant = "bar",
}: {
  item: FeedItem;
  compact?: boolean;
  variant?: "bar" | "pin";
}) {
  const requireAuth = useRequireAuth();
  const collections = useCollections();
  const saved = isSavedAnywhere(collections, item.id);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const label = (c: { id: string; name: string }) =>
    c.id === "default" ? m.collection_default() : c.name;

  const trigger = () => {
    const run = () => setOpen(true);
    if (requireAuth("save", run)) run();
  };

  return (
    <>
      {variant === "pin" ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            trigger();
          }}
          className={`rounded-full px-4 py-2 text-sm font-semibold shadow-lg transition-colors ${saved ? "bg-foreground text-background" : "bg-teal text-obsidian hover:bg-teal/90"}`}
        >
          {saved ? m.action_saved() : m.action_save()}
        </button>
      ) : (
        <button
          type="button"
          onClick={trigger}
          aria-pressed={saved}
          className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 text-sm transition-colors hover:bg-muted ${saved ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          <motion.span
            key={String(saved)}
            animate={saved ? { y: [0, -4, 0] } : {}}
            className="inline-flex"
          >
            <Bookmark className={`size-[18px] ${saved ? "fill-current" : ""}`} />
          </motion.span>
          {!compact && (
            <span className="hidden sm:inline">{saved ? m.action_saved() : m.action_save()}</span>
          )}
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogTitle className="font-heading text-lg font-bold">
            {m.collection_save_to()}
          </DialogTitle>
          <DialogDescription className="line-clamp-1">{item.title}</DialogDescription>
          <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
            {collections.map((c) => {
              const active = c.itemIds.includes(item.id);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => toggleInCollection(c.id, item.id)}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-muted"
                  >
                    <span className="grid size-11 shrink-0 grid-cols-2 gap-0.5 overflow-hidden rounded-lg bg-muted">
                      {c.itemIds.slice(0, 4).map((id) => (
                        <EvidenceArt
                          key={id}
                          seed={id}
                          kind="photo"
                          className="h-full w-full [&>span]:hidden"
                        />
                      ))}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{label(c)}</span>
                      <span className="text-xs text-muted-foreground">
                        {m.collection_count({ count: String(c.itemIds.length) })}
                      </span>
                    </span>
                    <span
                      className={`flex size-6 items-center justify-center rounded-full border ${active ? "border-teal bg-teal text-obsidian" : ""}`}
                    >
                      {active && <Check className="size-3.5" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <form
            className="flex gap-2 border-t pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              createCollection(name, item.id);
              setName("");
              toast.success(m.collection_created());
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={m.collection_new_ph()}
              aria-label={m.collection_new_ph()}
              maxLength={40}
              className="h-9 flex-1 rounded-full border bg-background px-3 text-sm outline-none focus:border-teal"
            />
            <Button type="submit" size="sm" className="h-9 rounded-full" disabled={!name.trim()}>
              <Plus /> {m.collection_create()}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
