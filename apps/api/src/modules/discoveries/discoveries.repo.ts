import { discoveries, statusHistory } from "@pww/db";
import type { DiscoveryEnrich, DiscoveryQuickCapture, DiscoveryStatus } from "@pww/shared";
import { and, desc, eq, isNull, lt } from "drizzle-orm";
import { db } from "../../libs/db";
import type { DiscoveryListQuery } from "./discoveries.model";

type Row = typeof discoveries.$inferSelect;

const locationColumns = (location: DiscoveryQuickCapture["location"] | null | undefined) =>
  location === undefined
    ? {}
    : {
        locationLabel: location?.label ?? null,
        latitude: location?.latitude ?? null,
        longitude: location?.longitude ?? null,
      };

// Repositório: único sítio que fala com o Drizzle.
export const discoveriesRepo = {
  async listByAuthor(authorId: string, query: DiscoveryListQuery) {
    return db
      .select()
      .from(discoveries)
      .where(
        and(
          eq(discoveries.authorId, authorId),
          isNull(discoveries.deletedAt),
          query.status ? eq(discoveries.status, query.status) : undefined,
          query.category ? eq(discoveries.category, query.category) : undefined,
          query.cursor ? lt(discoveries.id, query.cursor) : undefined, // UUID v7: ordem temporal
        ),
      )
      .orderBy(desc(discoveries.id))
      .limit(query.limit);
  },

  async findById(id: string): Promise<Row | undefined> {
    const [row] = await db
      .select()
      .from(discoveries)
      .where(and(eq(discoveries.id, id), isNull(discoveries.deletedAt)))
      .limit(1);
    return row;
  },

  async findByClientId(authorId: string, clientId: string): Promise<Row | undefined> {
    const [row] = await db
      .select()
      .from(discoveries)
      .where(and(eq(discoveries.authorId, authorId), eq(discoveries.clientId, clientId)))
      .limit(1);
    return row;
  },

  async insertDraft(authorId: string, data: DiscoveryQuickCapture) {
    const [row] = await db
      .insert(discoveries)
      .values({
        authorId,
        clientId: data.clientId,
        title: data.title,
        category: data.category,
        summary: data.summary,
        observedAt: data.observedAt ? new Date(data.observedAt) : undefined,
        ...locationColumns(data.location),
      })
      .returning();
    return row;
  },

  async update(id: string, data: DiscoveryEnrich) {
    const { location, observedAt, ...rest } = data;
    const [row] = await db
      .update(discoveries)
      .set({
        ...rest,
        ...locationColumns(location),
        ...(observedAt === undefined
          ? {}
          : { observedAt: observedAt ? new Date(observedAt) : null }),
      })
      .where(and(eq(discoveries.id, id), isNull(discoveries.deletedAt)))
      .returning();
    return row;
  },

  async setStatus(
    id: string,
    from: DiscoveryStatus,
    to: DiscoveryStatus,
    actorId: string,
    extra: {
      ref?: string;
      slug?: string;
      province?: string;
      submittedAt?: Date;
      note?: string;
    } = {},
  ) {
    return db.transaction(async (tx) => {
      const [row] = await tx
        .update(discoveries)
        .set({
          status: to,
          ref: extra.ref,
          slug: extra.slug,
          province: extra.province,
          submittedAt: extra.submittedAt,
        })
        // condição no estado actual: evita corridas entre duas transições simultâneas
        .where(and(eq(discoveries.id, id), eq(discoveries.status, from)))
        .returning();
      if (!row) return undefined;
      await tx
        .insert(statusHistory)
        .values({ discoveryId: id, fromStatus: from, toStatus: to, actorId, note: extra.note });
      return row;
    });
  },

  history(discoveryId: string) {
    return db
      .select()
      .from(statusHistory)
      .where(eq(statusHistory.discoveryId, discoveryId))
      .orderBy(desc(statusHistory.id));
  },
};
