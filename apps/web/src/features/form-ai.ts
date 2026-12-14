import { FormQuestion } from "@pww/shared";
import { API_URL, DEV_MEMBER_ID } from "./api";

/**
 * "Gerar com IA" (ADR 0013, adendum): a chave da IA fica só no servidor; aqui chama-se a API.
 * A IA propõe, quem cria revê tudo antes de publicar.
 */
export type GenerateResult =
  | { ok: true; title: string; description: string; questions: FormQuestion[] }
  | { ok: false; reason: "unavailable" | "offline" | "error"; message?: string };

export async function generateForm(
  prompt: string,
  questions: number,
  locale: string,
): Promise<GenerateResult> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/v1/forms/generate`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(DEV_MEMBER_ID ? { "x-member-id": DEV_MEMBER_ID } : {}),
      },
      body: JSON.stringify({ prompt, questions, locale }),
    });
  } catch {
    return { ok: false, reason: "offline" };
  }
  const body = (await response.json().catch(() => null)) as {
    title?: string;
    description?: string;
    questions?: unknown[];
    error?: { code?: string; message?: string };
  } | null;
  if (!response.ok || !body || !Array.isArray(body.questions)) {
    if (body?.error?.code === "AI_UNAVAILABLE" || response.status === 401) {
      return { ok: false, reason: "unavailable" };
    }
    return { ok: false, reason: "error", message: body?.error?.message };
  }
  // A API já devolve o formulário normalizado; volta-se a validar e dão-se ids únicos no browser.
  const list = body.questions.flatMap((q) => {
    const parsed = FormQuestion.safeParse(q);
    return parsed.success ? [{ ...parsed.data, id: crypto.randomUUID().slice(0, 8) }] : [];
  });
  return {
    ok: true,
    title: body.title ?? "",
    description: body.description ?? "",
    questions: list,
  };
}
