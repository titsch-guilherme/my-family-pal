---
id: ESP-RF-TAR-LEMBRETE-001
status: gerado
rf: RF-TAR-LEMBRETE-001
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes]
afeta: [servico-notificacoes, app-android, app-ios]
atualizado: 2026-12-31
---

# RF-TAR-LEMBRETE-001 — Ligar os lembretes no aparelho

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-TAR-LEMBRETE-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-001--ligar-os-lembretes-no-aparelho-decidido-em-2026-12-24-tar-p-13) · capacidade `lembretes` · revisão: aprovado em 2026-12-24-r03 · registro de validação: `06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-notificacoes` | [servico-notificacoes.md](servico-notificacoes.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-RegisterDevice` ([RegisterDevice.v1.json](../../../../codigo/contratos/notifications/commands/RegisterDevice.v1.json)), `CMD-UnregisterDevice` ([UnregisterDevice.v1.json](../../../../codigo/contratos/notifications/commands/UnregisterDevice.v1.json)), `EVT-DeviceRegistered` ([DeviceRegistered.v1.json](../../../../codigo/contratos/notifications/events/DeviceRegistered.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-notificacoes`, `app-android`, `app-ios`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-notificacoes` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Lembretes](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Lembretes/README.md) · componentes do design system: ActionDock, Banner, Button, Checkbox, DatePicker, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar
