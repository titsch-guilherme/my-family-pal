---
id: ESP-RF-SAU-PROGRESSO-001
status: gerado
rf: RF-SAU-PROGRESSO-001
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-17
---

# RF-SAU-PROGRESSO-001 — Registrar progresso em um objetivo

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-PROGRESSO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-001--registrar-progresso-em-um-objetivo) · capacidade `progresso` · revisão: aprovado em 2026-12-09-r02 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-RecordProgress` ([RecordProgress.v1.json](../../../../codigo/contratos/health/commands/RecordProgress.v1.json)), `EVT-ProgressRecorded` ([ProgressRecorded.v1.json](../../../../codigo/contratos/health/events/ProgressRecorded.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Progresso](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Progresso/README.md) · componentes do design system: ActionDock, Avatar, Banner, Button, Card, Chip, Field, IconButton, ListItem, NavigationRail, ProgressBar, ProgressChart, SegmentedControl, Sheet, Snackbar, StatGroup, TabBar, TopBar
