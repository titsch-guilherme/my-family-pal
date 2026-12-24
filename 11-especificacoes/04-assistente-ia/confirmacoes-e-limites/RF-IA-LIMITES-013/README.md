---
id: ESP-RF-IA-LIMITES-013
status: gerado
rf: RF-IA-LIMITES-013
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# RF-IA-LIMITES-013 — Tela "Ações do assistente"

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-LIMITES-013](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-013--tela-ações-do-assistente) · capacidade `confirmacoes-e-limites` · revisão: aprovado em 2026-12-13-r02 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/confirmacoes-e-limites/RF-IA-LIMITES-013.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `api-agente` | [api-agente.md](api-agente.md) | em implementação | pronta |
| `app-android` | [app-android.md](app-android.md) | a fazer | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-ListMyAssistantActions` ([ListMyAssistantActions.v1.json](../../../../codigo/contratos/agent/queries/ListMyAssistantActions.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `api-agente`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[AcoesDoAssistente](../../../../05-design/telas/3-aprovado/assistente-ia/AcoesDoAssistente/README.md), [Assistente](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/README.md) · componentes do design system: Avatar, Badge, Banner, Button, ChatBubble, Checkbox, Chip, Composer, ConfirmCard, EmptyState, IconButton, ListItem, NavigationRail, ProposalCard, RestTimer, StatGroup, StepProgress, TabBar, TopBar, ViewCard, WorkoutCoach
