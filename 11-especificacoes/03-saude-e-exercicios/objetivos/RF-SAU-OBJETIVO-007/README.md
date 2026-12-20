---
id: ESP-RF-SAU-OBJETIVO-007
status: gerado
rf: RF-SAU-OBJETIVO-007
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-19
---

# RF-SAU-OBJETIVO-007 — Gerenciar os objetivos de um dependente

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-OBJETIVO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos/historias-de-usuario/README.md#rf-sau-objetivo-007--gerenciar-os-objetivos-de-um-dependente) · capacidade `objetivos` · revisão: aprovado em 2026-12-09-r02 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/objetivos/RF-SAU-OBJETIVO-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-CreateGoal` ([CreateGoal.v1.json](../../../../codigo/contratos/health/commands/CreateGoal.v1.json)), `QRY-ListGoals` ([ListGoals.v1.json](../../../../codigo/contratos/health/queries/ListGoals.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Objetivos](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/README.md), [Progresso](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Progresso/README.md) · componentes do design system: ActionDock, Avatar, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, ProgressBar, ProgressChart, SegmentedControl, SessionBar, Sheet, Snackbar, StatGroup, TabBar, TopBar
