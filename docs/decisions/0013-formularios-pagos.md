# ADR 0013 — Formulários pagos: qualquer membro cria, a plataforma guarda o dinheiro e paga a quem responde

Estado: aceite · Data: 14/12/2026 · Alarga o [ADR 0012](0012-ponte-de-confianca.md)

Alarga o ponto 2 do ADR 0012 ("não fazemos estudos de mercado") **só** para formulários pagos. O resto do ADR 0012
mantém-se, incluindo as regras do bairro e o congelamento.

## Contexto

Quem publica um questionário grátis (Google Forms e afins) tem poucas respostas: ninguém preenche 25 perguntas por
simpatia. Pagar um valor pequeno por resposta muda isso. Em Angola há procura por informação de terreno (pesquisa,
secção 5), e a rede de exploradores com telefone e identidade verificados é exactamente o que falta a quem quer
respostas fiáveis.

O risco é o mesmo que a pesquisa aponta como o maior: **parecer burla de emprego ou pirâmide** (as burlas de
"falso emprego" lideram as fraudes online em Angola). Por isso o desenho é feito à volta da confiança.

## Decisão

### 1. Produto

- Qualquer membro (pessoa ou organização) cria um formulário com título, descrição e perguntas:
  texto curto, texto longo, escolha única, escolha múltipla, número e sim/não, com perguntas obrigatórias ou
  opcionais. Máximo de 30 perguntas; acima de 10 a app avisa que formulários longos têm menos respostas.
- Para publicar, quem cria define o **orçamento** e o **valor por resposta**. O número de respostas é calculado.
- O formulário partilha-se por link. Qualquer pessoa abre o link, mas **para responder e receber tem de ter conta**.

### 2. Dinheiro

- **Valor mínimo por resposta: 200 Kz.**
- **Taxa da plataforma: 15%** do orçamento.
- Respostas possíveis = `floor(orçamento × 0,85 ÷ valor por resposta)`. Exemplo: 20 000 Kz a 200 Kz →
  17 000 Kz para respostas → até **85 respostas**; a 1 000 Kz → até 17.
- **Quem publica paga à plataforma antes de publicar.** O dinheiro fica cativo e a plataforma paga a quem responde.
  Ninguém paga directamente a ninguém.
- O que não for usado (respostas rejeitadas ou que não chegaram) **volta a quem publicou** quando o formulário fecha.
  A taxa é calculada sobre o que foi usado.

### 3. Contra burlas

1. **Quem responde:** membro com **telefone verificado e BI verificado**. Uma resposta por pessoa por formulário.
   Recebe só para um Multicaixa Express, Unitel Money ou conta **em nome próprio**.
2. **Qualidade da resposta:** pergunta de atenção gerada pela plataforma e tempo mínimo de preenchimento
   (respostas demasiado rápidas não contam).
3. **Aprovação:** quem publica aprova ou rejeita cada resposta, **com motivo**, em **72 h**. Sem decisão em 72 h, a
   resposta é aprovada automaticamente. Rejeições acima de 30% num formulário vão para revisão da operação.
4. **Quem publica:** o dinheiro entra antes; formulários que pedem dinheiro, dados bancários, palavras-passe ou
   códigos são proibidos e retirados. Quem publica não vê o telefone nem o BI de quem responde.
5. **Nunca** se pede dinheiro a quem responde (regra do bairro 1). A app avisa disso no ecrã de resposta.

### 4. Dados pessoais

- O BI serve só para confirmar que a pessoa é única e real. Guarda-se o mínimo (estado da verificação e referência
  mascarada), com consentimento, segundo a Lei de Protecção de Dados Pessoais (Lei n.º 22/11).
- As respostas pertencem a quem publicou; a plataforma não as vende.

### 5. A confirmar antes de mexer em dinheiro real

- **Guardar dinheiro de terceiros** pode exigir licença do BNA ou um parceiro de pagamentos licenciado
  (Multicaixa/EMIS, Unitel Money). Confirmar com jurista. Até lá, os pagamentos ficam em **modo de demonstração**.

## Consequências no código

1. `@pww/shared`: schemas de formulário, perguntas, respostas e o cálculo do orçamento (`forms.ts`), com testes.
2. Mobile: criar e editar formulário, publicar (orçamento, valor, cálculo), responder (uma pergunta por ecrã),
   rever respostas em 72 h, verificação de identidade (telefone e BI). Dados locais de demonstração.
3. API: módulo `forms` (schema próprio) quando a parte jurídica do ponto 5 estiver resolvida.

## Adenda (14/12/2026): IA, pessoas, voz, fotos e partilha

1. **Gerar com IA (excepção ao congelamento da IA do ADR 0012, só para isto).** Quem cria descreve o que quer
   saber e escolhe quantas perguntas (5, 8, 12 ou 20). A API (`POST /api/v1/forms/generate`, só membros) pede ao
   Claude um rascunho em formato fixo; o servidor limpa o resultado (`normalizeGeneratedForm`) e recusa conteúdo
   proibido. A IA só propõe: quem cria revê, edita e paga antes de publicar. A chave da IA fica só no servidor.
2. **Quem cria diz para quantas pessoas.** O orçamento sai de `pessoas × valor ÷ 0,85` (`budgetFor`), o menor
   valor que paga exactamente essas pessoas com a taxa de 15%. Máximo 5 000 pessoas por formulário.
3. **Mais de 20 perguntas: mínimo 500 Kz por resposta** (`formMinReward`). Até 20, mínimo 200 Kz.
4. **Nada se perde ao sair da app.** O rascunho de quem cria grava-se sozinho (e logo ao sair ou mudar de app),
   incluindo pessoas e valor. O progresso de quem responde (respostas, pergunta, início) fica no telemóvel até
   enviar; ao voltar, escolhe continuar ou recomeçar.
5. **Responder a falar.** Perguntas de texto aceitam áudio (2 s a 3 min) em vez de escrita. O áudio vale como
   resposta; a transcrição automática fica para quando se escolher o serviço de voz para texto (decisão pendente:
   no telemóvel ou no servidor). Quem cria ouve o áudio na revisão.
6. **Responder com fotos.** Novo tipo de pergunta `photo`, até 3 fotos (câmara ou galeria).
7. **Partilhar resultados com código de 6 dígitos.** Depois de fechar o formulário, quem criou pode activar a
   partilha: gera-se um código aleatório de 6 dígitos (gerador criptográfico). Quem tiver o código do formulário e
   o de acesso vê só as respostas aprovadas, agregadas e sem nomes. Pode desligar ou gerar outro código (o antigo
   deixa de valer). 5 tentativas erradas bloqueiam 10 minutos (no servidor: por conta e por IP).
