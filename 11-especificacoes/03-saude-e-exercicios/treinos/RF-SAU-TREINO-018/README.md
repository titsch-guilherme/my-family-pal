---
id: ESP-RF-SAU-TREINO-018
status: gerado
rf: RF-SAU-TREINO-018
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-20
---

# RF-SAU-TREINO-018 — Planos de treino da família: arquivar, escolher e excluir

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-TREINO-018](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-018--planos-de-treino-da-família-arquivar-escolher-e-excluir) · capacidade `treinos` · revisão: aprovado em 2026-12-19-r31 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-018.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | a atualizar | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`QRY-ListWorkoutPlans` ([ListWorkoutPlans.v1.json](../../../../codigo/contratos/health/queries/ListWorkoutPlans.v1.json)), `CMD-ArchiveWorkoutPlan` ([ArchiveWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/ArchiveWorkoutPlan.v1.json)), `CMD-ChooseWorkoutPlan` ([ChooseWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/ChooseWorkoutPlan.v1.json)), `CMD-DeleteWorkoutPlan` ([DeleteWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/DeleteWorkoutPlan.v1.json)), `EVT-WorkoutPlanArchived` ([WorkoutPlanArchived.v1.json](../../../../codigo/contratos/health/events/WorkoutPlanArchived.v1.json)), `EVT-WorkoutPlanDeleted` ([WorkoutPlanDeleted.v1.json](../../../../codigo/contratos/health/events/WorkoutPlanDeleted.v1.json)), `EVT-WorkoutCopied` ([WorkoutCopied.v1.json](../../../../codigo/contratos/health/events/WorkoutCopied.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[TreinosPlano](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, SetRow, Sheet, Snackbar, TabBar, TopBar
