import {
  autoApproveAt,
  budgetFor,
  type FormAnswer,
  type FormQuestion,
  formBudget,
  formMinReward,
  type QuestionType,
} from "@pww/shared";
import { useMemo } from "react";
import { createLocalStore, useLocalStore } from "./local-store";

/**
 * Formulários pagos (ADR 0013) em modo de demonstração: tudo fica no browser.
 * Mesmo modelo e mesmas regras (`@pww/shared`) que a app móvel. Quando houver o módulo `forms` na API,
 * a troca faz-se aqui, sem mexer nos ecrãs.
 */
export type FormStatus = "draft" | "published" | "closed";
export type ResponseStatus = "pending" | "approved" | "rejected";

export type PaidForm = {
  id: string;
  code: string;
  title: string;
  description: string;
  questions: FormQuestion[];
  respondents: number;
  budget: number;
  reward: number;
  status: FormStatus;
  owner: "me" | "other";
  ownerName: string;
  createdAt: string;
  publishedAt?: string;
  closedAt?: string;
  share?: { code: string; enabledAt: string } | null;
};

export type FormResponse = {
  id: string;
  formId: string;
  respondent: string;
  answers: Record<string, FormAnswer>;
  submittedAt: string;
  seconds: number;
  status: ResponseStatus;
  reason?: string;
  decidedAt?: string;
  mine: boolean;
};

export type Identity = {
  phone?: string;
  phoneVerifiedAt?: string;
  biMasked?: string;
  biVerifiedAt?: string;
};

export type FillProgress = {
  answers: Record<string, FormAnswer>;
  step: number;
  startedAt: number;
  updatedAt: string;
};

type State = {
  forms: PaidForm[];
  responses: FormResponse[];
  identity: Identity;
  progress: Record<string, FillProgress>;
};

const store = createLocalStore<State>("pww-demo-forms-v1", {
  forms: [],
  responses: [],
  identity: {},
  progress: {},
});

const now = () => new Date().toISOString();
const shortCode = () => crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
/** 6 dígitos do gerador criptográfico do browser (não Math.random). */
const accessCode = () =>
  String((crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) % 1_000_000).padStart(6, "0");

export const newQuestion = (type: QuestionType = "short_text"): FormQuestion => ({
  id: crypto.randomUUID().slice(0, 8),
  type,
  title: "",
  required: true,
  options: type === "single_choice" || type === "multi_choice" ? ["", ""] : [],
});

/** Formulários de outras organizações, para quem responde (demonstração). Iguais aos da app móvel. */
const SEED_FORMS: PaidForm[] = [
  {
    id: "seed-mercados",
    code: "MERC2612",
    title: "Onde compras comida no teu bairro?",
    description: "Estudo de uma cooperativa de hortícolas para decidir onde vender em Luanda.",
    questions: [
      {
        id: "s1",
        type: "single_choice",
        title: "Onde compras mais vezes hortícolas?",
        required: true,
        options: ["Mercado", "Cantina", "Zungueira", "Supermercado"],
      },
      {
        id: "s2",
        type: "multi_choice",
        title: "O que mais te importa ao comprar?",
        required: true,
        options: ["Preço", "Frescura", "Perto de casa", "Pagar com Multicaixa Express"],
      },
      {
        id: "s3",
        type: "number",
        title: "Quanto gastas por semana em hortícolas (Kz)?",
        required: true,
        options: [],
      },
      {
        id: "s4",
        type: "yes_no",
        title: "Comprarias directamente a um produtor verificado?",
        required: true,
        options: [],
      },
      { id: "s5", type: "short_text", title: "Em que bairro vives?", required: false, options: [] },
    ],
    respondents: 102,
    budget: 60000,
    reward: 500,
    status: "published",
    owner: "other",
    ownerName: "Cooperativa Horta Viva",
    createdAt: "2026-12-10T08:00:00Z",
    publishedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "seed-transporte",
    code: "TRAN2612",
    title: "Como escoas a tua produção?",
    description: "Para produtores: perceber o que falta no transporte até ao mercado.",
    questions: [
      {
        id: "t1",
        type: "single_choice",
        title: "Como levas a produção ao comprador?",
        required: true,
        options: [
          "Camião alugado",
          "Carrinha própria",
          "O comprador vem buscar",
          "Não consigo levar",
        ],
      },
      {
        id: "t2",
        type: "long_text",
        title: "Qual foi a última vez que perdeste produção? Conta.",
        required: false,
        options: [],
      },
      {
        id: "t3",
        type: "yes_no",
        title: "Pagarias por transporte partilhado com outros produtores?",
        required: true,
        options: [],
      },
    ],
    respondents: 25,
    budget: 30000,
    reward: 1000,
    status: "published",
    owner: "other",
    ownerName: "Agro-indústria (piloto)",
    createdAt: "2026-12-08T08:00:00Z",
    publishedAt: "2026-12-08T09:00:00Z",
  },
];

