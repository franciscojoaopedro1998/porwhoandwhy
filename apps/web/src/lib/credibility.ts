import type { Profile } from "#/features/profiles";

/**
 * Índice de credibilidade (0–100) — TRANSPARENTE: cada parcela é mostrada no perfil com o seu peso.
 * Baseia-se só em factos da plataforma (verificações da equipa, vendas aceites, missões concluídas,
 * avaliações de compradores, antiguidade). Não é uma garantia de verdade — é um histórico.
 *
 *  Verificação 35 · Avaliações 25 · Vendas 15 · Missões 15 · Antiguidade 10
 */
export type CredibilityPart = {
  key: "verification" | "ratings" | "sales" | "missions" | "seniority";
  weight: number;
  value: number;
};

export const ratingAverage = (p: Profile) =>
  p.reviews.length ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length : 0;

export function credibility(p: Profile, now = Date.now()) {
  const months = (now - new Date(p.since).getTime()) / (30 * 86_400_000);
  const avg = ratingAverage(p);
  // Poucas avaliações pesam menos (confiança cresce até 10 avaliações).
  const ratingConfidence = Math.min(1, p.reviews.length / 10);
  const parts: CredibilityPart[] = [
    {
      key: "verification",
      weight: 35,
      value: p.stats.published ? p.stats.verified / p.stats.published : 0,
    },
    {
      key: "ratings",
      weight: 25,
      value: avg ? ((avg - 1) / 4) * (0.5 + 0.5 * ratingConfidence) : 0,
    },
    { key: "sales", weight: 15, value: Math.min(1, p.stats.sold / 30) },
    { key: "missions", weight: 15, value: Math.min(1, p.stats.missionsCompleted / 10) },
    { key: "seniority", weight: 10, value: Math.min(1, Math.max(0, months) / 24) },
  ];
  const score = Math.round(parts.reduce((sum, part) => sum + part.weight * part.value, 0));
  const level =
    score >= 85 ? "reference" : score >= 70 ? "trusted" : score >= 50 ? "growing" : "new";
  return { score, level, parts } as const;
}
