/**
 * Termos de Utilização e Política de Privacidade — RASCUNHO para revisão jurídica.
 * Base: documento-base do produto (regras, segurança, modelo de negócio) e a Lei n.º 22/11 de Protecção de Dados
 * Pessoais de Angola. Antes de publicar: validar com assessoria jurídica e com a Agência de Protecção de Dados.
 * A versão (data) está em `features/account.ts` → LEGAL_VERSIONS; mudar o texto exige nova versão e nova aceitação.
 */
export type LegalSection = { id: string; title: string; body: string[] };
export type LegalDoc = { title: string; intro: string; sections: LegalSection[] };

const pt: Record<"terms" | "privacy", LegalDoc> = {
  terms: {
    title: "Termos de Utilização",
    intro:
      "Estes termos regulam a utilização da POR WHO? & WHY? — Discovery Intelligence Network. Ao criar conta, aceitas estas regras. Escrevemo-las em linguagem simples; se algo não estiver claro, pergunta-nos.",
    sections: [
      {
        id: "servico",
        title: "1. O que é a plataforma",
        body: [
          "A POR WHO? & WHY? é uma rede de descoberta e investigação que liga pessoas que descobrem oportunidades a quem precisa dessa informação.",
          "Não é um marketplace de freelancers nem uma rede social: o centro são descobertas documentadas e verificadas.",
        ],
      },
      {
        id: "conta",
        title: "2. A tua conta",
        body: [
          "Tens de dar informação verdadeira e manter a tua palavra-passe em segurança.",
          "A conta é pessoal. O identificador de membro (ex.: PWW-ANG-000128) não pode ser cedido.",
          "Ser membro não te autoriza a representar a plataforma nem organizações; para isso existem credenciais de missão temporárias.",
        ],
      },
      {
        id: "participacao",
        title: "3. Participação gratuita",
        body: [
          "Criar conta, publicar descobertas e candidatar-te a missões é gratuito.",
          "Nunca pedimos pagamento para acederes a missões. Desconfia de quem o fizer em nosso nome.",
        ],
      },
      {
        id: "descobertas",
        title: "4. Descobertas e evidências",
        body: [
          "Publicas apenas informação que recolheste de forma lícita e com as autorizações necessárias.",
          "As evidências (fotografias, documentos, gravações) devem ser autênticas. Manipular evidências leva à suspensão da conta.",
          "A verificação é feita pela equipa segundo métodos publicados. Uma descoberta verificada indica o que foi confirmado, por quem e quando — não é uma garantia absoluta.",
        ],
      },
      {
        id: "dados-pessoais",
        title: "5. Contactos e dados de terceiros",
        body: [
          "Só partilhas contactos de pessoas que autorizaram expressamente essa partilha.",
          "Entrevistas e gravações exigem consentimento informado de quem participa.",
        ],
      },
      {
        id: "acesso-pago",
        title: "6. Acesso pago aos dados",
        body: [
          "O resumo e a verificação de cada descoberta são públicos. Os dados completos podem exigir desbloqueio individual ou um plano.",
          "O preço é mostrado antes do pagamento. O acesso desbloqueado é para uso do comprador e não pode ser revendido.",
          "As condições de remuneração dos autores e das missões são definidas e comunicadas antes da execução. Não prometemos rendimento garantido.",
        ],
      },
      {
        id: "missoes",
        title: "7. Missões",
        body: [
          "Cada missão indica objectivo, região, prazo, orçamento, critérios de aceitação e evidências exigidas.",
          "A remuneração depende da aceitação dos resultados segundo esses critérios.",
        ],
      },
      {
        id: "ia",
        title: "8. Assistente de IA",
        body: [
          "O assistente ajuda a preparar pesquisas e organizar evidências. Identifica hipóteses e não inventa fontes.",
          "As decisões importantes exigem sempre confirmação humana.",
        ],
      },
      {
        id: "conduta",
        title: "9. Conduta proibida",
        body: [
          "Publicar informação falsa, enganosa ou obtida ilegalmente.",
          "Assédio, discriminação, fraude ou tentativa de manipular verificações, avaliações ou o índice de credibilidade.",
          "Usar a plataforma para fins não relacionados com descoberta, investigação e criação de valor.",
        ],
      },
      {
        id: "suspensao",
        title: "10. Suspensão, denúncias e contestação",
        body: [
          "Podemos suspender conteúdos ou contas que violem estes termos. Tens sempre direito a contestar a decisão.",
          "Qualquer pessoa pode denunciar uma publicação; a equipa revê todas as denúncias.",
        ],
      },
      {
        id: "eliminacao",
        title: "11. Eliminação de conta",
        body: [
          "Podes pedir a eliminação da conta a qualquer momento nas Definições. A conta é desactivada de imediato e eliminada definitivamente após 30 dias, salvo se cancelares.",
          "Registos com obrigação legal de conservação (por exemplo, pagamentos) são anonimizados e mantidos apenas pelo prazo exigido.",
        ],
      },
      {
        id: "alteracoes",
        title: "12. Alterações e lei aplicável",
        body: [
          "Quando estes termos mudarem, avisamos e pedimos nova aceitação.",
          "Aplica-se a lei da República de Angola.",
        ],
      },
    ],
  },
  privacy: {
    title: "Política de Privacidade",
    intro:
      "Explicamos que dados recolhemos, porquê, durante quanto tempo e quais são os teus direitos, nos termos da Lei n.º 22/11 de Protecção de Dados Pessoais de Angola.",
    sections: [
      {
        id: "responsavel",
        title: "1. Responsável pelo tratamento",
        body: [
          "POR WHO? & WHY? (entidade a identificar antes do lançamento), com sede em Angola.",
          "Contacto para privacidade: a publicar antes do lançamento.",
        ],
      },
      {
        id: "dados",
        title: "2. Que dados recolhemos",
        body: [
          "Conta: nome, e-mail, país, palavra-passe (guardada cifrada) ou o identificador do fornecedor de login (Google, Apple, TikTok).",
          "Perfil: nome público, fotografia (se a mostrares), biografia, competências, interesses.",
          "Actividade: descobertas, evidências, missões, avaliações, desbloqueios e pagamentos.",
          "Técnicos: endereço IP (guardado como hash), tipo de dispositivo e registos de segurança.",
        ],
      },
      {
        id: "finalidades",
        title: "3. Para que os usamos",
        body: [
          "Prestar o serviço: conta, publicação, verificação, missões e pagamentos.",
          "Segurança e prevenção de fraude, incluindo a protecção das evidências.",
          "Personalizar o feed com base nos interesses que escolheste.",
          "Cumprir obrigações legais (por exemplo, contabilidade).",
        ],
      },
      {
        id: "fundamentos",
        title: "4. Fundamentos legais",
        body: [
          "Execução do contrato (estes termos), consentimento (por exemplo, perfil público e comunicações), interesse legítimo (segurança) e obrigação legal.",
        ],
      },
      {
        id: "publico",
        title: "5. O que é público",
        body: [
          "O teu perfil público mostra apenas o que escolheres nas Definições (nome, província, valor arrecadado…).",
          "A página de verificação do cartão de membro mostra só identificador, nome público, estado e credenciais activas. Nunca mostra contactos nem histórico.",
          "A localização é da descoberta — nunca rastreamos a tua localização pessoal.",
        ],
      },
      {
        id: "partilha",
        title: "6. Com quem partilhamos",
        body: [
          "Compradores de dados recebem apenas contactos de terceiros que autorizaram a partilha.",
          "Prestadores de serviços (alojamento, armazenamento, pagamentos, e-mail) que tratam dados por nossa conta e sob contrato.",
          "Não vendemos dados pessoais.",
        ],
      },
      {
        id: "transferencias",
        title: "7. Transferências internacionais",
        body: [
          "Se algum prestador tratar dados fora de Angola, garantimos protecção adequada nos termos da lei e da autorização da autoridade competente.",
        ],
      },
      {
        id: "conservacao",
        title: "8. Durante quanto tempo",
        body: [
          "Enquanto a conta estiver activa. Após eliminação, os dados são apagados em 30 dias, excepto os que a lei obriga a conservar (anonimizados sempre que possível).",
        ],
      },
      {
        id: "direitos",
        title: "9. Os teus direitos",
        body: [
          "Acesso, rectificação, eliminação, oposição e portabilidade dos teus dados.",
          "Podes exportar os teus dados e pedir a eliminação da conta nas Definições.",
          "Podes retirar o consentimento a qualquer momento, sem afectar o tratamento já feito.",
          "Podes apresentar reclamação à Agência de Protecção de Dados.",
        ],
      },
      {
        id: "seguranca",
        title: "10. Segurança",
        body: [
          "Cifra em trânsito, controlo de acesso por função, registo de operações sensíveis e evidências em armazenamento privado com acesso temporário.",
        ],
      },
      {
        id: "menores",
        title: "11. Menores",
        body: ["A plataforma destina-se a maiores de 18 anos."],
      },
      {
        id: "alteracoes",
        title: "12. Alterações",
        body: [
          "Avisamos sempre que esta política mudar; alterações relevantes pedem nova aceitação.",
        ],
      },
    ],
  },
};