const DEMO_RESPONDENTS = ["Membro PWW·4F21", "Membro PWW·9A07", "Membro PWW·C3B8"];

/** Respostas fictícias para quem publica poder experimentar a revisão. A 3.ª é rápida demais e vazia. */
function demoResponsesFor(form: PaidForm): FormResponse[] {
  return DEMO_RESPONDENTS.map((respondent, index) => ({
    id: crypto.randomUUID(),
    formId: form.id,
    respondent,
    answers: Object.fromEntries(
      form.questions.map((q) => [
        q.id,
        q.type === "number"
          ? 1500 * (index + 1)
          : q.type === "yes_no"
            ? index % 2 === 0
            : q.type === "single_choice"
              ? (q.options[index % q.options.length] ?? null)
              : q.type === "multi_choice"
                ? q.options.slice(0, index + 1)
                : q.type === "photo"
                  ? []
                  : index === 2
                    ? "asdf"
                    : "Resposta de demonstração",
      ]),
    ),
    submittedAt: new Date(Date.now() - (index + 1) * 5 * 3_600_000).toISOString(),
    seconds: index === 2 ? 9 : 90 + index * 40,
    status: "pending" as const,
    mine: false,
  }));
}

/** Sem decisão em 72 h, a resposta é aprovada (ADR 0013). Aplicado ao ler. */
function withAutoApprove(responses: FormResponse[]): FormResponse[] {
  const t = Date.now();
  let changed = false;
  const next = responses.map((r) => {
    if (r.status === "pending" && new Date(autoApproveAt(r.submittedAt)).getTime() <= t) {
      changed = true;
      return {
        ...r,
        status: "approved" as const,
        decidedAt: autoApproveAt(r.submittedAt),
        reason: "auto",
      };
    }
    return r;
  });
  return changed ? next : responses;
}

// ── Leitura ────────────────────────────────────────────────────────────────

export function usePaidForms() {
  const state = useLocalStore(store);
  return useMemo(() => {
    const responses = withAutoApprove(state.responses);
    const forms = [
      ...state.forms,
      ...SEED_FORMS.filter((s) => !state.forms.some((f) => f.id === s.id)),
    ];
    const taken = (form: PaidForm) =>
      responses.filter((r) => r.formId === form.id && r.status !== "rejected").length;
    return {
      forms,
      responses,
      identity: state.identity,
      verified: Boolean(state.identity.phoneVerifiedAt && state.identity.biVerifiedAt),
      progress: state.progress,
      getForm: (id: string) => forms.find((f) => f.id === id),
      findByCode: (code: string) => forms.find((f) => f.code === code.trim().toUpperCase()),
      responsesOf: (formId: string) => responses.filter((r) => r.formId === formId && !r.mine),
      myResponseTo: (formId: string) => responses.find((r) => r.formId === formId && r.mine),
      spotsLeft: (form: PaidForm) => {
        const max = Math.min(
          form.respondents || Number.POSITIVE_INFINITY,
          formBudget(form.budget, form.reward).maxResponses,
        );
        return Math.max(0, max - taken(form));
      },
    };
  }, [state]);
}

// ── Acções ─────────────────────────────────────────────────────────────────

