---
id: ESP-RF-INI-PASSOS-004
status: gerado
rf: RF-INI-PASSOS-004
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# RF-INI-PASSOS-004 — Guia por módulo no Início

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-INI-PASSOS-004](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario/README.md#rf-ini-passos-004--guia-por-módulo-no-início) · capacidade `primeiros-passos` · revisão: aprovado em 2026-12-20-r10 · registro de validação: `06-qualidade/validacoes/07-inicio/primeiros-passos/RF-INI-PASSOS-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`QRY-ListFamilyMembers` ([ListFamilyMembers.v1.json](../../../../codigo/contratos/family/queries/ListFamilyMembers.v1.json)), `QRY-ListConversations` ([ListConversations.v1.json](../../../../codigo/contratos/agent/queries/ListConversations.v1.json)), `QRY-GetHomeNutritionSummary` ([GetHomeNutritionSummary.v1.json](../../../../codigo/contratos/nutrition/queries/GetHomeNutritionSummary.v1.json)), `QRY-GetHomeHealthSummary` ([GetHomeHealthSummary.v1.json](../../../../codigo/contratos/health/queries/GetHomeHealthSummary.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[InicioPainel](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Composer, EnergySummaryCompact, IconButton, NavigationRail, SegmentedControl, SetupGuide, TabBar, TopBar, Widget
