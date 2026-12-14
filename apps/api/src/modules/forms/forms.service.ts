import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import {
  FORM_LONG_QUESTIONS,
  type FormGenerateRequest,
  forbiddenContent,
  GeneratedForm,
  normalizeGeneratedForm,
} from "@pww/shared";
import { AppError } from "../../plugins/error";

/**
 * Gerar um rascunho de formulário com IA (ADR 0013, excepção ao congelamento da IA do ADR 0012).
 * A IA só propõe perguntas; quem cria revê, edita e paga antes de publicar. Nada é publicado sozinho.
 */
const SYSTEM = `You write short, neutral survey forms for POR WHO? & WHY?, a field network in Angola where members are paid in Kwanza (Kz) to answer forms.

Write for people answering on a phone, often with weak internet and varied reading levels:
- Plain, everyday words. One idea per question. No leading or loaded questions.
- Prefer single_choice, multi_choice and yes_no; use short_text or number only when a choice cannot fit; long_text at most once.
- Choice questions get 2 to 6 distinct options that cover the realistic answers, with "Outro" / "Other" last when useful.
- Use local context where it fits (Kz, provinces, bairros, Multicaixa Express, Unitel Money, candongueiro), never stereotypes.
- Never ask for money, payments, bank or card details, passwords, PINs, SMS codes, ID numbers, exact home addresses or other data that identifies the person.
- Never write questions about politics, religion or ethnicity unless the request is clearly a legitimate study about it, and then keep them optional.
- "help" is a one-line hint or an empty string. Mark a question required only when the form depends on it.
- If the request asks for anything harmful, deceptive or meant to collect money or credentials, return a form whose title is "REFUSED" and no questions.`;

// Configuração em .env: AI_PROVIDER (vazio ou "anthropic"), AI_API_KEY (ou ANTHROPIC_API_KEY / ant auth login), AI_MODEL.
const MODEL = process.env.AI_MODEL || "claude-opus-5-5";
let client: Anthropic | null = null;
const getClient = () => {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (provider && provider !== "anthropic") {
    throw new AppError("AI_UNAVAILABLE", 503, "A geração de formulários só está ligada ao Claude");
  }
  client ??= new Anthropic(process.env.AI_API_KEY ? { apiKey: process.env.AI_API_KEY } : {});
  return client;
};

export const formsService = {
  async generate(input: FormGenerateRequest) {
    const language = input.locale === "en" ? "English" : "European Portuguese as spoken in Angola";
    const length =
      input.questions > FORM_LONG_QUESTIONS
        ? `The creator asked for ${input.questions} questions; long forms lose people, so keep each question very quick.`
        : "";

    let response: Awaited<ReturnType<Anthropic["beta"]["messages"]["parse"]>>;
    try {
      response = await getClient().beta.messages.parse({
        model: MODEL,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low", format: betaZodOutputFormat(GeneratedForm) },
        system: SYSTEM,
        messages: [
          {
            role: "user",
            content: `Write the form in ${language}, with about ${input.questions} questions. ${length}\n\nWhat the creator wants to learn:\n<request>\n${input.prompt}\n</request>`,
          },
        ],
      });
    } catch (error) {
      if (error instanceof Anthropic.AuthenticationError) {
        throw new AppError("AI_UNAVAILABLE", 503, "A IA não está configurada neste servidor");
      }
      if (error instanceof Anthropic.RateLimitError) {
        throw new AppError("AI_BUSY", 429, "A IA está ocupada, tenta daqui a pouco");
      }
      if (error instanceof Anthropic.APIError) {
        throw new AppError("AI_FAILED", 502, "A IA não respondeu, tenta outra vez");
      }
      throw error;
    }

    if (response.stop_reason === "refusal" || !response.parsed_output) {
      throw new AppError("AI_REFUSED", 422, "A IA não consegue gerar este formulário");
    }
    const form = normalizeGeneratedForm(response.parsed_output, input.questions);
    const texts = [
      form.title,
      form.description,
      ...form.questions.flatMap((q) => [q.title, q.help ?? "", ...q.options]),
    ];
    if (form.title === "REFUSED" || form.questions.length === 0 || forbiddenContent(texts)) {
      throw new AppError("AI_REFUSED", 422, "Este pedido não pode virar formulário pago");
    }
    return form;
  },
};
