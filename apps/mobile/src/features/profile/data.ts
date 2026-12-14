import type { MemberRole } from "@pww/shared";

export type MemberCredential = {
  id: string;
  mission: string;
  role: string;
  organizer: string;
  validUntil: string;
  status: "active" | "expired";
  permissions: string[];
};

export type Member = {
  ref: string;
  fullName: string;
  publicName: string;
  role: MemberRole;
  country: string;
  since: string;
  skills: string[];
  credentials: MemberCredential[];
};

/** Membro de demonstração (dados fictícios). */
export const demoMember: Member = {
  ref: "PWW-ANG-000128",
  fullName: "Nzinga Domingos",
  publicName: "Nzinga D.",
  role: "explorer",
  country: "Angola",
  since: "2026-03-14T09:00:00Z",
  skills: ["Pesquisa de mercado", "Entrevistas", "Fotografia de campo", "Agricultura"],
  credentials: [
    {
      id: "cred-1",
      mission: "Business Opportunity Mapping · Feira empresarial de Luanda",
      role: "Explorer de campo",
      organizer: "Associação Empresarial (demo)",
      validUntil: "2027-01-31T23:59:00Z",
      status: "active",
      permissions: ["Recolha de contactos com autorização", "Registo fotográfico de stands"],
    },
    {
      id: "cred-2",
      mission: "Inquérito de preços · Mercado do Kikolo",
      role: "Inquiridor",
      organizer: "Observatório de Preços (demo)",
      validUntil: "2026-09-30T23:59:00Z",
      status: "expired",
      permissions: ["Inquérito presencial", "Registo de preços por produto"],
    },
  ],
};
