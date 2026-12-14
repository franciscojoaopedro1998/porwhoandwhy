import { Elysia, NotFound, ValidationError } from "elysia";

export class AppError extends Error {
  constructor(
    public code: string,
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

/** Formato único de erro: `{ error: { code, message, details? } }`. */
export const errorHandler = new Elysia({ name: "error-handler" }).onError(
  "global",
  ({ error, set }) => {
    if (error instanceof AppError) {
      set.status = error.status;
      return { error: { code: error.code, message: error.message, details: error.details } };
    }
    if (error instanceof ValidationError) {
      set.status = 422;
      return { error: { code: "VALIDATION_ERROR", message: "Dados inválidos" } };
    }
    if (error instanceof NotFound) {
      set.status = 404;
      return { error: { code: "NOT_FOUND", message: "Recurso não encontrado" } };
    }
    // TODO: observabilidade (logs estruturados com requestId)
    set.status = 500;
    return { error: { code: "INTERNAL_ERROR", message: "Erro interno" } };
  },
);
