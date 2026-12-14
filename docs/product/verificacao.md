# Discovery Verification System — "Proof of Discovery"

Cada descoberta tem um registo de evidências: identificador · autor · data de submissão · data de observação ·
localização (quando aplicável) · categoria · descrição · fonte · fotografias · vídeos · documentos · contactos
autorizados · método de recolha · histórico de validação.

## Estados

O documento-base define os estados de verificação; o Design System acrescentou **Rascunho** (Quick Capture). Os estados
são independentes do preenchimento do formulário.

| Estado              | PT                        | Quem aplica      | Significado                                                     |
| ------------------- | ------------------------- | ---------------- | --------------------------------------------------------------- |
| `draft`             | Rascunho                  | autor            | Ainda não submetida (pode estar incompleta, inclusive offline)  |
| `registered`        | Registada                 | autor (submeter) | Enviada para a plataforma; recebe a referência `PWW-DISC-xxxxx` |
| `evidence_provided` | Com evidências            | autor            | Existem evidências anexadas                                     |
| `under_review`      | Em análise                | operações        | Em processo de verificação                                      |
| `verified`          | Verificada                | operações        | Informação validada segundo o método aplicável                  |
| `buyer_confirmed`   | Confirmada pelo comprador | operações        | O comprador confirmou a aceitação ou o resultado                |
| `needs_update`      | Precisa de actualização   | operações        | Informação adicional necessária                                 |
| `rejected`          | Rejeitada                 | operações        | Não cumpriu os critérios definidos                              |

Transições permitidas: `DISCOVERY_TRANSITIONS` em `packages/shared/src/discovery.ts` (fonte única, testada).
Cada transição grava `discovery.status_history` (de → para, quem, quando, nota) e `core.audit_log`.

## Regras

- Cada descoberta indica **o que foi efectivamente verificado, por quem e em que data** (campo `note` do histórico).
- Uma classificação de confiança **nunca** é apresentada como garantia absoluta de verdade.
- A validação **não é automática**: a IA ajuda a identificar lacunas, mas só a equipa de operações aplica estados de
  revisão.
- A IA nunca declara uma informação verdadeira apenas com base numa imagem, localização ou afirmação do utilizador.
