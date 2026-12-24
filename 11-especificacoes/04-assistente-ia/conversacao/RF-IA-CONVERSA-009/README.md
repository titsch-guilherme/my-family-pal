---
id: ESP-RF-IA-CONVERSA-009
status: gerado
rf: RF-IA-CONVERSA-009
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-IA-CONVERSA-009 — Histórico de conversas

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-CONVERSA-009](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-009--histórico-de-conversas-decidido-em-2026-12-07-pq-039) · capacidade `conversacao` · revisão: aprovado em 2026-12-13-r02 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `api-agente` | [api-agente.md](api-agente.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-ListConversations` ([ListConversations.v1.json](../../../../codigo/contratos/agent/queries/ListConversations.v1.json)), `QRY-GetConversation` ([GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json)), `CMD-DeleteConversation` ([DeleteConversation.v1.json](../../../../codigo/contratos/agent/commands/DeleteConversation.v1.json)), `CMD-DeleteAllConversations` ([DeleteAllConversations.v1.json](../../../../codigo/contratos/agent/commands/DeleteAllConversations.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `api-agente`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Assistente](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/README.md), [HistoricoConversas](../../../../05-design/telas/3-aprovado/assistente-ia/HistoricoConversas/README.md) · componentes do design system: Avatar, Badge, Banner, Button, ChatBubble, Checkbox, Chip, Composer, ConfirmCard, EmptyState, IconButton, ListItem, NavigationRail, ProposalCard, RestTimer, Snackbar, StatGroup, StepProgress, TabBar, TopBar, ViewCard, WorkoutCoach
