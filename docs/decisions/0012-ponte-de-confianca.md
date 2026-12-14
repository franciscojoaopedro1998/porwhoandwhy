# ADR 0012 — Reposicionamento: rede de verificação no terreno, ponte de confiança

Estado: aceite · Data: 14/12/2026 · Base: [pesquisa do bairro](../research/2026-12-angola-bairro.md)

Prevalece sobre o que for contrário em `product/`, `design/` e nos ADR 0009–0011. O nome, a marca, a stack e o
Proof of Discovery mantêm-se.

## Contexto

A pesquisa mostrou que em Angola o recurso que falta não é só informação nem dinheiro: é **confiança verificável**.
78,6% do emprego é informal, só 2,1% das pessoas tem crédito formal, os bancos travam as PME por falta de garantias e
de informação, os produtores não chegam a compradores directos, e mais de metade da população está offline. No bairro,
a confiança existe (kixikila), mas é pessoal e não sai do bairro.

O desenho anterior (descobertas independentes à venda num feed, perfis sociais, grupos) era largo demais, parecia rede
social e não resolvia uma dor concreta de quem paga.

## Decisão

### 1. Posicionamento

> **Uma rede de pessoas de confiança, em cada bairro e província, que vai ao terreno, verifica e comprova, para ligar
> quem produz e trabalha a quem compra, empresta ou apoia.**

- O nome passa a ler-se: **POR WHO?** (quem está por trás deste negócio ou produto?) **& WHY?** (porque é que posso
  confiar?).
- Mensagens concretas, sem jargão:
  - **explorador:** "Ganha dinheiro a verificar e registar negócios e produtores da tua zona."
  - **produtor ou negócio:** "Fica verificado e chega a quem compra e a quem empresta."
  - **comprador ou instituição:** "Produtores e negócios verificados no terreno, com prova de quem viu e quando."
- Tagline e assinatura mantêm-se para a comunicação institucional; o termo "Discovery Intelligence Network" deixa de
  ser a mensagem principal.

### 2. Núcleo do produto (por ordem)

> **Ajuste 14/12/2026:** a ordem foi invertida depois de analisar a Keyresearch Angola (pesquisa, secção 5). Estudos
> de mercado clássicos têm um concorrente com 20 anos, ESOMAR e clientes; a verificação de entidades não tem dono.

1. **Fichas verificadas** de **produtores** e **pequenos negócios**: o que foi confirmado, por quem e quando (Proof
   of Discovery aplicado a entidades), ao serviço do próprio titular (vender e ter crédito). Gratuitas para o
   titular; só públicas com o seu consentimento.
2. **Ligação** entre fichas verificadas e quem compra, empresta ou apoia.
3. **Missões pagas, só de verificação de entidades**: um cliente encomenda a verificação de uma lista de produtores,
   fornecedores ou negócios; os exploradores executam, operações revê e entrega. **Não** fazemos estudos de mercado,
   de marca, de media nem painéis de consumidores; se um cliente os pedir, encaminhamos para parceiros.

Empresas de estudos de mercado (ex.: Keyresearch) são tratadas como **potenciais parceiras ou clientes** (usar a nossa
rede ou captura offline nas províncias, comprar dados verificados), não como alvo a combater.

### 3. Públicos iniciais

| Papel | Quem | Paga? |
|---|---|---|
| Explorador | Jovens do próprio bairro ou comuna | **Nunca.** É pago |
| Verificado | Produtores agrícolas e pequenos negócios formais ou a formalizar | Não (ou simbólico, mais tarde) |
| Cliente | Compradores de produção (supermercados, agro-indústria, restaurantes), microfinanceiras e bancos, ONG e programas | **Sim.** Hipótese a validar |

### 4. Congelado (não evoluir, não apagar)

Venda de descobertas independentes e paywall · reacções, repost, colecções e vistas do feed · grupos com divisão de
receita · ideia da diáspora · plataforma de startups e investidores · bolsa · módulos de IA. O código da demonstração
fica como está e serve para mostrar a potenciais clientes. Só reactivar com um novo ADR baseado em procura real.

### 5. Regras do bairro (juntam-se às regras inegociáveis)

1. Nunca cobrar nada a exploradores nem a quem é verificado para participar.
2. Pagar depressa, pelos meios que as pessoas já usam (Multicaixa Express, Unitel Money), com alternativa em caso de
   falha de um operador.
3. Só abrir recrutamento numa zona quando houver missões pagas para essa zona.
4. Ter presença física e uma cara conhecida por zona.
5. Não dizer que o projecto serve toda a gente.
6. Verificação cruzada contra suborno: dois verificadores nas fichas, revisões-surpresa, evidências com `sha256`.
7. Mostrar **factos verificados**, nunca notas de crédito nem garantias.
8. A credencial do explorador não pode parecer documento oficial ou de fiscal.
9. Quem é registado dá consentimento explícito; pode ver e retirar a sua ficha.

### 6. Validação antes de construir mais

- 10 conversas no terreno (ver pesquisa, secção 4).
- **Critério:** uma missão paga por um cliente externo até **28/02/2027**. A Yennda pode servir de ensaio da operação,
  mas não conta como validação.
- Sem cliente pago no prazo: o projecto fica em pausa e esta decisão é revista.

## Consequências no código (a fazer, por ordem, só depois da validação começar)

1. **Mobile:** Quick Capture offline com evidências passa a P0 (o explorador regista quem está offline).
2. **Auth e Member ID** (Better Auth, ADR 0006) e **upload de evidências** (S3), sem alterações de âmbito.
3. **Novo módulo `verification`** (schema próprio): entidades verificáveis (`producer`, `business`), visitas,
   verificadores, consentimento do titular e estados reutilizando o Proof of Discovery. É o primeiro módulo novo.
4. **Módulo `missions`** antes da IA, limitado a encomendas de verificação de entidades, com orçamento, critérios,
   atribuição e registo de **pagamentos a exploradores**.
5. **Landing:** reescrever as mensagens (`apps/landing/messages/{pt,en}.json`) segundo o ponto 1.
6. **Web:** o feed deixa de evoluir; a navegação de membro dá prioridade a Missões e Fichas.
