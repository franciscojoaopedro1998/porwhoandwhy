import { z } from "zod";

/** Papéis na rede (secção 8 do documento-base). */
export const MEMBER_ROLES = [
  "member",
  "explorer",
  "field_researcher",
  "organization",
  "partner",
  "operations",
] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export const MEMBER_STATUSES = ["pending", "active", "suspended", "revoked"] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

/** ISO 3166-1 alpha-3 (ANG = Angola). Suporta outros países no futuro. */
export const CountryCode = z.string().regex(/^[A-Z]{3}$/);

const MEMBER_REF = /^PWW-([A-Z]{3})-(\d{6})$/;

/** Identificador público do membro: PWW-ANG-000128. */
export function formatMemberRef(country: string, sequence: number): string {
  if (!/^[A-Z]{3}$/.test(country)) throw new Error(`Código de país inválido: ${country}`);
  if (!Number.isInteger(sequence) || sequence < 1 || sequence > 999_999) {
    throw new Error(`Sequência fora do intervalo: ${sequence}`);
  }
  return `PWW-${country}-${String(sequence).padStart(6, "0")}`;
}

export function parseMemberRef(ref: string): { country: string; sequence: number } | null {
  const match = MEMBER_REF.exec(ref);
  if (!match?.[1] || !match[2]) return null;
  return { country: match[1], sequence: Number(match[2]) };
}

export const MemberRef = z.string().regex(MEMBER_REF, "Formato esperado: PWW-ANG-000128");
