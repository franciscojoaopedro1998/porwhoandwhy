import { DISCOVERY_CATEGORIES, DISCOVERY_STATUSES } from "@pww/shared";
import { z } from "zod";

// DTOs de entrada partilhados com web/mobile vivem em @pww/shared (DiscoveryQuickCapture, DiscoveryEnrich).
export { DiscoveryEnrich, DiscoveryQuickCapture } from "@pww/shared";

export const DiscoveryListQuery = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(DISCOVERY_STATUSES).optional(),
  category: z.enum(DISCOVERY_CATEGORIES).optional(),
});
export type DiscoveryListQuery = z.infer<typeof DiscoveryListQuery>;

export const DiscoveryTransition = z.object({
  to: z.enum(DISCOVERY_STATUSES),
  note: z.string().trim().max(1000).optional(),
});
export type DiscoveryTransition = z.infer<typeof DiscoveryTransition>;

export const IdParams = z.object({ id: z.string().uuid() });
