import { z } from "zod";

/**
 * Formulários pagos (ADR 0013): qualquer membro cria, paga à plataforma antes de publicar, e a plataforma paga a
 * quem responde. Regras de dinheiro e de qualidade partilhadas por API, web e mobile.
 */

export const FORM_MIN_REWARD = 200; // Kz por resposta
export const FORM_PLATFORM_FEE = 0.15;
export const FORM_MAX_QUESTIONS = 30;
/** Acima disto a app avisa que o formulário é longo (menos respostas). */
export const FORM_RECOMMENDED_QUESTIONS = 10;
export const FORM_MAX_OPTIONS = 12;
export const FORM_REVIEW_HOURS = 72;
/** Rejeições acima desta fracção mandam o formulário para revisão da operação. */
export const FORM_REJECTION_ALERT = 0.3;
/** Segundos mínimos por pergunta para uma resposta contar (contra quem carrega à pressa). */
export const FORM_MIN_SECONDS_PER_QUESTION = 3;

export const QUESTION_TYPES = [
  "short_text",
  "long_text",
  "single_choice",
  "multi_choice",
  "number",
  "yes_no",
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const CHOICE_TYPES: readonly QuestionType[] = ["single_choice", "multi_choice"];

export const FormQuestion = z
  .object({
    id: z.string().min(1).max(40),
    type: z.enum(QUESTION_TYPES),
    title: z.string().trim().min(2).max(300),
    help: z.string().trim().max(300).optional(),
    required: z.boolean().default(true),
    options: z.array(z.string().trim().min(1).max(120)).max(FORM_MAX_OPTIONS).default([]),
  })
  .refine((q) => !CHOICE_TYPES.includes(q.type) || q.options.length >= 2, {
    path: ["options"],
    message: "escolhas precisam de pelo menos 2 opções",
  })
  .refine((q) => new Set(q.options.map((o) => o.toLowerCase())).size === q.options.length, {
    path: ["options"],
    message: "opções repetidas",
  });
export type FormQuestion = z.infer<typeof FormQuestion>;

/** Proibido pedir dinheiro, dados bancários, palavras-passe ou códigos (ADR 0013, ponto 3.4). */
const FORBIDDEN = [
  /palavra[- ]?passe/i,
  /\bpassword\b/i,
  /\bpin\b/i,
  /c[oó]digo (de )?(confirma|verifica|sms|otp)/i,
  /\biban\b/i,
  /n[uú]mero (do )?cart[aã]o/i,
  /transfer[eê]ncia (para|de) (mim|n[oó]s)/i,
  /(envia|manda|paga)[rs]? (dinheiro|saldo|kz)/i,
];

export function forbiddenContent(texts: string[]): boolean {
  return texts.some((text) => FORBIDDEN.some((pattern) => pattern.test(text)));
}

export const PaidFormDraft = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(1000).default(""),
  questions: z.array(FormQuestion).max(FORM_MAX_QUESTIONS),
});
export type PaidFormDraft = z.infer<typeof PaidFormDraft>;

/** Para publicar: pelo menos uma pergunta, sem conteúdo proibido, orçamento válido. */
export const PaidFormPublish = PaidFormDraft.extend({
  questions: z.array(FormQuestion).min(1).max(FORM_MAX_QUESTIONS),
  budget: z.number().int().positive(),
  reward: z.number().int().min(FORM_MIN_REWARD),
})
  .refine((form) => formBudget(form.budget, form.reward).maxResponses >= 1, {
    path: ["budget"],
    message: "orçamento não chega para uma resposta",
  })
  .refine(
    (form) =>
      !forbiddenContent([
        form.title,
        form.description,
        ...form.questions.flatMap((q) => [q.title, q.help ?? "", ...q.options]),
      ]),
    { path: ["questions"], message: "conteúdo proibido" },
  );
export type PaidFormPublish = z.infer<typeof PaidFormPublish>;

/** Divisão do orçamento: taxa de 15% e quantas respostas o resto paga ao valor escolhido. */
export function formBudget(budget: number, reward: number) {
  const safeBudget = Math.max(0, Math.floor(budget));
  const fee = Math.round(safeBudget * FORM_PLATFORM_FEE);
  const forResponses = safeBudget - fee;
  const maxResponses = reward >= FORM_MIN_REWARD ? Math.floor(forResponses / reward) : 0;
  const used = maxResponses * reward;
  return {
    budget: safeBudget,
    fee,
    forResponses,
    maxResponses,
    used,
    leftover: forResponses - used,
  };
}

/** Quanto volta a quem publicou quando o formulário fecha (respostas não pagas + taxa proporcional). */
export function formRefund(budget: number, reward: number, approved: number) {
  const { maxResponses } = formBudget(budget, reward);
  const paid = Math.min(approved, maxResponses) * reward;
  const fee = Math.round((paid * FORM_PLATFORM_FEE) / (1 - FORM_PLATFORM_FEE));
  return { paid, fee, refund: Math.max(0, Math.floor(budget) - paid - fee) };
}

export function estimatedMinutes(questions: Pick<FormQuestion, "type">[]) {
  const seconds = questions.reduce(
    (total, q) => total + (q.type === "long_text" ? 45 : q.type === "short_text" ? 20 : 10),
    0,
  );
  return Math.max(1, Math.round(seconds / 60));
}

export type FormAnswer = string | string[] | number | boolean | null;

/** Erros por pergunta (vazio = válido). A pergunta de atenção é validada à parte. */
export function answerErrors(
  questions: FormQuestion[],
  answers: Record<string, FormAnswer>,
): Record<string, "required" | "invalid"> {
  const errors: Record<string, "required" | "invalid"> = {};
  for (const q of questions) {
    const value = answers[q.id];
    const empty =
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.trim() === "") ||
      (Array.isArray(value) && value.length === 0);
    if (empty) {
      if (q.required) errors[q.id] = "required";
      continue;
    }
    const ok =
      (q.type === "short_text" || q.type === "long_text") && typeof value === "string"
        ? value.length <= (q.type === "short_text" ? 300 : 3000)
        : q.type === "number"
          ? typeof value === "number" && Number.isFinite(value)
          : q.type === "yes_no"
            ? typeof value === "boolean"
            : q.type === "single_choice"
              ? typeof value === "string" && q.options.includes(value)
              : q.type === "multi_choice"
                ? Array.isArray(value) && value.every((v) => q.options.includes(v))
                : false;
    if (!ok) errors[q.id] = "invalid";
  }
  return errors;
}

/** Tempo mínimo para a resposta contar. */
export function minSeconds(questionCount: number) {
  return Math.max(10, questionCount * FORM_MIN_SECONDS_PER_QUESTION);
}

/** Prazo da aprovação automática (72 h depois de submeter). */
export function autoApproveAt(submittedAt: string) {
  return new Date(new Date(submittedAt).getTime() + FORM_REVIEW_HOURS * 3_600_000).toISOString();
}

/** BI angolano: 9 dígitos, 2 letras (província) e 3 dígitos, ex.: 001234567LA041. */
export const AngolanBI = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^\d{9}[A-Z]{2}\d{3}$/, "BI inválido");

export function maskBI(bi: string) {
  const value = bi.trim().toUpperCase();
  return value.length >= 6 ? `${value.slice(0, 3)}••••••${value.slice(-5)}` : "••••";
}

/** Telefone móvel angolano: 9 dígitos começados por 9 (com ou sem +244). */
export const AngolanMobile = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, "").replace(/^(\+?244)/, ""))
  .pipe(z.string().regex(/^9\d{8}$/, "telefone inválido"));
