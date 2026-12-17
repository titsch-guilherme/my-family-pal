---
id: ESP-RF-INI-PASSOS-001
status: gerado
rf: RF-INI-PASSOS-001
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-17
---

# RF-INI-PASSOS-001 — Sugerir os primeiros passos

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-INI-PASSOS-001](../../../../01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos/historias-de-usuario/README.md#rf-ini-passos-001--sugerir-os-primeiros-passos-decidido-em-2026-12-10-ini-p-01) · capacidade `primeiros-passos` · revisão: aprovado em 2026-12-10-r02 · registro de validação: `06-qualidade/validacoes/07-inicio/primeiros-passos/RF-INI-PASSOS-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`QRY-GetMyContext` ([GetMyContext.v1.json](../../../../codigo/contratos/family/queries/GetMyContext.v1.json)), `QRY-ListFamilyMembers` ([ListFamilyMembers.v1.json](../../../../codigo/contratos/family/queries/ListFamilyMembers.v1.json)), `QRY-SearchRecipes` ([SearchRecipes.v1.json](../../../../codigo/contratos/nutrition/queries/SearchRecipes.v1.json)), `QRY-ListWorkouts` ([ListWorkouts.v1.json](../../../../codigo/contratos/health/queries/ListWorkouts.v1.json)), `QRY-ListConversations` ([ListConversations.v1.json](../../../../codigo/contratos/agent/queries/ListConversations.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Inicio](../../../../05-design/telas/3-aprovado/inicio/Inicio/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Composer, IconButton, ListItem, NavigationRail, Snackbar, TabBar, TopBar
