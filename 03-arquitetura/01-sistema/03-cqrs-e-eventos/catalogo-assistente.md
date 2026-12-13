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
- **Mensagens em partes tipadas** (ADR-0056): `text`, `attachment`, `tool_status`, `result_card`, `confirmation`, `proposal`, `choice`, `device_action`, `notice`. Só `text` vem do modelo; o resto é montado pelo sistema. Rótulos fixos trafegam como chaves do catálogo de textos (`…Key`).
- **Fluxo de eventos:** a resposta de `CMD-SendMessage` é `text/event-stream`; schema de cada evento em [`stream/MessageStreamEvent.v1.json`](../../../codigo/contratos/agent/stream/MessageStreamEvent.v1.json).
- **Ação pendente:** confirmação e proposta guardam os commands exatos e um resumo deles; `CMD-ResolvePendingAction` executa esse conteúdo, com o token do usuário (ADR-0017, ADR-0054). Vale 5 minutos (confirmação) ou 30 minutos (proposta).
- **Privacidade:** o texto das conversas fica só na tabela do agente, cifrado, com retenção de 90 dias sem mensagens novas; nada dele vai para logs, métricas ou eventos (`RNF-AGENTE-PRIV-002`). O agente não publica eventos de domínio.

## Commands

| ID | Quem pode | Entrada principal | Resultado | Requisitos |
|---|---|---|---|---|
| `CMD-SendMessage` | self | `conversationId?`, `clientMessageId`, `text?`, `suggestionId?`, `attachmentId?`, `choice?`, `locale` | fluxo de eventos | RF-IA-CONVERSA-002, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013 |
| `CMD-StopResponse` | self | `conversationId`, `messageId` | `ok` | RF-IA-CONVERSA-011 |
| `CMD-ResolvePendingAction` | self (quem recebeu o cartão) | `pendingActionId`, `decision` (`confirm` ou `reject`) | `state`, `actionId?` | RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-011, RF-IA-PLANOS-001, RF-IA-REGISTRO-001, RF-IA-RECEITA-001 |
| `CMD-UndoAssistantAction` | self (quem fez a ação), dentro de 10 minutos | `actionId` | `ok` | RF-IA-CONVERSA-005 |
| `CMD-DeleteConversation` | self | `conversationId` | `ok` | RF-IA-CONVERSA-009 |
| `CMD-DeleteAllConversations` | self | — | `ok` | RF-IA-CONVERSA-009 |
| `CMD-CreateAttachmentUpload` | self (adulto) | `contentType`, `sizeBytes` | `attachmentId`, `uploadUrl`, `expiresAt` | RF-IA-RECEITA-001 |

## Queries

| ID | Quem pode | Parâmetros | Resultado | Requisitos |
|---|---|---|---|---|
| `QRY-GetAssistantStart` | self | — | `availability`, `limitResetsOn?`, `actingAs`, `suggestions`, `photoInput` | RF-IA-CONVERSA-001, RF-IA-CONVERSA-006, RF-IA-CONVERSA-012 |
| `QRY-ListConversations` | self | `cursor?`, `limit?` | `items` (`conversationId`, `title`, `updatedAt`, `preview?`) | RF-IA-CONVERSA-009 |
| `QRY-GetConversation` | self | `conversationId` | `messages` em partes tipadas | RF-IA-CONVERSA-002, -004, -005, -007 a -011; RF-IA-LIMITES-004, -005, -011, -014; RF-IA-PLANOS-001; RF-IA-REGISTRO-001; RF-IA-RECEITA-001; RF-IA-CARDAPIO-001 |
| `QRY-ListMyAssistantActions` | self | `cursor?`, `limit?` | `items` (`occurredAt`, `tool`, `summary`, `target?`, `outcome`, `confirmation`, `undone?`) | RF-IA-LIMITES-008, RF-IA-LIMITES-013 |

## Mudança proposta em contrato de outro serviço

| Contrato | Mudança | Depende de |
|---|---|---|
| `CMD-GenerateWeeklyMenu` (`nutrition`) | Campo opcional `options.constraints` (lista de até 10 pedidos: `exclude_category`, `exclude_food`, `pin_recipe`, `max_prep_minutes`), e avisos por pedido não atendido no resultado. Aditiva: quem não envia o campo não muda de comportamento | `IA-P-15`. O schema aprovado do módulo 02 **não foi alterado**; a mudança entra depois da decisão |

## Perguntas em aberto

- O registro de ações (`QRY-ListMyAssistantActions`) fica na tabela do agente ou num armazenamento de auditoria comum (`RNF-OBS-007`)? Proposta: tabela do agente, com retenção de 12 meses.
