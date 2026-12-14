import { z } from "zod";

/**
 * Formulários pagos (ADR 0013): qualquer membro cria, paga à plataforma antes de publicar, e a plataforma paga a
 * quem responde. Regras de dinheiro e de qualidade partilhadas por API, web e mobile.
 */

export const FORM_MIN_REWARD = 200; // Kz por resposta
/** Formulários com mais de 20 perguntas pagam pelo menos 500 Kz por resposta (custam mais tempo). */
export const FORM_LONG_QUESTIONS = 20;
export const FORM_LONG_MIN_REWARD = 500;
export const FORM_MAX_RESPONDENTS = 5000;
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
  "photo",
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

/** Valor mínimo por resposta conforme o tamanho do formulário. */
export function formMinReward(questionCount: number) {
  return questionCount > FORM_LONG_QUESTIONS ? FORM_LONG_MIN_REWARD : FORM_MIN_REWARD;
}

/** Para publicar: pelo menos uma pergunta, sem conteúdo proibido, orçamento que paga as pessoas pedidas. */
export const PaidFormPublish = PaidFormDraft.extend({
  questions: z.array(FormQuestion).min(1).max(FORM_MAX_QUESTIONS),
  respondents: z.number().int().min(1).max(FORM_MAX_RESPONDENTS),
  budget: z.number().int().positive(),
  reward: z.number().int().min(FORM_MIN_REWARD),
})
  .refine((form) => form.reward >= formMinReward(form.questions.length), {
    path: ["reward"],
    message: "valor abaixo do mínimo para este tamanho",
  })
  .refine((form) => formBudget(form.budget, form.reward).maxResponses >= form.respondents, {
    path: ["budget"],
    message: "orçamento não chega para as pessoas pedidas",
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

/** Orçamento a pagar para N pessoas a X Kz cada (já com a taxa de 15%). */
export function budgetFor(respondents: number, reward: number) {
  const people = Math.max(0, Math.floor(respondents));
  if (people === 0 || reward < FORM_MIN_REWARD) return 0;
  let budget = Math.ceil((people * reward) / (1 - FORM_PLATFORM_FEE));
  while (formBudget(budget, reward).maxResponses < people) budget += 1;
  while (budget > 1 && formBudget(budget - 1, reward).maxResponses >= people) budget -= 1;
  return budget;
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
    (total, q) =>
      total +
      (q.type === "long_text" ? 45 : q.type === "photo" ? 30 : q.type === "short_text" ? 20 : 10),
    0,
  );
  return Math.max(1, Math.round(seconds / 60));
}

/** Resposta falada: o áudio fica guardado; a transcrição chega depois (ou nunca, e vale o áudio). */
export type VoiceAnswer = { voice: string; seconds: number; transcript?: string };
export type FormAnswer = string | string[] | number | boolean | null | VoiceAnswer;

export const FORM_MAX_PHOTOS = 3;
/** Uma resposta falada precisa de pelo menos 2 s e no máximo 3 min. */
export const FORM_VOICE_MIN_SECONDS = 2;
export const FORM_VOICE_MAX_SECONDS = 180;
/** Perguntas que aceitam resposta por voz em vez de escrita. */
export const VOICE_TYPES: readonly QuestionType[] = ["short_text", "long_text"];

export function isVoiceAnswer(value: unknown): value is VoiceAnswer {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    typeof (value as VoiceAnswer).voice === "string"
  );
}

/** Código de acesso aos resultados partilhados: 6 dígitos. */
export const FORM_SHARE_CODE = /^\d{6}$/;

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
    const ok = isVoiceAnswer(value)
      ? VOICE_TYPES.includes(q.type) &&
        value.seconds >= FORM_VOICE_MIN_SECONDS &&
        value.seconds <= FORM_VOICE_MAX_SECONDS
      : q.type === "photo"
        ? Array.isArray(value) && value.length <= FORM_MAX_PHOTOS
        : (q.type === "short_text" || q.type === "long_text") && typeof value === "string"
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

/** Pedido à IA para gerar um rascunho de formulário (quem cria revê tudo antes de publicar). */
export const FORM_AI_QUESTION_COUNTS = [5, 8, 12, 20] as const;
export const FormGenerateRequest = z.object({
  prompt: z.string().trim().min(10).max(1000),
  questions: z.number().int().min(3).max(FORM_MAX_QUESTIONS).default(8),
  locale: z.enum(["pt", "en"]).default("pt"),
});
export type FormGenerateRequest = z.infer<typeof FormGenerateRequest>;

/** Formato pedido ao modelo (sem limites: os limites aplicam-se depois, em normalizeGeneratedForm). */
export const GeneratedForm = z.object({
  title: z.string(),
  description: z.string(),
  questions: z.array(
    z.object({
      type: z.enum(QUESTION_TYPES),
      title: z.string(),
      help: z.string(),
      required: z.boolean(),
      options: z.array(z.string()),
    }),
  ),
});
export type GeneratedForm = z.infer<typeof GeneratedForm>;

/** Limpa o que a IA devolveu: corta tamanhos, tira opções repetidas, descarta perguntas inválidas. */
export function normalizeGeneratedForm(raw: GeneratedForm, max = FORM_MAX_QUESTIONS) {
  const questions: FormQuestion[] = [];
  raw.questions.slice(0, max).forEach((q, index) => {
    const seen = new Set<string>();
    const options = CHOICE_TYPES.includes(q.type)
      ? q.options
          .map((o) => o.trim().slice(0, 120))
          .filter((o) => o && !seen.has(o.toLowerCase()) && seen.add(o.toLowerCase()))
          .slice(0, FORM_MAX_OPTIONS)
      : [];
    const parsed = FormQuestion.safeParse({
      id: `ai${index + 1}`,
      type: q.type,
      title: q.title.trim().slice(0, 300),
      help: q.help.trim().slice(0, 300) || undefined,
      required: q.required,
      options,
    });
    if (parsed.success) questions.push(parsed.data);
  });
  return {
    title: raw.title.trim().slice(0, 160),
    description: raw.description.trim().slice(0, 1000),
    questions,
  };
}
