---
id: ESP-RF-SAU-EXECUCAO-004
status: gerado
rf: RF-SAU-EXECUCAO-004
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [servico-saude, app-android, app-ios, web-app]
atualizado: 2027-01-01
---

# RF-SAU-EXECUCAO-004 — Timer de descanso

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-SAU-EXECUCAO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-004--timer-de-descanso) · capacidade `execucao-de-treino` · revisão: aprovado em 2026-12-31-r42 · registro de validação: `06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | implementada | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | implementada | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

sem contrato (timer no aparelho, ADR-0039)

## Ordem e paralelismo

Sem contrato: os componentes (`servico-saude`, `app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[ExecucaoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md) · fluxos: [02-fazer-treino-guiado](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md) · componentes do design system: Banner, Button, Chip, EmptyState, IconButton, ListItem, NavigationRail, RestTimer, SetRow, SetTimer, Sheet, StepProgress, TopBar
