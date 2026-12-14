import { describe, expect, test } from "bun:test";
import {
  AngolanBI,
  AngolanMobile,
  answerErrors,
  budgetFor,
  FormQuestion,
  formBudget,
  formMinReward,
  formRefund,
  maskBI,
  normalizeGeneratedForm,
  PaidFormPublish,
} from "./forms";

test("orçamento: 20 000 Kz a 200 Kz dá 85 respostas com taxa de 15%", () => {
  expect(formBudget(20000, 200)).toEqual({
    budget: 20000,
    fee: 3000,
    forResponses: 17000,
    maxResponses: 85,
    used: 17000,
    leftover: 0,
  });
  expect(formBudget(20000, 1000).maxResponses).toBe(17);
  expect(formBudget(20000, 150).maxResponses).toBe(0);
});

test("reembolso devolve o que não foi pago e a taxa correspondente", () => {
  const all = formRefund(20000, 1000, 17);
  expect(all.paid).toBe(17000);
  expect(all.fee).toBe(3000);
  expect(all.refund).toBe(0);
  const half = formRefund(20000, 1000, 10);
  expect(half.paid).toBe(10000);
  expect(half.refund).toBeGreaterThan(8000);
});

const choice = {
  id: "q1",
  type: "single_choice",
  title: "Onde compras?",
  options: ["Mercado", "Cantina"],
};

test("escolhas precisam de duas opções diferentes", () => {
  expect(FormQuestion.safeParse(choice).success).toBe(true);
  expect(FormQuestion.safeParse({ ...choice, options: ["Mercado"] }).success).toBe(false);
  expect(FormQuestion.safeParse({ ...choice, options: ["A", "a"] }).success).toBe(false);
});

test("publicar exige valor mínimo de 200 Kz e recusa pedidos de dinheiro", () => {
  const form = {
    id: "f1",
    title: "Hábitos de compra",
    questions: [choice],
    respondents: 85,
    budget: 20000,
    reward: 200,
  };
  expect(PaidFormPublish.safeParse(form).success).toBe(true);
  expect(PaidFormPublish.safeParse({ ...form, reward: 100 }).success).toBe(false);
  expect(PaidFormPublish.safeParse({ ...form, budget: 100 }).success).toBe(false);
  expect(PaidFormPublish.safeParse({ ...form, respondents: 86 }).success).toBe(false);
  const long = {
    ...form,
    questions: Array.from({ length: 21 }, (_, i) => ({ ...choice, id: `q${i}` })),
  };
  expect(PaidFormPublish.safeParse(long).success).toBe(false);
  expect(PaidFormPublish.safeParse({ ...long, reward: 500, respondents: 34 }).success).toBe(true);
  expect(
    PaidFormPublish.safeParse({ ...form, description: "Envia dinheiro para activar" }).success,
  ).toBe(false);
  expect(
    PaidFormPublish.safeParse({
      ...form,
      questions: [{ id: "q2", type: "short_text", title: "Qual é a tua palavra-passe?" }],
    }).success,
  ).toBe(false);
});

test("valida respostas por tipo", () => {
  const questions = [
    FormQuestion.parse(choice),
    FormQuestion.parse({ id: "q2", type: "number", title: "Quantos filhos?" }),
    FormQuestion.parse({ id: "q3", type: "short_text", title: "Nome do bairro", required: false }),
  ];
  expect(answerErrors(questions, { q1: "Mercado", q2: 2 })).toEqual({});
  expect(answerErrors(questions, { q1: "Outro", q2: "dois" })).toEqual({
    q1: "invalid",
    q2: "invalid",
  });
  expect(answerErrors(questions, {})).toEqual({ q1: "required", q2: "required" });
});

test("BI e telefone angolanos", () => {
  expect(AngolanBI.safeParse("001234567la041").success).toBe(true);
  expect(AngolanBI.safeParse("12345").success).toBe(false);
  expect(maskBI("001234567LA041")).toBe("001••••••LA041");
  expect(AngolanMobile.parse("+244 923 456 789")).toBe("923456789");
  expect(AngolanMobile.safeParse("823456789").success).toBe(false);
});

describe("tamanho, pessoas e IA", () => {
  test("mais de 20 perguntas: mínimo 500 Kz", () => {
    expect(formMinReward(20)).toBe(200);
    expect(formMinReward(21)).toBe(500);
  });

  test("orçamento a partir das pessoas paga exactamente essas pessoas", () => {
    for (const [people, reward] of [
      [20, 200],
      [85, 200],
      [37, 750],
      [1, 500],
    ] as const) {
      const budget = budgetFor(people, reward);
      expect(formBudget(budget, reward).maxResponses).toBeGreaterThanOrEqual(people);
      expect(formBudget(budget - 1, reward).maxResponses).toBeLessThan(people);
    }
    expect(budgetFor(20, 200)).toBe(4706);
  });

  test("normaliza o que a IA devolve", () => {
    const form = normalizeGeneratedForm({
      title: "  Mercado  ",
      description: "",
      questions: [
        {
          type: "single_choice",
          title: "Onde compras?",
          help: "",
          required: true,
          options: ["A", "a", "B", " "],
        },
        { type: "single_choice", title: "Só uma opção", help: "", required: true, options: ["X"] },
        { type: "yes_no", title: "Compras fiado?", help: "", required: false, options: ["sim"] },
      ],
    });
    expect(form.title).toBe("Mercado");
    expect(form.questions).toHaveLength(2);
    expect(form.questions[0]?.options).toEqual(["A", "B"]);
    expect(form.questions[1]?.options).toEqual([]);
  });
});

describe("voz e fotos", () => {
  const text = FormQuestion.parse({ id: "v1", type: "long_text", title: "Conta como foi" });
  const photo = FormQuestion.parse({ id: "p1", type: "photo", title: "Foto da banca" });
  test("resposta falada vale numa pergunta de texto", () => {
    expect(answerErrors([text], { v1: { voice: "file:///a.m4a", seconds: 12 } })).toEqual({});
    expect(answerErrors([text], { v1: { voice: "file:///a.m4a", seconds: 1 } })).toEqual({
      v1: "invalid",
    });
  });
  test("fotos: até 3, obrigatória exige pelo menos uma", () => {
    expect(answerErrors([photo], { p1: ["a.jpg"] })).toEqual({});
    expect(answerErrors([photo], { p1: [] })).toEqual({ p1: "required" });
    expect(answerErrors([photo], { p1: ["a", "b", "c", "d"] })).toEqual({ p1: "invalid" });
  });
});
