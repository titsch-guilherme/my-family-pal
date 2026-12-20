---
id: ESP-RF-SAU-EXERCICIO-003
status: gerado
rf: RF-SAU-EXERCICIO-003
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2026-12-19
---

# RF-SAU-EXERCICIO-003 — Criar exercício personalizado da família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXERCICIO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-003--criar-exercício-personalizado-da-família) · capacidade `exercicios` · revisão: aprovado em 2026-12-19-r31 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | a atualizar | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a atualizar | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a atualizar | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a atualizar | bloqueada |

## Contratos (costura entre componentes)

`CMD-CreateCustomExercise` ([CreateCustomExercise.v1.json](../../../../codigo/contratos/health/commands/CreateCustomExercise.v1.json)), `EVT-CustomExerciseCreated` ([CustomExerciseCreated.v1.json](../../../../codigo/contratos/health/events/CustomExerciseCreated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-saude`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-saude` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[BibliotecaExercicios](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md) · fluxos: [01-montar-plano](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/01-montar-plano/README.md) · componentes do design system: ActionDock, Badge, Banner, Button, Card, Checkbox, Chip, EmptyState, Field, IconButton, ListItem, MuscleMap, NavigationRail, SegmentedControl, Sheet, TopBar
