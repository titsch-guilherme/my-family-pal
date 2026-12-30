---
id: ESP-RF-SAU-EXECUCAO-009
status: gerado
rf: RF-SAU-EXECUCAO-009
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-30
---

# RF-SAU-EXECUCAO-009 — Retomar sessão interrompida

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXECUCAO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-009--retomar-sessão-interrompida) · capacidade `execucao-de-treino` · revisão: aprovado em 2026-12-09-r02 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | implementada | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | implementada | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-DiscardWorkoutSession` ([DiscardWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/DiscardWorkoutSession.v1.json)), `CMD-FinishWorkoutSession` ([FinishWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/FinishWorkoutSession.v1.json)), `CMD-UpdateWorkoutSessionDraft` ([UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json)), `QRY-GetActiveWorkoutSession` ([GetActiveWorkoutSession.v1.json](../../../../codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json)), `QRY-GetExerciseHistory` ([GetExerciseHistory.v1.json](../../../../codigo/contratos/health/queries/GetExerciseHistory.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[ExecucaoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md), [ResumoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md) · fluxos: [02-fazer-treino-guiado](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md) · componentes do design system: ActionDock, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MuscleMap, NavigationRail, RestTimer, SetRow, SetTimer, Sheet, Snackbar, StatGroup, StepProgress, TopBar
