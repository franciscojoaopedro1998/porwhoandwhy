import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, Compass, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { EmptyState, PageHeader } from "#/components/app/primitives";
import { EvidenceArt } from "#/components/feed/EvidenceArt";
import { PinCard } from "#/components/feed/FeedPost";
import { Button } from "#/components/ui/button";
import { allFeedItems } from "#/features/feed-data";
import { deleteCollection, useCollections } from "#/features/social";
import { m } from "#/paraglide/messages";

/** Guardados organizados em colecções (estilo Pinterest). */
export const Route = createFileRoute("/_app/saved")({ component: Saved });

function Saved() {
  const collections = useCollections();
  const [active, setActive] = useState<string | null>(null);
  const items = allFeedItems();
  const label = (c: { id: string; name: string }) =>
    c.id === "default" ? m.collection_default() : c.name;
  const current = collections.find((c) => c.id === active);
  const total = new Set(collections.flatMap((c) => c.itemIds)).size;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.nav_saved()}
        title={m.saved_title()}
        description={m.saved_subtitle({ count: String(total) })}
      />

      {total === 0 ? (
        <EmptyState
          title={m.saved_empty_title()}
          body={m.saved_empty_body()}
          action={
            <Button asChild className="rounded-full">
              <Link to="/">
                <Compass /> {m.nav_feed()}
              </Link>
            </Button>
          }
        />
      ) : current ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActive(null)}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              ← {m.saved_all_collections()}
            </button>
            {current.id !== "default" && (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-destructive"
                onClick={() => {
                  deleteCollection(current.id);
                  setActive(null);
                }}
              >
                <Trash2 /> {m.collection_delete()}
              </Button>
            )}
          </div>
          <h2 className="-mt-4 font-heading text-2xl font-bold">{label(current)}</h2>
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
            {current.itemIds
              .map((id) => items.find((i) => i.id === id))
              .filter((i) => i !== undefined)
              .map((item) => (
                <PinCard key={item.id} item={item} />
              ))}
          </div>
        </>
      ) : (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {collections
            .filter((c) => c.itemIds.length > 0 || c.id !== "default")
            .map((c, i) => (
              <motion.li
                key={c.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <button
                  type="button"
                  onClick={() => setActive(c.id)}
                  className="group w-full text-left"
                >
                  <div className="grid aspect-square grid-cols-2 grid-rows-2 gap-1 overflow-hidden rounded-2xl bg-muted transition-transform group-hover:scale-[1.02]">
                    {c.itemIds.slice(0, 4).map((id, idx) => (
                      <EvidenceArt
                        key={id}
                        seed={id}
                        kind="photo"
                        className={`h-full w-full [&>span]:hidden ${c.itemIds.length === 1 ? "col-span-2 row-span-2" : c.itemIds.length === 2 ? "row-span-2" : c.itemIds.length === 3 && idx === 0 ? "row-span-2" : ""}`}
                      />
                    ))}
                    {c.itemIds.length === 0 && (
                      <span className="col-span-2 row-span-2 flex items-center justify-center text-muted-foreground">
                        <Bookmark className="size-8" />
                      </span>
                    )}
                  </div>
                  <p className="mt-2 font-heading font-bold">{label(c)}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.collection_count({ count: String(c.itemIds.length) })}
                  </p>
                </button>
              </motion.li>
            ))}
        </ul>
      )}
    </div>
  );
}
