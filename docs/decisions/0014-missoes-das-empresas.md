# ADR 0014 — Missões das empresas: pedido, pagamento, vagas e correspondências

- **Estado:** aceite (14/12/2026)
- **Alarga:** [ADR 0012](0012-ponte-de-confianca.md), ponto 3 ("missões só de verificação de entidades") e
  [ADR 0013](0013-formularios-pagos.md) (mesmo modelo de dinheiro cativo).

## Contexto

Uma conta de organização entrava na app e não conseguia criar missões. As empresas vão ser a maior fonte de
pedidos (pesquisa de mercado, mapeamento, verificação de fornecedores, inquéritos no terreno) e cada uma tem os
seus requisitos: quem pode fazer, quanto paga, o que tem de ser entregue e até quando.

## Decisão

1. **Qualquer organização cria missões** com: título, objectivo, categoria, campo ou remoto, região, público
   (só exploradores, só empresas, ou ambos), número de vagas (1 a 200), requisitos (até 10), entregas
   (até 20, com os mesmos tipos de pergunta dos formulários: texto, voz, número, escolhas, sim/não, fotos)
   e prazo com início e fim (1 a 180 dias, início não pode ser no passado; o fim é o fim do dia em Luanda).
2. **A empresa paga antes de publicar.** Escolhe o total ou o valor por vaga; a plataforma calcula o resto:
   taxa de 15%, `cada vaga recebe = (total − taxa) ÷ vagas` (`missionPayout`), ou o menor total que paga X a cada
   vaga (`missionBudgetFor`). Mínimo por vaga, **a confirmar com a operação**: 2 000 Kz para exploradores e
   10 000 Kz quando a missão é só para empresas. O que sobrar volta à empresa no fecho.
3. **Uma vaga aceite = uma correspondência.** Quem aceita compromete-se a cumprir os requisitos e o prazo; a
   plataforma cria logo a correspondência dessa vaga (n.º 1 a N), um dossiê onde quem aceitou preenche e envia
   as entregas. Se a empresa pede 10 pessoas, há 10 correspondências possíveis.
4. **A empresa acompanha cada correspondência:** progresso das entregas, última actualização, estado
   (`em curso → enviada → aprovada` ou `→ pedidas alterações → enviada`). Aprova ou pede alterações com nota.
   Sem decisão em 72 h, a entrega é aprovada (como nos formulários) e o pagamento da vaga é libertado.
5. **Nada se perde:** rascunho da missão e progresso das entregas gravam-se sozinhos no telemóvel.
6. Mantém-se do ADR 0012: o explorador nunca paga; conteúdo que peça dinheiro, palavras-passe ou códigos não se
   publica; dinheiro real só depois da confirmação jurídica (licença BNA ou parceiro de pagamentos), até lá
   modo de demonstração.

## Consequências

- `@pww/shared/missions.ts` concentra o cálculo, as validações (`missionIssues`), quem pode aceitar
  (`canAcceptMission`) e as transições das correspondências.
- Mobile primeiro (demonstração local); módulo `missions` na API com tabelas `missions`, `mission_slots` e
  `assignments` a seguir, antes da web.
- Pendente: mínimos por vaga, regras de desistência (vaga libertada se não houver progresso em X dias) e
  resolução de conflitos entre empresa e quem aceitou.
