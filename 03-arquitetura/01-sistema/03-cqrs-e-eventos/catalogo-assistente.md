---
id: ARQ-CATALOGO-ASSISTENTE
status: proposto
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 03-arquitetura/02-por-componente/api-agente, ADR-0007, ADR-0017, ADR-0056, ADR-0052, ADR-0054, ADR-0055]
afeta: [api-agente, web-app, app-android, app-ios]
atualizado: 2026-12-13
---

# Catálogo — `api-agente`

Commands e queries **publicados pelo próprio assistente** para as telas do módulo `01-requisitos-funcionais/04-assistente-ia`: conversar, decidir um cartão, ver o histórico e ver as ações. Não confundir com as **ferramentas** do assistente, que são os commands e queries dos outros serviços (catálogos de [identidade e família](catalogo-identidade-familia.md), [alimentação](catalogo-alimentacao.md) e [saúde](catalogo-saude-exercicios.md)); a lista delas é gerada em [`catalogo-de-ferramentas`](../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md).

Slug no path: `/agent/v1/...` (fora de `/api`, invariante 4: o agente é isolado dos microsserviços). Schemas executáveis: [`codigo/contratos/agent/`](../../../codigo/contratos/agent/README.md). Divergência entre esta tabela e o schema é defeito.

## Regras comuns

- **Sujeito:** sempre `self`. Tudo aqui é do usuário do chat; nenhum outro membro lê conversas ou ações de outra pessoa (`RN-IA-CONVERSA-010`).
- **Nenhum contrato daqui é ferramenta** (`x-assistant.exposed: false`): o modelo não apaga conversas, não confirma ações e não lê o próprio histórico de ações por conta própria. A exceção de leitura (`list_my_assistant_actions`) é uma ferramenta própria do agente, descrita no catálogo de ferramentas.
- **Mensagens em partes tipadas** (ADR-0056): `text`, `attachment`, `tool_status`, `result_card`, `confirmation`, `proposal`, `choice`, `device_action`, `view_card`, `session_action`, `notice`. Só `text` vem do modelo; o resto é montado pelo sistema. Rótulos fixos trafegam como chaves do catálogo de textos (`…Key`). `view_card` é o cartão de visualização de uma consulta (resumo do dia, cardápio, treino, guia do exercício, treino concluído, evolução), e `session_action` é a ação que o app aplica na sessão de treino do aparelho (ADR-0065).
- **Fluxo de eventos:** a resposta de `CMD-SendMessage` é `text/event-stream`; schema de cada evento em [`stream/MessageStreamEvent.v1.json`](../../../codigo/contratos/agent/stream/MessageStreamEvent.v1.json).
- **Ação pendente:** confirmação e proposta guardam os commands exatos e um resumo deles; `CMD-ResolvePendingAction` executa esse conteúdo, com o token do usuário (ADR-0017, ADR-0054). Vale 5 minutos (confirmação) ou 30 minutos (proposta).
- **Privacidade:** o texto das conversas fica só na tabela do agente, cifrado, com retenção de 90 dias sem mensagens novas; nada dele vai para logs, métricas ou eventos (`RNF-AGENTE-PRIV-002`). O agente não publica eventos de domínio.

## Commands

| ID | Quem pode | Entrada principal | Resultado | Requisitos |
|---|---|---|---|---|
| `CMD-SendMessage` | self | `conversationId?`, `clientMessageId`, `text?`, `suggestionId?`, `attachmentId?`, `choice?`, `locale`, `inputMode?` (texto ou ditado; nenhum áudio, ADR-0064), `sessionContext?` (retrato da sessão de treino, só no modo treino, ADR-0065) | fluxo de eventos | RF-IA-CONVERSA-002, -011 a -015; RF-IA-LIMITES-015; RF-IA-TREINO-003, -005, -006 |
| `CMD-StopResponse` | self | `conversationId`, `messageId` | `ok` | RF-IA-CONVERSA-011 |
| `CMD-ResolvePendingAction` | self (quem recebeu o cartão) | `pendingActionId`, `decision` (`confirm` ou `reject`) | `state`, `actionId?` | RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-011, RF-IA-PLANOS-001, RF-IA-REGISTRO-001, RF-IA-RECEITA-001 |
| `CMD-UndoAssistantAction` | self (quem fez a ação), dentro de 10 minutos | `actionId` | `ok` | RF-IA-CONVERSA-005 |
| `CMD-DeleteConversation` | self | `conversationId` | `ok` | RF-IA-CONVERSA-009 |
| `CMD-DeleteAllConversations` | self | — | `ok` | RF-IA-CONVERSA-009 |
| `CMD-RateAssistantMessage` | self | `conversationId`, `messageId`, `rating?`, `reason?`, `shareConversation?` | `ok` | RF-IA-CONVERSA-017 |
| `CMD-ReportSessionAction` | self | `conversationId`, `messageId`, `action` (qual `session_action` da mensagem), `state` (`stale`, `failed` ou `undone`) | `ok` | RF-IA-TREINO-003 |
| `CMD-CreateAttachmentUpload` | self (adulto; dependente com conta quando a foto dele está liberada no ambiente, `RN-IA-CONVERSA-024`) | `contentType`, `sizeBytes` | `attachmentId`, `uploadUrl`, `expiresAt` | RF-IA-RECEITA-001, RF-IA-CONVERSA-014 |

