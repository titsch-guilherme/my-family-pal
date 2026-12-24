---
id: ESP-RF-IA-PLANOS-001
status: gerado
rf: RF-IA-PLANOS-001
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino]
afeta: [servico-saude, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-IA-PLANOS-001 — Sugerir e montar um plano de treino

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-PLANOS-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino/historias-de-usuario/README.md#rf-ia-planos-001--sugerir-e-montar-um-plano-de-treino) · capacidade `planos-de-treino` · revisão: aprovado em 2026-12-13-r02 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/planos-de-treino/RF-IA-PLANOS-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | a fazer | pronta |
| `api-agente` | [api-agente.md](api-agente.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`QRY-GetConversation` ([GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json)), `CMD-ResolvePendingAction` ([ResolvePendingAction.v1.json](../../../../codigo/contratos/agent/commands/ResolvePendingAction.v1.json)), `CMD-CreateWorkout` ([CreateWorkout.v1.json](../../../../codigo/contratos/health/commands/CreateWorkout.v1.json)), `CMD-SetWorkoutPlan` ([SetWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/SetWorkoutPlan.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `api-agente`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Assistente](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/README.md) · componentes do design system: Avatar, Badge, Banner, Button, ChatBubble, Checkbox, Chip, Composer, ConfirmCard, EmptyState, IconButton, NavigationRail, ProposalCard, RestTimer, StatGroup, StepProgress, TabBar, TopBar, ViewCard, WorkoutCoach
