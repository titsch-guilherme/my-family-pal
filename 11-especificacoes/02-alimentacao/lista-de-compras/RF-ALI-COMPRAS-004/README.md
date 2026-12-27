---
id: ESP-RF-ALI-COMPRAS-004
status: gerado
rf: RF-ALI-COMPRAS-004
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras]
afeta: [servico-alimentacao, app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# RF-ALI-COMPRAS-004 — Adicionar, editar e remover um item

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-COMPRAS-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-004--adicionar-editar-e-remover-um-item) · capacidade `lista-de-compras` · revisão: aprovado em 2026-12-24-r22 · registro de validação: `06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-AddShoppingItems` ([AddShoppingItems.v1.json](../../../../codigo/contratos/nutrition/commands/AddShoppingItems.v1.json)), `CMD-UpdateShoppingItem` ([UpdateShoppingItem.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateShoppingItem.v1.json)), `CMD-RemoveShoppingItem` ([RemoveShoppingItem.v1.json](../../../../codigo/contratos/nutrition/commands/RemoveShoppingItem.v1.json)), `CMD-RestoreShoppingItems` ([RestoreShoppingItems.v1.json](../../../../codigo/contratos/nutrition/commands/RestoreShoppingItems.v1.json)), `EVT-ShoppingListUpdated` ([ShoppingListUpdated.v1.json](../../../../codigo/contratos/nutrition/events/ShoppingListUpdated.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `app-android`, `app-ios`, `web-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[ListaDeCompras](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/README.md) · componentes do design system: Accordion, Banner, Button, Checkbox, EmptyState, Field, IconButton, ListItem, NavigationRail, Sheet, Skeleton, Snackbar, TopBar