## Queries

| ID | Quem pode | Parâmetros | Resultado | Requisitos |
|---|---|---|---|---|
| `QRY-GetAssistantStart` | self | — | `availability`, `limitResetsOn?`, `pausedUntil?`, `actingAs`, `suggestions`, `photoInput`, `activeWorkoutSession?` (só no web-app) | RF-IA-CONVERSA-001, -006, -012, -014, -018; RF-IA-TREINO-001 |
| `QRY-ListConversations` | self | `cursor?`, `limit?` | `items` (`conversationId`, `title`, `updatedAt`, `preview?`) | RF-IA-CONVERSA-009 |
| `QRY-GetConversation` | self | `conversationId` | `messages` em partes tipadas | RF-IA-CONVERSA-002, -004, -005, -007 a -011, -014, -016, -017; RF-IA-LIMITES-004, -005, -011, -014, -015; RF-IA-TREINO-001, -003, -005, -006, -007; RF-IA-PLANOS-001; RF-IA-REGISTRO-001; RF-IA-RECEITA-001; RF-IA-CARDAPIO-001 |
| `QRY-ListMyAssistantActions` | self | `cursor?`, `limit?` | `items` (`occurredAt`, `tool`, `summary`, `target?`, `outcome`, `confirmation`, `undone?`) | RF-IA-LIMITES-008, RF-IA-LIMITES-013 |

## Limites do laço por pedido (ADR-0063)

Aplicados pelo executor, fora do modelo: 8 chamadas de ferramenta, 6 chamadas ao modelo, 40 mil tokens de entrada e 60 s por pedido; 1 repetição em erro temporário; nenhuma em erro de permissão ou de validação; a mesma chamada não sai duas vezes; 2 correções de proposta. O corte chega ao cliente como `message.failed` ou `part.added` com `notice.kind = attempts` e gera o evento de telemetria `turn.limited`.

## Modo treino (ADR-0065)

O toque no painel do treino não chama o `api-agente`. Pedidos por fala ou texto levam `sessionContext`; quando a sessão vive no aparelho, a ferramenta `log_workout_set` (ou `finish_workout_session`, `discard_workout_session`) vira a parte `session_action`, que o app aplica se `sessionRevision` ainda for a atual. Sem sessão em andamento, `start_workout_session` vira a mesma parte com `action: start`, o treino (`workoutId`, ou `null` no treino livre) e o `sessionId` da sessão que o app cria no aparelho; o pedido seguinte leva essa sessão no `sessionContext` (`DEC-1539`). Se o app não aplica, porque a sessão mudou ou o aparelho falhou, ou se a pessoa desfaz, ele avisa por `CMD-ReportSessionAction` (`DEC-2817`): a parte guarda `state: stale`, `failed` ou `undone`, e a conversa reaberta e o modelo sabem que não ficou registrado. O aviso é de melhor esforço: sem rede ele se perde, e um app ou um serviço de antes dele segue como era. No web-app, o executor chama o command do `servico-saude`. Nenhum contrato do módulo 03 muda.

## Mudança proposta em contrato de outro serviço

| Contrato | Mudança | Depende de |
|---|---|---|
| `CMD-GenerateWeeklyMenu` (`nutrition`) | Campo opcional `options.constraints` (lista de até 10 pedidos: `exclude_category`, `exclude_food`, `pin_recipe`, `max_prep_minutes`), e avisos por pedido não atendido no resultado. Aditiva: quem não envia o campo não muda de comportamento | `IA-P-15`. O schema aprovado do módulo 02 **não foi alterado**; a mudança entra depois da decisão |

## Perguntas em aberto

- O registro de ações (`QRY-ListMyAssistantActions`) fica na tabela do agente ou num armazenamento de auditoria comum (`RNF-OBS-007`)? Proposta: tabela do agente, com retenção de 12 meses.
