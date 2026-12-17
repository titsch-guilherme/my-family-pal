---
id: ESP-RF-SAU-PROGRESSO-007
status: gerado
rf: RF-SAU-PROGRESSO-007
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-17
---

# RF-SAU-PROGRESSO-007 — Registrar uma avaliação corporal (várias medidas na mesma data; 3 ou 7 dobras, circunferências)

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-PROGRESSO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-007--registrar-uma-avaliação-corporal) · capacidade `progresso` · revisão: aprovado em 2026-12-10-r03 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-DeleteBodyAssessment` ([DeleteBodyAssessment.v1.json](../../../../codigo/contratos/health/commands/DeleteBodyAssessment.v1.json)), `CMD-RecordBodyAssessment` ([RecordBodyAssessment.v1.json](../../../../codigo/contratos/health/commands/RecordBodyAssessment.v1.json)), `EVT-BodyAssessmentDeleted` ([BodyAssessmentDeleted.v1.json](../../../../codigo/contratos/health/events/BodyAssessmentDeleted.v1.json)), `EVT-BodyAssessmentRecorded` ([BodyAssessmentRecorded.v1.json](../../../../codigo/contratos/health/events/BodyAssessmentRecorded.v1.json)), `EVT-ProgressEntryDeleted` ([ProgressEntryDeleted.v1.json](../../../../codigo/contratos/health/events/ProgressEntryDeleted.v1.json)), `EVT-ProgressRecorded` ([ProgressRecorded.v1.json](../../../../codigo/contratos/health/events/ProgressRecorded.v1.json)), `QRY-ListBodyAssessments` ([ListBodyAssessments.v1.json](../../../../codigo/contratos/health/queries/ListBodyAssessments.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[AvaliacaoCorporal](../../../../05-design/telas/3-aprovado/saude-e-exercicios/AvaliacaoCorporal/README.md) · componentes do design system: ActionDock, Banner, Button, Checkbox, Field, IconButton, ListItem, NavigationRail, SegmentedControl, TabBar, TopBar
