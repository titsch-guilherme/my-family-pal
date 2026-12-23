---
id: ESP-RF-IA-CARDAPIO-001
status: gerado
rf: RF-IA-CARDAPIO-001
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido]
afeta: [servico-alimentacao, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# RF-IA-CARDAPIO-001 — Gerar o cardápio da semana com pedidos

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IA-CARDAPIO-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/cardapio-por-pedido/historias-de-usuario/README.md#rf-ia-cardapio-001--gerar-o-cardápio-da-semana-com-pedidos) · capacidade `cardapio-por-pedido` · revisão: aprovado em 2026-12-13-r02 · registro de validação: `06-qualidade/validacoes/04-assistente-ia/cardapio-por-pedido/RF-IA-CARDAPIO-001.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | a fazer | bloqueada |
| `api-agente` | [api-agente.md](api-agente.md) | a fazer | bloqueada |
| `app-android` | [app-android.md](app-android.md) | a fazer | bloqueada |
| `app-ios` | [app-ios.md](app-ios.md) | a fazer | bloqueada |
| `web-app` | [web-app.md](web-app.md) | a fazer | bloqueada |

## Contratos (costura entre componentes)

`QRY-GetConversation` ([GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json)), `CMD-GenerateWeeklyMenu` ([GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `api-agente`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Assistente](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/README.md) · componentes do design system: Avatar, Badge, Banner, Button, ChatBubble, Checkbox, Chip, Composer, ConfirmCard, EmptyState, IconButton, NavigationRail, ProposalCard, RestTimer, StatGroup, StepProgress, TabBar, TopBar, ViewCard, WorkoutCoach
