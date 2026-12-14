# POR WHO? & WHY? AI — Discovery Intelligence

A IA é uma **camada transversal de inteligência**, não apenas um chatbot. Está presente no momento em que a pessoa
precisa de ajuda. Entra na **Fase 4** do roadmap — não começar pela IA.

## Módulos

| Módulo                    | Ajuda a                                                                                                                                                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **AI Research Assistant** | Preparar pesquisas, criar perguntas, estruturar entrevistas e questionários, identificar fontes, organizar informação, elaborar relatórios                                                                           |
| **Opportunity Finder**    | Identificar oportunidades potenciais, interpretar problemas, descobrir necessidades, sugerir linhas de investigação, relacionar descobertas existentes — distinguindo hipóteses de factos                            |
| **Field Assistant**       | No terreno: o que investigar, guias de entrevista, notas de campo, transcrição de entrevistas autorizadas, organização de fotos/documentos, estruturação de observações; rascunhos offline e sincronização posterior |
| **Discovery Validator**   | Para a equipa: campos em falta, inconsistências, possíveis duplicados, comparação de informação, análise de evidências, verificações adicionais, lista de pontos por confirmar                                       |
| **Opportunity Connector** | Sugerir perfis de compradores, parceiros e interessados (ex.: produtor de tomate → compradores potenciais). Contacto e partilha dependem das autorizações                                                            |
| **Learning Assistant**    | Ensinar investigação, entrevistas, pesquisa de mercado, análise de oportunidades, recolha de dados, comunicação, documentação, competências comerciais                                                               |
| **Report Generator**      | Relatórios, resumos executivos, fichas de descoberta, tabelas comparativas, mapas, apresentações, documentação de missões                                                                                            |

Exemplo de interacção: _"Estou numa feira de negócios. Que oportunidades devo procurar?"_ → identificar fornecedores e
distribuidores; produtos sem representação local; preços e condições de fornecimento; empresas interessadas em novos
mercados; necessidades ainda sem solução.

## Regras da IA

- Identificar quando está a gerar **hipóteses**.
- **Nunca** inventar fontes, evidências ou descobertas.
- Não alterar silenciosamente os dados originais.
- Manter a ligação entre afirmações e fontes.
- Proteger dados pessoais e respeitar permissões.
- Exigir **confirmação humana** para decisões importantes.
- Informar quando não existem dados suficientes.

## Arquitectura (proposta)

Camada independente de providers (`AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`); modelos de linguagem, embeddings,
pesquisa semântica, RAG **apenas sobre informação autorizada**; registo de custos, versões e utilização.
