---
id: ESP-RF-SAU-TREINO-007
status: gerado
rf: RF-SAU-TREINO-007
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-19
---

# RF-SAU-TREINO-007 — Registrar sessão de treino realizada

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-TREINO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-007--registrar-sessão-de-treino-realizada) · capacidade `treinos` · revisão: aprovado em 2026-12-19-r31 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | a atualizar | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-DeleteWorkoutSession` ([DeleteWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/DeleteWorkoutSession.v1.json)), `CMD-LogWorkoutSession` ([LogWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/LogWorkoutSession.v1.json)), `CMD-UpdateWorkoutSession` ([UpdateWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSession.v1.json)), `EVT-WorkoutSessionCompleted` ([WorkoutSessionCompleted.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionCompleted.v1.json)), `EVT-WorkoutSessionDeleted` ([WorkoutSessionDeleted.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionDeleted.v1.json)), `EVT-WorkoutSessionUpdated` ([WorkoutSessionUpdated.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionUpdated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[ResumoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md), [TreinosPlano](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MuscleMap, NavigationRail, SegmentedControl, SetRow, Sheet, Snackbar, StatGroup, StepProgress, TabBar, TopBar
