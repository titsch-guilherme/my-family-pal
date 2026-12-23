---
id: ESP-RF-INI-PAINEL-004
status: gerado
rf: RF-INI-PAINEL-004
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# RF-INI-PAINEL-004 — Widget Treino de hoje

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-INI-PAINEL-004](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario/README.md#rf-ini-painel-004--widget-treino-de-hoje) · capacidade `painel-da-familia` · revisão: aprovado em 2026-12-20-r10 · registro de validação: `06-qualidade/validacoes/07-inicio/painel-da-familia/RF-INI-PAINEL-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`QRY-GetHomeHealthSummary` ([GetHomeHealthSummary.v1.json](../../../../codigo/contratos/health/queries/GetHomeHealthSummary.v1.json)), `QRY-GetActiveWorkoutSession` ([GetActiveWorkoutSession.v1.json](../../../../codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json)), `QRY-ListFamilyMembers` ([ListFamilyMembers.v1.json](../../../../codigo/contratos/family/queries/ListFamilyMembers.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[InicioPainel](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Composer, EnergySummaryCompact, IconButton, NavigationRail, SegmentedControl, SetupGuide, TabBar, TopBar, Widget
