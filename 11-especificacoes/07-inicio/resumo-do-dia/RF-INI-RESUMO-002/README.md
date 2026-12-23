---
id: ESP-RF-INI-RESUMO-002
status: gerado
rf: RF-INI-RESUMO-002
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# RF-INI-RESUMO-002 — Pilha de avisos que pedem ação

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-INI-RESUMO-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-002--pilha-de-avisos-que-pedem-ação) · capacidade `resumo-do-dia` · revisão: aprovado em 2026-12-10-r02 · registro de validação: `06-qualidade/validacoes/07-inicio/resumo-do-dia/RF-INI-RESUMO-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`QRY-ListPendingInvites` ([ListPendingInvites.v1.json](../../../../codigo/contratos/family/queries/ListPendingInvites.v1.json)), `QRY-GetWeeklyMenu` ([GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json)), `CMD-UpdateMyPreferences` ([UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json)), `QRY-GetMyPreferences` ([GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Inicio](../../../../05-design/telas/3-aprovado/inicio/Inicio/README.md), [InicioPainel](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Composer, EnergySummaryCompact, IconButton, ListItem, NavigationRail, SegmentedControl, SetupGuide, Snackbar, TabBar, TopBar, Widget
