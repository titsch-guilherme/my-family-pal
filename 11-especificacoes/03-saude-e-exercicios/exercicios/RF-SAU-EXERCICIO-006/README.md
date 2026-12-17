---
id: ESP-RF-SAU-EXERCICIO-006
status: gerado
rf: RF-SAU-EXERCICIO-006
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-16
---

# RF-SAU-EXERCICIO-006 — Recordes pessoais por exercício

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXERCICIO-006](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-006--recordes-pessoais-por-exercício) · capacidade `exercicios` · revisão: aprovado em 2026-12-09-r02 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-DeleteWorkoutSession` ([DeleteWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/DeleteWorkoutSession.v1.json)), `CMD-UpdateWorkoutSession` ([UpdateWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSession.v1.json)), `QRY-ListPersonalRecords` ([ListPersonalRecords.v1.json](../../../../codigo/contratos/health/queries/ListPersonalRecords.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[BibliotecaExercicios](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md), [ResumoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MuscleMap, NavigationRail, SegmentedControl, Sheet, Snackbar, StatGroup, StepProgress, TopBar