const en: Record<"terms" | "privacy", LegalDoc> = {
  terms: {
    title: "Terms of Use",
    intro:
      "These terms govern the use of POR WHO? & WHY? — Discovery Intelligence Network. By creating an account you accept these rules. We wrote them in plain language; if anything is unclear, ask us.",
    sections: [
      {
        id: "servico",
        title: "1. What the platform is",
        body: [
          "POR WHO? & WHY? is a discovery and research network that connects people who discover opportunities with those who need that information.",
          "It is not a freelance marketplace or a social network: the focus is documented, verified discoveries.",
        ],
      },
      {
        id: "conta",
        title: "2. Your account",
        body: [
          "You must provide truthful information and keep your password safe.",
          "The account is personal. The member identifier (e.g. PWW-ANG-000128) cannot be transferred.",
          "Being a member does not authorise you to represent the platform or organisations; temporary mission credentials exist for that.",
        ],
      },
      {
        id: "participacao",
        title: "3. Free participation",
        body: [
          "Creating an account, publishing discoveries and applying to missions is free.",
          "We never ask for payment to access missions. Be wary of anyone who does so on our behalf.",
        ],
      },
      {
        id: "descobertas",
        title: "4. Discoveries and evidence",
        body: [
          "Only publish information you collected lawfully and with the necessary permissions.",
          "Evidence (photos, documents, recordings) must be authentic. Tampering with evidence leads to account suspension.",
          "Verification is done by the team using published methods. A verified discovery states what was confirmed, by whom and when — it is not an absolute guarantee.",
        ],
      },
      {
        id: "dados-pessoais",
        title: "5. Contacts and third-party data",
        body: [
          "Only share contacts of people who expressly authorised it.",
          "Interviews and recordings require informed consent from participants.",
        ],
      },
      {
        id: "acesso-pago",
        title: "6. Paid access to data",
        body: [
          "The summary and verification of each discovery are public. Full data may require an individual unlock or a plan.",
          "The price is shown before payment. Unlocked access is for the buyer's use and may not be resold.",
          "Payment terms for authors and missions are defined and communicated before execution. We do not promise guaranteed income.",
        ],
      },
      {
        id: "missoes",
        title: "7. Missions",
        body: [
          "Each mission states its goal, region, deadline, budget, acceptance criteria and required evidence.",
          "Payment depends on results being accepted according to those criteria.",
        ],
      },
      {
        id: "ia",
        title: "8. AI assistant",
        body: [
          "The assistant helps prepare research and organise evidence. It flags hypotheses and does not invent sources.",
          "Important decisions always require human confirmation.",
        ],
      },
      {
        id: "conduta",
        title: "9. Prohibited conduct",
        body: [
          "Publishing false, misleading or unlawfully obtained information.",
          "Harassment, discrimination, fraud or attempts to manipulate verifications, reviews or the credibility index.",
          "Using the platform for purposes unrelated to discovery, research and value creation.",
        ],
      },
      {
        id: "suspensao",
        title: "10. Suspension, reports and appeals",
        body: [
          "We may suspend content or accounts that breach these terms. You can always appeal the decision.",
          "Anyone can report a post; the team reviews every report.",
        ],
      },
      {
        id: "eliminacao",
        title: "11. Account deletion",
        body: [
          "You can request account deletion at any time in Settings. The account is deactivated immediately and permanently deleted after 30 days unless you cancel.",
          "Records with a legal retention obligation (e.g. payments) are anonymised and kept only for the required period.",
        ],
      },
      {
        id: "alteracoes",
        title: "12. Changes and governing law",
        body: [
          "When these terms change, we will notify you and ask for renewed acceptance.",
          "The law of the Republic of Angola applies.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro:
      "We explain what data we collect, why, for how long and what your rights are, under Angola's Personal Data Protection Law (Law No. 22/11).",
    sections: [
      {
        id: "responsavel",
        title: "1. Data controller",
        body: [
          "POR WHO? & WHY? (legal entity to be identified before launch), based in Angola.",
          "Privacy contact: to be published before launch.",
        ],
      },
      {
        id: "dados",
        title: "2. What data we collect",
        body: [
          "Account: name, email, country, password (stored encrypted) or the login provider identifier (Google, Apple, TikTok).",
          "Profile: public name, photo (if shown), bio, skills, interests.",
          "Activity: discoveries, evidence, missions, reviews, unlocks and payments.",
          "Technical: IP address (stored as a hash), device type and security logs.",
        ],
      },
      {
        id: "finalidades",
        title: "3. What we use it for",
        body: [
          "Providing the service: account, publishing, verification, missions and payments.",
          "Security and fraud prevention, including evidence protection.",
          "Personalising the feed based on the interests you chose.",
          "Meeting legal obligations (e.g. accounting).",
        ],
      },
      {
        id: "fundamentos",
        title: "4. Legal bases",
        body: [
          "Performance of the contract (these terms), consent (e.g. public profile and communications), legitimate interest (security) and legal obligation.",
        ],
      },
      {
        id: "publico",
        title: "5. What is public",
        body: [
          "Your public profile only shows what you choose in Settings (name, province, amount earned…).",
          "The member card verification page only shows identifier, public name, status and active credentials. It never shows contacts or history.",
          "Location belongs to the discovery — we never track your personal location.",
        ],
      },
      {
        id: "partilha",
        title: "6. Who we share it with",
        body: [
          "Data buyers only receive third-party contacts who authorised sharing.",
          "Service providers (hosting, storage, payments, email) processing data on our behalf under contract.",
          "We do not sell personal data.",
        ],
      },
      {
        id: "transferencias",
        title: "7. International transfers",
        body: [
          "If a provider processes data outside Angola, we ensure adequate protection under the law and the competent authority's authorisation.",
        ],
      },
      {
        id: "conservacao",
        title: "8. How long we keep it",
        body: [
          "While the account is active. After deletion, data is erased within 30 days, except what the law requires us to keep (anonymised whenever possible).",
        ],
      },
      {
        id: "direitos",
        title: "9. Your rights",
        body: [
          "Access, rectification, erasure, objection and portability of your data.",
          "You can export your data and request account deletion in Settings.",
          "You can withdraw consent at any time, without affecting processing already carried out.",
          "You can lodge a complaint with the Data Protection Agency.",
        ],
      },
      {
        id: "seguranca",
        title: "10. Security",
        body: [
          "Encryption in transit, role-based access control, logging of sensitive operations and evidence in private storage with temporary access.",
        ],
      },
      {
        id: "menores",
        title: "11. Minors",
        body: ["The platform is intended for people aged 18 and over."],
      },
      {
        id: "alteracoes",
        title: "12. Changes",
        body: [
          "We will always notify you when this policy changes; relevant changes require renewed acceptance.",
        ],
      },
    ],
  },
};

export const legalContent = { pt, en } as const;
export const legalDoc = (locale: string, doc: "terms" | "privacy"): LegalDoc =>
  (locale === "en" ? en : pt)[doc];
