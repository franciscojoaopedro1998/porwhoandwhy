import { Elysia } from "elysia";
import { memberContext } from "../../plugins/member";
import {
  DiscoveryEnrich,
  DiscoveryListQuery,
  DiscoveryQuickCapture,
  DiscoveryTransition,
  IdParams,
} from "./discoveries.model";
import { discoveriesService } from "./discoveries.service";

// Controlador: só HTTP (validação, contexto do membro). Passa ao serviço apenas o necessário.
export const discoveriesController = new Elysia({ prefix: "/discoveries", tags: ["Discoveries"] })
  .use(memberContext)
  .get("/", { member: true, query: DiscoveryListQuery }, ({ member, query }) =>
    discoveriesService.listMine(member, query),
  )
  .get("/:id", { member: true, params: IdParams }, ({ member, params }) =>
    discoveriesService.get(member, params.id),
  )
  .get("/:id/history", { member: true, params: IdParams }, ({ member, params }) =>
    discoveriesService.history(member, params.id),
  )
  .post("/", { member: true, body: DiscoveryQuickCapture }, ({ member, body }) =>
    discoveriesService.capture(member, body),
  )
  .patch(
    "/:id",
    { member: true, params: IdParams, body: DiscoveryEnrich },
    ({ member, params, body }) => discoveriesService.enrich(member, params.id, body),
  )
  .post("/:id/submit", { member: true, params: IdParams }, ({ member, params }) =>
    discoveriesService.submit(member, params.id),
  )
  .post(
    "/:id/transition",
    { member: true, params: IdParams, body: DiscoveryTransition },
    ({ member, params, body }) => discoveriesService.transition(member, params.id, body),
  );
