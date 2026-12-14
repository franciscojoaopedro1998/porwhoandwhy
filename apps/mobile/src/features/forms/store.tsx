import {
  autoApproveAt,
  budgetFor,
  type FormAnswer,
  type FormQuestion,
  formBudget,
  formMinReward,
  type QuestionType,
} from "@pww/shared";
import * as Crypto from "expo-crypto";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { storage } from "@/lib/storage";

/**
 * Formulários pagos (ADR 0013) em modo de demonstração: tudo fica no dispositivo.
 * Quando houver o módulo `forms` na API e a parte jurídica dos pagamentos estiver resolvida, troca-se aqui.
 */

const KEY = "pww.mobile.forms.v1";

export type FormStatus = "draft" | "published" | "closed";
export type ResponseStatus = "pending" | "approved" | "rejected";

export type PaidForm = {
  id: string;
  code: string;
  title: string;
  description: string;
  questions: FormQuestion[];
  /** Quantas pessoas quem cria quer que respondam (o orçamento sai daqui). */
  respondents: number;
  budget: number;
  reward: number;
  status: FormStatus;
  owner: "me" | "other";
  ownerName: string;
  createdAt: string;
  publishedAt?: string;
  closedAt?: string;
  /** Partilha dos resultados: quem tiver o código de 6 dígitos vê as respostas aprovadas, sem nomes. */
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

/** Progresso de quem está a responder: se sair da app, continua onde parou. */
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

const now = () => new Date().toISOString();
/** 6 dígitos aleatórios do gerador criptográfico (não Math.random). */
const accessCode = () => {
  const bytes = Crypto.getRandomBytes(4);
  const n =
    ((bytes[0] ?? 0) << 24) | ((bytes[1] ?? 0) << 16) | ((bytes[2] ?? 0) << 8) | (bytes[3] ?? 0);
  return String((n >>> 0) % 1_000_000).padStart(6, "0");
};
const shortCode = () => Crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();

export const newQuestion = (type: QuestionType): FormQuestion => ({
  id: Crypto.randomUUID().slice(0, 8),
  type,
  title: "",
  required: true,
  options: type === "single_choice" || type === "multi_choice" ? ["", ""] : [],
});

/** Formulários de outras organizações para quem responde (demonstração). */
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

const DEMO_RESPONDENTS = [
  "Membro PWW·4F21",
  "Membro PWW·9A07",
  "Membro PWW·C3B8",
  "Membro PWW·71E2",
];

/** Respostas fictícias para quem publica poder experimentar a revisão em modo de demonstração. */
function demoResponsesFor(form: PaidForm): FormResponse[] {
  return DEMO_RESPONDENTS.slice(0, 3).map((respondent, index) => ({
    id: Crypto.randomUUID(),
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

/** Sem decisão em 72 h, a resposta é aprovada (ADR 0013, ponto 3.3). */
function applyAutoApprove(responses: FormResponse[]): FormResponse[] {
  const t = Date.now();
  return responses.map((r) =>
    r.status === "pending" && new Date(autoApproveAt(r.submittedAt)).getTime() <= t
      ? { ...r, status: "approved", decidedAt: autoApproveAt(r.submittedAt), reason: "auto" }
      : r,
  );
}

function parse(raw: string | null): State {
  const empty: State = { forms: [], responses: [], identity: {}, progress: {} };
  if (!raw) return empty;
  try {
    const value = JSON.parse(raw) as Partial<State>;
    return {
      forms: Array.isArray(value.forms)
        ? value.forms.map((f) => ({
            ...f,
            respondents: f.respondents || formBudget(f.budget, f.reward).maxResponses || 20,
          }))
        : [],
      responses: Array.isArray(value.responses) ? value.responses : [],
      identity: value.identity && typeof value.identity === "object" ? value.identity : {},
      progress: value.progress && typeof value.progress === "object" ? value.progress : {},
    };
  } catch {
    return empty;
  }
}

type Value = {
  ready: boolean;
  forms: PaidForm[];
  responses: FormResponse[];
  identity: Identity;
  verified: boolean;
  saveDraft: (
    form: Partial<Pick<PaidForm, "title" | "description" | "questions" | "respondents" | "reward">>,
    id?: string,
  ) => string;
  /** Publica para N pessoas a X Kz cada; o orçamento (com a taxa) é calculado aqui. */
  publish: (id: string, respondents: number, reward: number) => void;
  /** Liga (com código novo) ou desliga a partilha dos resultados. Só para formulários fechados. */
  setShare: (id: string, on: boolean) => void;
  findByCode: (code: string) => PaidForm | undefined;
  progressOf: (formId: string) => FillProgress | undefined;
  saveProgress: (formId: string, progress: Omit<FillProgress, "updatedAt">) => void;
  clearProgress: (formId: string) => void;
  close: (id: string) => void;
  removeForm: (id: string) => void;
  decide: (responseId: string, status: "approved" | "rejected", reason?: string) => void;
  submit: (formId: string, answers: Record<string, FormAnswer>, seconds: number) => void;
  verifyPhone: (phone: string) => void;
  verifyBI: (masked: string) => void;
  getForm: (id: string) => PaidForm | undefined;
  responsesOf: (formId: string) => FormResponse[];
  myResponseTo: (formId: string) => FormResponse | undefined;
  spotsLeft: (form: PaidForm) => number;
};

const Context = createContext<Value | null>(null);

export function FormsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({
    forms: [],
    responses: [],
    identity: {},
    progress: {},
  });
  const [ready, setReady] = useState(false);
  const current = useRef(state);
  const loaded = useRef(false);

  useEffect(() => {
    void storage.get(KEY).then((raw) => {
      const stored = parse(raw);
      const next = { ...stored, responses: applyAutoApprove(stored.responses) };
      loaded.current = true;
      current.current = next;
      setState(next);
      setReady(true);
    });
  }, []);

  const commit = useCallback((change: (prev: State) => State) => {
    if (!loaded.current) return;
    const next = change(current.current);
    current.current = next;
    setState(next);
    void storage.set(KEY, JSON.stringify(next));
  }, []);

  const forms = useMemo(
    () => [...state.forms, ...SEED_FORMS.filter((s) => !state.forms.some((f) => f.id === s.id))],
    [state.forms],
  );

  const getForm = useCallback((id: string) => forms.find((f) => f.id === id), [forms]);
  const responsesOf = useCallback(
    (formId: string) => state.responses.filter((r) => r.formId === formId && !r.mine),
    [state.responses],
  );
  const myResponseTo = useCallback(
    (formId: string) => state.responses.find((r) => r.formId === formId && r.mine),
    [state.responses],
  );
  const spotsLeft = useCallback(
    (form: PaidForm) => {
      const max = Math.min(
        form.respondents || Number.POSITIVE_INFINITY,
        formBudget(form.budget, form.reward).maxResponses,
      );
      const taken = state.responses.filter(
        (r) => r.formId === form.id && r.status !== "rejected",
      ).length;
      return Math.max(0, max - taken);
    },
    [state.responses],
  );

  const value = useMemo<Value>(
    () => ({
      ready,
      forms,
      responses: state.responses,
      identity: state.identity,
      verified: Boolean(state.identity.phoneVerifiedAt && state.identity.biVerifiedAt),
      getForm,
      responsesOf,
      myResponseTo,
      spotsLeft,
      saveDraft: (input, id) => {
        const formId = id ?? Crypto.randomUUID();
        commit((prev) => {
          const existing = prev.forms.find((f) => f.id === formId);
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
      },
      publish: (id, respondents, reward) =>
        commit((prev) => {
          const form = prev.forms.find((f) => f.id === id);
          if (!form) return prev;
          const published: PaidForm = {
            ...form,
            respondents,
            budget: budgetFor(respondents, reward),
            reward,
            status: "published",
            publishedAt: now(),
          };
          return {
            ...prev,
            forms: prev.forms.map((f) => (f.id === id ? published : f)),
            responses: [...demoResponsesFor(published), ...prev.responses],
          };
        }),
      close: (id) =>
        commit((prev) => ({
          ...prev,
          forms: prev.forms.map((f) =>
            f.id === id ? { ...f, status: "closed", closedAt: now() } : f,
          ),
        })),
      removeForm: (id) =>
        commit((prev) => ({
          ...prev,
          forms: prev.forms.filter((f) => !(f.id === id && f.status === "draft")),
        })),
      decide: (responseId, status, reason) =>
        commit((prev) => ({
          ...prev,
          responses: prev.responses.map((r) =>
            r.id === responseId && r.status === "pending"
              ? { ...r, status, reason, decidedAt: now() }
              : r,
          ),
        })),
      setShare: (id, on) =>
        commit((prev) => ({
          ...prev,
          forms: prev.forms.map((f) =>
            f.id === id && f.status === "closed"
              ? { ...f, share: on ? { code: accessCode(), enabledAt: now() } : null }
              : f,
          ),
        })),
      findByCode: (code) => {
        const clean = code.trim().toUpperCase();
        return forms.find((f) => f.code === clean);
      },
      progressOf: (formId) => state.progress[formId],
      saveProgress: (formId, progress) =>
        commit((prev) => ({
          ...prev,
          progress: { ...prev.progress, [formId]: { ...progress, updatedAt: now() } },
        })),
      clearProgress: (formId) =>
        commit((prev) => {
          const { [formId]: _removed, ...progress } = prev.progress;
          return { ...prev, progress };
        }),
      submit: (formId, answers, seconds) =>
        commit((prev) =>
          prev.responses.some((r) => r.formId === formId && r.mine)
            ? prev
            : {
                ...prev,
                progress: Object.fromEntries(
                  Object.entries(prev.progress).filter(([key]) => key !== formId),
                ),
                responses: [
                  {
                    id: Crypto.randomUUID(),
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
              },
        ),
      verifyPhone: (phone) =>
        commit((prev) => ({
          ...prev,
          identity: { ...prev.identity, phone, phoneVerifiedAt: now() },
        })),
      verifyBI: (masked) =>
        commit((prev) => ({
          ...prev,
          identity: { ...prev.identity, biMasked: masked, biVerifiedAt: now() },
        })),
    }),
    [ready, forms, state, getForm, responsesOf, myResponseTo, spotsLeft, commit],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useForms() {
  const value = useContext(Context);
  if (!value) throw new Error("useForms deve ser usado dentro de FormsProvider");
  return value;
}
