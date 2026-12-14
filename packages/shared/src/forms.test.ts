import { expect, test } from "bun:test";
import {
  AngolanBI,
  AngolanMobile,
  answerErrors,
  FormQuestion,
  formBudget,
  formRefund,
  maskBI,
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
    budget: 20000,
    reward: 200,
  };
  expect(PaidFormPublish.safeParse(form).success).toBe(true);
  expect(PaidFormPublish.safeParse({ ...form, reward: 100 }).success).toBe(false);
  expect(PaidFormPublish.safeParse({ ...form, budget: 100 }).success).toBe(false);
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
