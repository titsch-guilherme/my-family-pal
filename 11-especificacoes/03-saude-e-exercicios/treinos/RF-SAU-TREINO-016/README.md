---
id: ESP-RF-SAU-TREINO-016
status: gerado
rf: RF-SAU-TREINO-016
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-17
---

# RF-SAU-TREINO-016 — Copiar treino ou plano para outro membro da família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-TREINO-016](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-016--copiar-treino-ou-plano-para-outro-membro-da-família) · capacidade `treinos` · revisão: aprovado em 2026-12-09-r02 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-016.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-CopyWorkout` ([CopyWorkout.v1.json](../../../../codigo/contratos/health/commands/CopyWorkout.v1.json)), `EVT-WorkoutCopied` ([WorkoutCopied.v1.json](../../../../codigo/contratos/health/events/WorkoutCopied.v1.json)), `EVT-WorkoutCreated` ([WorkoutCreated.v1.json](../../../../codigo/contratos/health/events/WorkoutCreated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[TreinosPlano](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) · fluxos: [01-montar-plano](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/01-montar-plano/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, SetRow, Sheet, Snackbar, TabBar, TopBar
