---
id: ESP-RF-SAU-EXERCICIO-004
status: gerado
rf: RF-SAU-EXERCICIO-004
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-20
---

# RF-SAU-EXERCICIO-004 — Editar e excluir exercício personalizado

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXERCICIO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-004--editar-e-excluir-exercício-personalizado) · capacidade `exercicios` · revisão: aprovado em 2026-12-11-r07 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-DeleteCustomExercise` ([DeleteCustomExercise.v1.json](../../../../codigo/contratos/health/commands/DeleteCustomExercise.v1.json)), `CMD-UpdateCustomExercise` ([UpdateCustomExercise.v1.json](../../../../codigo/contratos/health/commands/UpdateCustomExercise.v1.json)), `EVT-CustomExerciseDeleted` ([CustomExerciseDeleted.v1.json](../../../../codigo/contratos/health/events/CustomExerciseDeleted.v1.json)), `EVT-CustomExerciseUpdated` ([CustomExerciseUpdated.v1.json](../../../../codigo/contratos/health/events/CustomExerciseUpdated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[BibliotecaExercicios](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md) · fluxos: [01-montar-plano](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/01-montar-plano/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MuscleMap, NavigationRail, SegmentedControl, Sheet, TopBar
