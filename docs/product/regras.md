# Regras, segurança e instruções à equipa

## Regras inegociáveis de desenvolvimento

1. Não transformar o produto num marketplace de freelancers.
2. Não transformar o produto numa rede social genérica.
3. Não transformar o produto num portal de notícias.
4. Não misturar o produto com as operações de Yennda ou Mona.
5. Não construir funcionalidades sem ligação ao problema principal.
6. Não criar uma interface excessivamente complexa.
7. Não apresentar informação não verificada como facto.
8. Não permitir que a IA invente descobertas.
9. Não prometer remuneração sem condições definidas.
10. Não exigir pagamento para um membro aceder a missões.
11. Não partilhar contactos pessoais sem autorização ou base legal.
12. Não construir todos os módulos avançados antes de validar a operação.

Cada funcionalidade tem de reforçar pelo menos um objectivo: **Descobrir · Investigar · Documentar · Validar ·
Conectar · Concretizar · Crescer.**

## Regras do bairro (ADR 0012)

Vêm da [pesquisa do bairro](../research/2026-12-angola-bairro.md) e são tão inegociáveis como as anteriores:

13. Nunca cobrar nada a exploradores nem a quem é verificado para participar (as burlas de emprego são a fraude online
    mais comum em Angola).
14. Pagar depressa, por Multicaixa Express ou Unitel Money, com alternativa se um operador falhar.
15. Só abrir recrutamento numa zona quando houver missões pagas para essa zona.
16. Presença física e uma cara conhecida por zona.
17. Não dizer que o projecto serve toda a gente.
18. Verificação cruzada contra suborno: dois verificadores nas fichas, revisões-surpresa, evidências com `sha256`.
19. Mostrar factos verificados, nunca notas de crédito nem garantias.
20. A credencial do explorador não pode parecer documento oficial ou de fiscal.
21. Quem é registado dá consentimento explícito e pode ver e retirar a sua ficha.

## Segurança e confiança

- Separação entre dados públicos e privados.
- Controlo de acesso por função e organização.
- Protecção dos documentos (evidências em bucket privado, acesso por URL assinada).
- Registo de operações sensíveis (`core.audit_log`).
- Protecção contra submissões abusivas (rate limiting).
- Consentimento para entrevistas e partilha de contactos.
- Políticas de retenção de dados.
- Protecção da localização pessoal (a localização é da descoberta, nunca rastreio do membro).
- Verificação das credenciais; mecanismos de denúncia e processo de contestação.
- Protecção contra fraude e manipulação de evidências (hash `sha256` das evidências).

As regras de privacidade devem ser revistas segundo a legislação aplicável em Angola e nos países onde a plataforma
operar.

## Instruções para a equipa

Antes de escrever código: estudar o documento-base · compreender posicionamento e modelo de negócio · definir a
arquitectura do MVP · criar o design system · desenhar os fluxos · definir modelos de dados · definir permissões e
estados · identificar dependências · implementar por módulos · testar os fluxos críticos.

**Não começar** pela IA, animações ou funcionalidades avançadas. Primeiro garantir que: um membro regista-se, submete
uma descoberta e acompanha o processo; uma organização publica uma missão; a equipa valida e entrega resultados.
