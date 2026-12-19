---
id: ESP-RF-SAU-EXECUCAO-013
status: gerado
rf: RF-SAU-EXECUCAO-013
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-19
---

# RF-SAU-EXECUCAO-013 — Carga na unidade do usuário

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXECUCAO-013](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-013--carga-na-unidade-do-usuário) · capacidade `execucao-de-treino` · revisão: aprovado em 2026-12-19-r28 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-013.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-GetMyPreferences` ([GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json)), `CMD-UpdateWorkoutSessionDraft` ([UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json)), `CMD-UpdateWorkout` ([UpdateWorkout.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkout.v1.json)), `QRY-GetWorkoutSessionSummary` ([GetWorkoutSessionSummary.v1.json](../../../../codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json)), `QRY-GetExerciseHistory` ([GetExerciseHistory.v1.json](../../../../codigo/contratos/health/queries/GetExerciseHistory.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[BibliotecaExercicios](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md), [ExecucaoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md), [ResumoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md), [TreinosPlano](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MuscleMap, NavigationRail, RestTimer, SegmentedControl, SetRow, Sheet, Snackbar, StatGroup, StepProgress, TabBar, TopBar
