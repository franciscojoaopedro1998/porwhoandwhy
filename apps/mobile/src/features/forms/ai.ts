import type { FormGenerateRequest, FormQuestion } from "@pww/shared";
import * as Crypto from "expo-crypto";

/**
 * Gerar um rascunho com IA pela API (`POST /api/v1/forms/generate`). A chave da IA fica só no servidor.
 * Autenticação temporária (ADR 0006): em dev, `EXPO_PUBLIC_DEV_MEMBER_ID` identifica o membro.
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");
const MEMBER_ID = process.env.EXPO_PUBLIC_DEV_MEMBER_ID;

export const aiAvailable = Boolean(API_URL && MEMBER_ID);

export type GeneratedDraft = { title: string; description: string; questions: FormQuestion[] };
export type AiResult =
  | { ok: true; form: GeneratedDraft }
  | { ok: false; reason: "unavailable" | "offline" | "error"; message?: string };

export async function generateForm(input: FormGenerateRequest): Promise<AiResult> {
  if (!API_URL || !MEMBER_ID) return { ok: false, reason: "unavailable" };
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/v1/forms/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Member-Id": MEMBER_ID },
      body: JSON.stringify(input),
    });
  } catch {
    return { ok: false, reason: "offline" };
  }
  const body = (await response.json().catch(() => null)) as
    | (GeneratedDraft & { error?: { code?: string; message?: string } })
    | null;
  if (!response.ok || !body || !Array.isArray(body.questions)) {
    if (body?.error?.code === "AI_UNAVAILABLE") return { ok: false, reason: "unavailable" };
    return { ok: false, reason: "error", message: body?.error?.message };
  }
  // Ids novos e únicos no dispositivo (os da API são só ai1, ai2…).
  return {
    ok: true,
    form: {
      title: body.title,
      description: body.description,
      questions: body.questions.map((q) => ({ ...q, id: Crypto.randomUUID().slice(0, 8) })),
    },
  };
}