const update = (change: (prev: State) => State) => store.set((prev) => change(prev));
const mapForm = (id: string, change: (form: PaidForm) => PaidForm) =>
  update((prev) => ({ ...prev, forms: prev.forms.map((f) => (f.id === id ? change(f) : f)) }));

export function saveFormDraft(
  input: Partial<Pick<PaidForm, "title" | "description" | "questions" | "respondents" | "reward">>,
  id?: string,
): string {
  const formId = id ?? crypto.randomUUID();
  update((prev) => {
    const existing = prev.forms.find((f) => f.id === formId);
    if (existing && existing.status !== "draft") return prev;
    const forms = existing
      ? prev.forms.map((f) => (f.id === formId ? { ...f, ...input } : f))
      : [
          {
            title: "",
            description: "",
            questions: [],
            respondents: 20,
            ...input,
            reward: input.reward ?? formMinReward(input.questions?.length ?? 0),
            id: formId,
            code: shortCode(),
            budget: 0,
            status: "draft" as const,
            owner: "me" as const,
            ownerName: "",
            createdAt: now(),
          },
          ...prev.forms,
        ];
    return { ...prev, forms };
  });
  return formId;
}

/** Publica para N pessoas a X Kz cada; o orçamento (com a taxa) é calculado aqui. */
export function publishForm(id: string, respondents: number, reward: number) {
  update((prev) => {
    const form = prev.forms.find((f) => f.id === id);
    if (form?.status !== "draft") return prev;
    const published: PaidForm = {
      ...form,
      respondents,
      reward,
      budget: budgetFor(respondents, reward),
      status: "published",
      publishedAt: now(),
    };
    return {
      ...prev,
      forms: prev.forms.map((f) => (f.id === id ? published : f)),
      responses: [...demoResponsesFor(published), ...prev.responses],
    };
  });
}

export const closeForm = (id: string) =>
  mapForm(id, (f) => (f.status === "published" ? { ...f, status: "closed", closedAt: now() } : f));

export const removeFormDraft = (id: string) =>
  update((prev) => ({
    ...prev,
    forms: prev.forms.filter((f) => !(f.id === id && f.status === "draft")),
  }));

/** Liga (com código novo) ou desliga a partilha dos resultados. Só para formulários fechados. */
export const setFormShare = (id: string, on: boolean) =>
  mapForm(id, (f) =>
    f.status === "closed"
      ? { ...f, share: on ? { code: accessCode(), enabledAt: now() } : null }
      : f,
  );

export const decideResponse = (
  responseId: string,
  status: "approved" | "rejected",
  reason?: string,
) =>
  update((prev) => ({
    ...prev,
    responses: withAutoApprove(prev.responses).map((r) =>
      r.id === responseId && r.status === "pending"
        ? { ...r, status, reason, decidedAt: now() }
        : r,
    ),
  }));

export const saveFillProgress = (formId: string, progress: Omit<FillProgress, "updatedAt">) =>
  update((prev) => ({
    ...prev,
    progress: { ...prev.progress, [formId]: { ...progress, updatedAt: now() } },
  }));

export const clearFillProgress = (formId: string) =>
  update((prev) => {
    const { [formId]: _removed, ...progress } = prev.progress;
    return { ...prev, progress };
  });

export function submitResponse(
  formId: string,
  answers: Record<string, FormAnswer>,
  seconds: number,
) {
  update((prev) => {
    if (prev.responses.some((r) => r.formId === formId && r.mine)) return prev;
    const { [formId]: _done, ...progress } = prev.progress;
    return {
      ...prev,
      progress,
      responses: [
        {
          id: crypto.randomUUID(),
          formId,
          respondent: "me",
          answers,
          submittedAt: now(),
          seconds,
          status: "pending",
          mine: true,
        },
        ...prev.responses,
      ],
    };
  });
}

export const verifyPhone = (phone: string) =>
  update((prev) => ({ ...prev, identity: { ...prev.identity, phone, phoneVerifiedAt: now() } }));

export const verifyBI = (masked: string) =>
  update((prev) => ({
    ...prev,
    identity: { ...prev.identity, biMasked: masked, biVerifiedAt: now() },
  }));
