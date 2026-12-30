---
id: ESP-RF-SAU-EXECUCAO-016
status: gerado
rf: RF-SAU-EXECUCAO-016
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-30
---

# RF-SAU-EXECUCAO-016 — Marcar a série por tempo com cronômetro ou contagem regressiva

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXECUCAO-016](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-016--marcar-a-série-por-tempo-com-cronômetro-ou-contagem-regressiva) · capacidade `execucao-de-treino` · revisão: aprovado em 2026-12-24-r35 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-016.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | implementada | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-LogWorkoutSet` ([LogWorkoutSet.v1.json](../../../../codigo/contratos/health/commands/LogWorkoutSet.v1.json)), `CMD-UpdateWorkoutSessionDraft` ([UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json)), `QRY-GetExercise` ([GetExercise.v1.json](../../../../codigo/contratos/health/queries/GetExercise.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[ExecucaoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md) · componentes do design system: Banner, Button, Chip, EmptyState, IconButton, ListItem, NavigationRail, RestTimer, SetRow, SetTimer, Sheet, StepProgress, TopBar
