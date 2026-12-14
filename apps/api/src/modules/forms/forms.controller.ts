import { Elysia } from "elysia";
import { memberContext } from "../../plugins/member";
import { FormGenerateRequest } from "./forms.model";
import { formsService } from "./forms.service";

// Gerar com IA exige membro (custa dinheiro: não aceitamos pedidos anónimos).
export const formsController = new Elysia({ prefix: "/forms", tags: ["Forms"] })
  .use(memberContext)
  .post("/generate", { member: true, body: FormGenerateRequest }, ({ body }) =>
    formsService.generate(body),
  );
