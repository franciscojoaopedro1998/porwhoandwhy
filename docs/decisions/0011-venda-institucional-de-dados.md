# ADR 0011 — Venda institucional de dados

Estado: aceite · Data: 11/12/2026

Quando um dado é vendido, a plataforma organiza a entrega como um documento institucional.

## Fluxo
1. Pagamento (Multicaixa Express, referência ou cartão) → **encomenda** `PWW-VND-AAAA-NNNNNN`.
2. **Relatório PDF** gerado com: certificado de venda, **carimbo** da plataforma, **código de autenticidade**
   (SHA-256 + QR para `/doc/<código>`), resumo, detalhes, dados, contactos autorizados (com selo "autorizado pelo
   titular"), **evidências** (cada uma com impressão digital), **cadeia de custódia**, **licença de uso** e marca de
   água "Licenciado a <comprador>" em todas as páginas.
3. **E-mail** ao comprador com o PDF e o código (a página de entrega mostra exactamente o e-mail enviado).
4. **Entrega** no painel (`/purchases/<id>`): estado, descarregar PDF, reenviar e-mail, recibo com IVA (14%).
5. **Avaliação** do comprador (precisão, evidências, utilidade + comentário) → alimenta a credibilidade do vendedor.

## Anti-fraude
- O vendedor aparece **só pelo Member ID** + índice de credibilidade + vendas verificadas. A plataforma conhece e
  verificou a identidade; o comprador não a recebe. Evita negócios por fora e protege as duas partes.
- Verificação pública do documento (`/doc/<código>`) mostra apenas metadados (encomenda, referência, data, Member ID,
  comprador mascarado) — nunca o conteúdo.
- Marca de água com o licenciado desencoraja a redistribuição; a licença proíbe a revenda.

## Produção (a fazer)
- Tabela `sales.orders` (+ itens, pagamentos, avaliações); PDF gerado e **assinado no servidor** (não no browser);
  armazenamento no S3 com URL temporária; e-mail pela API (`apps/api/src/libs/mailer`, SMTP/Resend) com o PDF em
  anexo; `/doc/<código>` validado pela API; repartição da receita (autor, grupo, plataforma) registada por venda.
- Demo actual: tudo no browser (`features/sales.ts`, `lib/report-pdf.ts`).
