---
id: ESP-RF-TAR-LEMBRETE-005
status: gerado
rf: RF-TAR-LEMBRETE-005
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes]
afeta: [servico-notificacoes, app-android, app-ios, web-app]
atualizado: 2026-12-31
---

# RF-TAR-LEMBRETE-005 — Escolher quais lembretes receber

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-LEMBRETE-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-005--escolher-quais-lembretes-receber-decidido-em-2026-12-24-tar-p-14) · capacidade `lembretes` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-notificacoes` | [servico-notificacoes.md](servico-notificacoes.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-GetReminderPreferences` ([GetReminderPreferences.v1.json](../../../../codigo/contratos/notifications/queries/GetReminderPreferences.v1.json)), `CMD-UpdateReminderPreferences` ([UpdateReminderPreferences.v1.json](../../../../codigo/contratos/notifications/commands/UpdateReminderPreferences.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-notificacoes`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-notificacoes` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Lembretes](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Lembretes/README.md) · componentes do design system: ActionDock, Banner, Button, Checkbox, DatePicker, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar
