---
id: ESP-RF-INI-ATALHO-002
status: gerado
rf: RF-INI-ATALHO-002
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-INI-ATALHO-002 — Escolher os atalhos junto com a navegação

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-INI-ATALHO-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario/README.md#rf-ini-atalho-002--escolher-os-atalhos-junto-com-a-navegação-decidido-em-2026-12-10-app-p-07) · capacidade `atalhos` · revisão: aprovado em 2026-12-10-r02 · registro de validação: `06-qualidade/validacoes/07-inicio/atalhos/RF-INI-ATALHO-002.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-UpdateMyPreferences` ([UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json)), `QRY-GetMyPreferences` ([GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[NavegacaoPrincipal](../../../../05-design/telas/3-aprovado/compartilhado/NavegacaoPrincipal/README.md) · componentes do design system: ActionDock, Avatar, Badge, Button, Checkbox, Chip, IconButton, ListItem, NavigationRail, ProgressBar, SegmentedControl, Sheet, Snackbar, TabBar, TopBar
