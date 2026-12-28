---
id: ESP-RF-SAU-EXERCICIO-007
status: gerado
rf: RF-SAU-EXERCICIO-007
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# RF-SAU-EXERCICIO-007 — Vídeo de execução do exercício (link do YouTube da família)

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXERCICIO-007](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-007--vídeo-de-execução-do-exercício) · capacidade `exercicios` · revisão: aprovado em 2026-12-19-r31 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-SetExerciseVideo` ([SetExerciseVideo.v1.json](../../../../codigo/contratos/health/commands/SetExerciseVideo.v1.json)), `EVT-ExerciseVideoSet` ([ExerciseVideoSet.v1.json](../../../../codigo/contratos/health/events/ExerciseVideoSet.v1.json)), `QRY-GetExercise` ([GetExercise.v1.json](../../../../codigo/contratos/health/queries/GetExercise.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[BibliotecaExercicios](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MuscleMap, NavigationRail, SegmentedControl, Sheet, TopBar
