---
id: ESP-RF-BKO-CATBASE-004
status: gerado
rf: RF-BKO-CATBASE-004
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base]
afeta: [servico-alimentacao, web-admin-app]
atualizado: 2026-12-25
---

# RF-BKO-CATBASE-004 — Desativar, reativar e verificar itens em lote

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-CATBASE-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario/README.md#rf-bko-catbase-004--desativar-reativar-e-verificar-itens-em-lote) · capacidade `gestao-de-catalogo-base` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/gestao-de-catalogo-base/RF-BKO-CATBASE-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | em implementação | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`CMD-AdminUpdateBaseFood` ([AdminUpdateBaseFood.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminUpdateBaseFood.v1.json)), `CMD-AdminSubmitCatalogBatch` ([AdminSubmitCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json)), `CMD-AdminApplyCatalogBatch` ([AdminApplyCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminApplyCatalogBatch.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-alimentacao` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Lotes](../../../../05-design/telas/3-aprovado/backoffice/Lotes/README.md) · fluxos: [02-lote-do-catalogo](../../../../05-design/fluxos/3-aprovado/backoffice/02-lote-do-catalogo/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Chip, DataTable, Field, InlineConfirm, NavigationRail, ProgressBar, Snackbar, StatGroup
