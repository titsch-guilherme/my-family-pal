---
id: ESP-RF-SAU-TREINO-015
status: gerado
rf: RF-SAU-TREINO-015
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-17
---

# RF-SAU-TREINO-015 — Descanso por exercício e duração estimada do treino

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-TREINO-015](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-015--descanso-por-exercício-e-duração-estimada-do-treino) · capacidade `treinos` · revisão: aprovado em 2026-12-09-r02 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-015.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-CreateWorkout` ([CreateWorkout.v1.json](../../../../codigo/contratos/health/commands/CreateWorkout.v1.json)), `CMD-UpdateWorkout` ([UpdateWorkout.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkout.v1.json)), `QRY-GetWorkout` ([GetWorkout.v1.json](../../../../codigo/contratos/health/queries/GetWorkout.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[TreinosPlano](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) · fluxos: [01-montar-plano](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/01-montar-plano/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, SetRow, Sheet, Snackbar, TabBar, TopBar
