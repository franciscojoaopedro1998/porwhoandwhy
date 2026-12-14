# Produto

> **Reposicionamento 14/12/2026 ([ADR 0012](../decisions/0012-ponte-de-confianca.md)):** o núcleo passa a ser
> **fichas verificadas de produtores e pequenos negócios**, ligadas a quem compra, empresta ou apoia, e **missões
> pagas só de verificação de entidades** (não fazemos estudos de mercado clássicos). As "descobertas independentes" à venda ficam congeladas. O problema de fundo é a
> falta de **confiança verificável** entre o bairro e as instituições (ver
> [pesquisa](../research/2026-12-angola-bairro.md)). O resto desta página é o desenho original.

## O problema

Há pessoas que descobrem oportunidades, identificam problemas, encontram recursos e têm conhecimento valioso, mas não
sabem transformar essas descobertas em rendimento ou impacto. Ao mesmo tempo:

- Empresas precisam de informações que não encontram facilmente.
- Investidores precisam de identificar oportunidades.
- Instituições precisam de compreender necessidades no terreno.
- Organizações precisam de pesquisas e mapeamentos.
- Pessoas precisam de clientes, parceiros e oportunidades.
- Comunidades têm conhecimento e recursos que permanecem invisíveis.

O problema não é só falta de informação: é a dificuldade de **descobrir, documentar, comprovar, conectar e
transformar** informação em valor.

## A solução

Uma rede de pessoas, ferramentas e IA que permite:

1. Descobrir necessidades e oportunidades.
2. Investigar e recolher informação.
3. Documentar descobertas com evidências.
4. Validar a qualidade da informação.
5. Conectar descobertas a quem precisa delas.
6. Transformar resultados em oportunidades económicas e sociais.

A unidade central de valor **não é o tempo de trabalho**: é a descoberta, a informação, a investigação, o relatório,
o mapeamento, o contacto qualificado ou o resultado produzido.

## Ciclo de valor

| EN       | PT          | Significado                                                                  |
| -------- | ----------- | ---------------------------------------------------------------------------- |
| DISCOVER | Descobrir   | Encontrar problemas, necessidades, talentos, recursos e oportunidades        |
| PRESENT  | Apresentar  | Documentar e apresentar o que foi descoberto                                 |
| CONNECT  | Conectar    | Ligar descobertas a pessoas, empresas, investidores e instituições           |
| DELIVER  | Concretizar | Transformar a ligação numa oportunidade ou resultado real                    |
| GROW     | Crescer     | Gerar rendimento, experiência, conhecimento, reputação e novas oportunidades |

Comunicação institucional em português: **Descobrir → Apresentar → Conectar → Concretizar → Crescer.**
(No código: `VALUE_CYCLE` em `@pww/shared`.)

## Modelo de funcionamento

### Missões publicadas

Uma empresa, organização ou instituição apresenta uma necessidade (ex.: identificar 20 fornecedores de materiais de
construção; mapear alojamentos turísticos numa região; investigar preços em mercados; identificar produtores agrícolas
com capacidade; investigar a procura de um serviço; mapear necessidades de uma comunidade).

A organização define: objectivo · âmbito geográfico · requisitos · prazo · orçamento · critérios de aceitação ·
evidências exigidas. Os membros elegíveis candidatam-se e executam.

### Descobertas independentes

Qualquer membro pode descobrir algo por iniciativa própria, sem missão publicada (ex.: empresa à procura de
distribuidores; produtor com capacidade de fornecimento; necessidade comercial numa comunidade; oportunidade de
investimento; recurso disponível numa região; solução tecnológica numa feira).

O membro regista, apresenta evidências e submete para avaliação. A plataforma pode depois encontrar interessados.
**A submissão não garante remuneração**: condições de recompensa, direitos e comercialização têm de ser transparentes e
acordadas.

## Categorias de descoberta

Configuráveis — não é obrigatório ter todos os sectores activos no dia 1 (tabela `discovery.categories`, campo
`active`). Slugs em `DISCOVERY_CATEGORIES` (`@pww/shared`).

| #   | Categoria                                                | Slug                       |
| --- | -------------------------------------------------------- | -------------------------- |
| 1   | Market Research — pesquisas de mercado                   | `market_research`          |
| 2   | Business Opportunities — oportunidades de negócio        | `business_opportunities`   |
| 3   | Qualified Leads — contactos comerciais qualificados      | `qualified_leads`          |
| 4   | Suppliers & Producers — fornecedores e produtores        | `suppliers_producers`      |
| 5   | Mapping & Inventory — mapeamentos e inventários          | `mapping_inventory`        |
| 6   | Resources Discovery — descoberta de recursos             | `resources_discovery`      |
| 7   | Social Research — investigação social                    | `social_research`          |
| 8   | Field Intelligence — informação recolhida no terreno     | `field_intelligence`       |
| 9   | Investment Opportunities — oportunidades de investimento | `investment_opportunities` |
| 10  | Problems & Needs — problemas e necessidades              | `problems_needs`           |
| 11  | Tourism & Hospitality — turismo e hospitalidade          | `tourism_hospitality`      |
| 12  | Innovation & Technology — inovação e tecnologia          | `innovation_technology`    |

## Objectivo do produto

Uma pessoa sem experiência profissional avançada pode entrar, aprender a investigar, descobrir uma oportunidade numa
feira, mercado ou comunidade, documentá-la, apresentá-la e encontrar quem precise dela. Uma empresa publica uma
necessidade e encontra quem investigue no terreno. Uma instituição obtém informação estruturada por região. Um
investidor identifica oportunidades. Um parceiro mobiliza a rede. A IA torna o processo mais simples.
