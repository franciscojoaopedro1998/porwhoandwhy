import { treaty } from "@elysia/eden";
import type { App } from "@pww/api";

export type { App };

/**
 * Cliente tipado ponta a ponta da API (Eden Treaty), partilhado por web e mobile.
 *   const api = createApiClient(import.meta.env.VITE_API_URL);
 *   const { data, error } = await api.api.v1.discoveries.get({ query: { limit: 20 } });
 */
export const createApiClient = (baseUrl: string, init?: { headers?: Record<string, string> }) =>
  treaty<App>(baseUrl, { fetch: { credentials: "include" }, headers: init?.headers });

export type ApiClient = ReturnType<typeof createApiClient>;
