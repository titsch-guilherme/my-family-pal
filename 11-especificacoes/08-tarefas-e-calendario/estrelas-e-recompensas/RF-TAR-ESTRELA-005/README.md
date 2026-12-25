---
id: ESP-RF-TAR-ESTRELA-005
status: gerado
rf: RF-TAR-ESTRELA-005
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-TAR-ESTRELA-005 — Resgatar uma recompensa

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-ESTRELA-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-005--resgatar-uma-recompensa-decidido-em-2026-12-24-tar-p-22) · capacidade `estrelas-e-recompensas` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/estrelas-e-recompensas/RF-TAR-ESTRELA-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-tarefas-e-calendario` | [servico-tarefas-e-calendario.md](servico-tarefas-e-calendario.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-RedeemReward` ([RedeemReward.v1.json](../../../../codigo/contratos/planner/commands/RedeemReward.v1.json)), `CMD-DecideRewardRequest` ([DecideRewardRequest.v1.json](../../../../codigo/contratos/planner/commands/DecideRewardRequest.v1.json)), `EVT-RewardRequested` ([RewardRequested.v1.json](../../../../codigo/contratos/planner/events/RewardRequested.v1.json)), `EVT-RewardRedeemed` ([RewardRedeemed.v1.json](../../../../codigo/contratos/planner/events/RewardRedeemed.v1.json)), `EVT-RewardRequestDeclined` ([RewardRequestDeclined.v1.json](../../../../codigo/contratos/planner/events/RewardRequestDeclined.v1.json)), `EVT-StarsChanged` ([StarsChanged.v1.json](../../../../codigo/contratos/planner/events/StarsChanged.v1.json)), `QRY-ListRewards` ([ListRewards.v1.json](../../../../codigo/contratos/planner/queries/ListRewards.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-tarefas-e-calendario`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-tarefas-e-calendario` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Recompensas](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Recompensas/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Chip, EmptyState, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TaskItem, TopBar
