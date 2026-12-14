# Pesquisa — Angola vista a partir de um bairro

**Data:** 14/12/2026 · **Método:** pesquisa documental (INE, BNA, imprensa económica angolana, estudos académicos).
**Ainda falta:** conversas reais no terreno (ver "Validação pendente"). Os números vêm de fontes públicas; alguns são
de imprensa e devem ser confirmados nos relatórios oficiais.

Origem: sessão de reflexão sobre se o projecto faz sentido em Angola. Deu origem ao
[ADR 0012](../decisions/0012-ponte-de-confianca.md).

## 1. Números

| Realidade                     | Número                                                          | Fonte                                                                                                                                                                                                                       |
| ----------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desemprego total              | 20,9% (3.º trim. 2026)                                          | INE, via [Ver Angola](https://www.verangola.net/va/pt/112026/Sociedade/50766/Taxa-de-desemprego-desce-para-209-por-cento-e-continua-a-afectar-mais-os-jovens.htm)                                                          |
| Desemprego jovem (15–24)      | **39,3%** (3.º trim. 2026); 40,5% no 2.º trim.                  | idem; [Forbes África Lusófona](https://forbesafricalusofona.com/?p=175192)                                                                                                                                                 |
| Emprego informal              | **78,6%** · ~6,9 milhões de pessoas (4.º trim. 2025, nova série) | INE, via [AllAfrica](https://allafrica.com/stories/202603090035.html)                                                                                                                                                       |
| Informal rural vs urbano      | 95,5% vs 69,2% (4.º trim. 2023)                                 | INE, via [RTP](https://www.rtp.pt/noticias/economia/desemprego-sobe-para-319-em-angola-no-quartro-trimestre-de-2023-com-80-de-empregos-informais_n1552341)                                                                 |
| Poupa em instituição formal   | **7%** (17% em mecanismos informais, incl. kixikila)            | ENIF 2025–2027, via [Expansão](https://expansao.co.ao/angola/detalhe/apenas-7-da-populacao-usa-instituicoes-financeiras-formais-para-fazer-poupanca-64892.html)                                                             |
| Crédito em instituição formal | **2,1%** (13% a credores informais; 0,1% microcrédito)          | idem                                                                                                                                                                                                                        |
| Crédito ao sector privado     | 5,6% do PIB (2025), muito abaixo da média da SADC              | [Expansão](https://www.expansao.co.ao/angola/detalhe/credito-ao-sector-privado-em-angola-seis-vezes-abaixo-da-media-da-sadc-72645.html)                                                                                    |
| Concentração do crédito       | 51,44% em Luanda; 54% para grandes empresas; 17% em incumprimento | [Ver Angola](https://www.verangola.net/va/pt/012026/Economia/47441/Capital-Luanda-e-grandes-empresas-concentraram-crédito-à-economia-real-em-2025.htm)                                                                    |
| PME e bancos                  | Restrição por falta de garantias de risco                      | [Expansão](https://expansao.co.ao/empresas/detalhe/garantias-de-riscos-sao-a-chave-para-destravar-o-acesso-68356.html)                                                                                                     |
| Confiança na informação       | Caixa Angola defende mais confiança na informação das empresas para destravar o crédito | [Forbes África Lusófona](https://forbesafricalusofona.com/caixa-angola-defende-maior-confianca-na-informacao-das-empresas-para-impulsionar-o-credito-a-economia/)                                                         |
| Inflação                      | 15,7% (dez. 2025); cesta básica +36% formal / +27% informal (2024); luz ~+50%, água +30% | [Notícias ao Minuto](https://www.noticiasaominuto.com/economia/2916379/inflacao-em-angola-desacelera-para-15-70-em-2025), [Expansão](https://expansao.co.ao/angola/detalhe/precos-sobem-36-no-mercado-formal-e-27-no-informal-em-2024-63708.html), [Expansão](https://expansao.co.ao/economia/detalhe/aumento-de-25-dos-salarios-comido-pelos-aumentos-66443.html) |
| Internet                      | ~17,6 milhões de utilizadores, **44,8%**; mais de metade offline | [DataReportal](https://datareportal.com/reports/digital-2026-angola)                                                                                                                                                       |
| Pagamentos móveis             | Unitel Money com mais de 5 milhões de clientes; Multicaixa Express com 62% das operações da rede em 2025 | [AllAfrica](https://fr.allafrica.com/stories/202603170592.html), [Ver Angola](https://www.verangola.net/va/pt/012026/BancaSeguros/47451/Mais-de-40-biliões-de-kwanzas-foram-transaccionados-na-rede-Multicaixa-em-2025.htm) |
| Risco de dependência          | Ataque informático à Unitel (Ago. 2026) afectou o Multicaixa Express | [Observador](https://observador.pt/2026/08/04/ataque-a-unitel-ainda-afeta-negocios-e-liquidacao-de-dividas-em-luanda/)                                                                                                    |
| Burlas online                 | As de **falso emprego** lideram as fraudes na internet, por causa do desemprego | [Expansão](https://expansao.co.ao/angola/detalhe/burlas-relacionadas-com-emprego-e-troca-de-divisas-invadem-internet--61121.html); pirâmide Diamant Media: [Expansão](https://expansao.co.ao/empresas/detalhe/diamant-media-desactiva-aplicativo-e-desaparece-com-milhoes-de-kwanzas-58918.html) |
| Remessas da diáspora (entrada) | ~14 milhões USD em 2024 (BNA), valor muito baixo; saem muito mais | [Expansão](https://www.expansao.co.ao/economia/interior/angola-recebeu-139-milhoes-usd-dos-emigrantes-mas-sairam-remessas-de-1039-milhoes-113058.html)                                                                     |
| Escoamento agrícola           | 900 t de tomate a apodrecer em Benguela (2022) por falta de comprador e transporte | [Ver Angola](https://www.verangola.net/va/pt/102022/Industria/33009/Falta-de-escoamento-e-preço-baixo-deixa-900-toneladas-de-tomate-a-apodrecer-em-Benguela.htm)                                                          |
| Preço agrícola                | O comprador fixa o preço; o camponês tem pouco poder de negociação | [RCAAP](https://revistas.rcaap.pt/rca/article/download/15738/12884/51549)                                                                                                                                                  |
| Zungueiras                    | Trabalho de sobrevivência, pressão dos fiscais, lucro mínimo    | [Ver Angola](https://www.verangola.net/va/pt/032021/Comercio/24597/Zungueiras-em-Luanda-sem-lucros-%E2%80%9Cbatalham%E2%80%9D-apenas-para-o-p%C3%A3o-dos-filhos.htm), [HRW](https://www.hrw.org/pt/report/2013/09/30/256474) |

## 2. O bairro: cinco pessoas

Bairro típico da periferia de Luanda ou de Benguela, com cantinas, zungueiras, kupapatas e um campo agrícola perto.

| Pessoa | Situação | Problema | O que o projecto pode fazer | Verdade incómoda |
|---|---|---|---|---|
| **Paulo**, 24 anos, técnico médio, desempregado | Biscatos; já caiu numa burla de "emprego online" | Rendimento; desconfia de promessas | Missões pagas no próprio bairro (verificar negócios, levantar preços, registar produtores), pagas por Multicaixa Express ou Unitel Money | Sem missões pagas, somos mais uma burla. Se pedirmos dinheiro, somos mesmo |
| **Sr. António**, camponês a 30 km | O intermediário dita o preço; produção perde-se | Não chega a compradores directos, que não confiam nele | O explorador regista-o (fotos, GPS, quantidade, época, qualidade) sem ele precisar de internet; o comprador vê um **produtor verificado** | É o caso mais forte, e já está nos docs ("produtor de tomate → compradores") |
| **Dona Rosa**, zungueira | Compra ao grossista e vende o dia todo; está na kixikila | Margens mínimas, fiscais, preços | **Directamente, pouco.** Talvez a longo prazo, se a cadeia encurtar | O projecto **não serve toda a gente** |
| **Sr. Domingos**, cantina e armazém | 10 anos de negócio, nada no papel | O banco pede garantias e contabilidade | **Ficha verificada** (existe, vende, fornecedores e vizinhos confirmam) para banco, microfinanceira ou fornecedor a crédito | Só vale se uma instituição aceitar a ficha |
| **Mamã Teresa**, gere a kixikila | 20 pessoas, dinheiro a rodar sem contrato | — | — | **No bairro a confiança existe e funciona**, só que é pessoal e não sai do bairro |

## 3. Conclusões

1. **A tese:** no bairro a confiança é pessoal e funciona; fora dele (bancos, empresas, compradores), a confiança
   precisa de papel. O projecto pode ser a **ponte**: o explorador do bairro vê, regista e comprova, e a plataforma
   transforma isso em informação que uma instituição consegue usar.
2. **A metade offline é servida pelo explorador.** O produtor e o comerciante não precisam de app; o Quick Capture
   offline é essencial.
3. **Ganhos concretos:** o explorador ganha a verificar e registar; o produtor vende directamente; o pequeno negócio
   chega a crédito ou fornecedores; quem paga recebe informação fiável.
4. **A ideia da diáspora fica descartada como porta de entrada:** as remessas que entram são muito baixas.
5. **O maior risco de percepção é parecer burla de emprego ou pirâmide.** Nunca cobrar, pagar depressa, não prometer o
   que não há e ter presença física.
6. **Quem paga primeiro** (hipótese a validar): compradores de produção agrícola (supermercados, agro-indústria,
   restaurantes) e microfinanceiras ou bancos que queiram emprestar a pequenos negócios.

## 4. Validação pendente (no terreno)

10 conversas: 3 camponeses · 3 donos de pequenos negócios · 2 compradores (um supermercado e uma agro-indústria) ·
2 microfinanceiras ou bancos. Perguntas-chave:

- **Compradores e instituições:** que informação do terreno precisaram e não conseguiram? Quanto pagariam por um
  produtor ou negócio verificado? Aceitariam uma ficha verificada como apoio à decisão?
- **Produtores e negócios:** o que vos impede de vender mais ou de ter crédito? Deixariam um explorador registar o
  vosso negócio? O que vos preocupa em ficar visíveis?
- **Exploradores:** quanto tempo dariam? Por que valor? Como querem receber?

Critério (ADR 0012): **uma missão paga por um cliente externo até 28/02/2027.**

## 5. Concorrência e referências

### Keyresearch Angola ([keyresearch-ao.com](https://www.keyresearch-ao.com/)), lida a 14/12/2026

- **O que é:** empresa de estudos de mercado e monitorização de media com sede em Luanda (Kilamba Kiaxi), fundada em
  **2005**. Diz-se "a mais antiga" do sector em Angola, com mais de 500 projectos e clientes há mais de 10 anos
  (multinacionais e empresas angolanas; não publica nomes).
- **Serviços:** auditoria ao retalho, **censos de estabelecimentos** ("onde os seus produtos estão presentes"),
  posicionamento de marcas, hábitos de media (6 vezes por ano), cliente mistério, painéis de consumidores e de
  retalho, estudos B2B, de distribuição e de localização, testes de conceito, preço e embalagem, etnografia, focus
  groups.
- **Métodos:** CAPI/PAPI presencial, CATI (telefone), CAWI (web), focus groups com espelho, controlo de qualidade com
  supervisão, gravações e auditoria. Tem um portal de clientes (não analisado).
- **Rede de campo:** "em todo o território angolano", sem números. **Bolsa de Inquiridores:** em Luanda, candidatura
  presencial; nas províncias, por Google Forms; exigem ensino médio e disponibilidade parcial; **pagamento por
  produtividade**.
- **Afiliações:** ESOMAR, PAMRO, APM, Superbrands e uma certificação **ANPG** (sector petrolífero).
- **O que não faz** (no que foi lido): verificação de negócios, fornecedores ou produtores; fichas públicas
  verificadas; ligação de produtores a compradores; apoio a crédito/KYC.

**Conclusões:**

1. **Há procura paga por informação de terreno em Angola.** Há 20 anos que existe uma empresa a viver disso, com
   multinacionais como clientes.
2. **Em estudos de mercado clássicos não temos hipóteses.** A Keyresearch tem historial, ESOMAR, clientes e controlo
   de qualidade. "Missões pagas de levantamento" genéricas seriam competir com ela no seu terreno.
3. **O espaço livre é a verificação de entidades e a ligação:** produtores e pequenos negócios verificados, ao serviço
   do próprio negócio (vender e ter crédito), e não da marca que encomenda o estudo.
4. **Pode ser parceira ou cliente,** e não só concorrente: usar a nossa rede ou ferramenta de captura nas províncias,
   ou comprar dados verificados de estabelecimentos. Vale a pena ser uma das 10 conversas.
5. **Referências úteis:** pagamento por produtividade, recrutamento por formulário nas províncias e ensino médio como
   requisito mínimo.

## 6. Também analisado e posto de lado (por agora)

- **Plataforma de startups e investidores:** muito mais quem precise de investimento do que quem invista; os
  investidores investem por relação pessoal; facilitar investimento cai na alçada da CMC.
- **Bolsa de valores:** competência da BODIVA, com licenças e anos de processo. No máximo, um dia, preparar empresas
  verificadas para chegarem ao mercado de capitais.
- **Venda de descobertas independentes num feed:** oferta especulativa sem procura, e risco de informação fraca ou
  falsa.
