---
id: ESP-RF-SAU-TREINO-019
status: gerado
rf: RF-SAU-TREINO-019
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-30
---

# RF-SAU-TREINO-019 — Padrões de série do membro

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-TREINO-019](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-019--padrões-de-série-do-membro) · capacidade `treinos` · revisão: aprovado em 2026-12-24-r35 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-019.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | implementada | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-SetTrainingDefaults` ([SetTrainingDefaults.v1.json](../../../../codigo/contratos/health/commands/SetTrainingDefaults.v1.json)), `QRY-GetTrainingDefaults` ([GetTrainingDefaults.v1.json](../../../../codigo/contratos/health/queries/GetTrainingDefaults.v1.json)), `EVT-TrainingDefaultsSet` ([TrainingDefaultsSet.v1.json](../../../../codigo/contratos/health/events/TrainingDefaultsSet.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md), [Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) · componentes do design system: Avatar, Badge, Button, Card, Checkbox, Field, IconButton, ListItem, NavigationRail, SegmentedControl, Sheet, Snackbar, TopBar
