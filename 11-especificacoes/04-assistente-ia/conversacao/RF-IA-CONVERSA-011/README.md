---
id: ESP-RF-IA-CONVERSA-011
status: gerado
rf: RF-IA-CONVERSA-011
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-IA-CONVERSA-011 — Resposta em tempo real, com opção de parar

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-CONVERSA-011](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-011--resposta-em-tempo-real-com-opção-de-parar) · capacidade `conversacao` · revisão: aprovado em 2026-12-13-r02 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-011.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `api-agente` | [api-agente.md](api-agente.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-SendMessage` ([SendMessage.v1.json](../../../../codigo/contratos/agent/commands/SendMessage.v1.json)), `CMD-StopResponse` ([StopResponse.v1.json](../../../../codigo/contratos/agent/commands/StopResponse.v1.json)), `QRY-GetConversation` ([GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `api-agente`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Assistente](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/README.md) · componentes do design system: Avatar, Badge, Banner, Button, ChatBubble, Checkbox, Chip, Composer, ConfirmCard, EmptyState, IconButton, NavigationRail, ProposalCard, RestTimer, StatGroup, StepProgress, TabBar, TopBar, ViewCard, WorkoutCoach
