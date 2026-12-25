---
id: ESP-RF-BKO-VISAO-006
status: gerado
rf: RF-BKO-VISAO-006
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
atualizado: 2026-12-25
---

# RF-BKO-VISAO-006 — Linha do tempo da conta e da família

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-VISAO-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/visao-do-usuario-e-da-familia/historias-de-usuario/README.md#rf-bko-visao-006--linha-do-tempo-da-conta-e-da-família) · capacidade `visao-do-usuario-e-da-familia` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/visao-do-usuario-e-da-familia/RF-BKO-VISAO-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | em implementação | pronta |
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | a fazer | pronta |
| `servico-saude` | [servico-saude.md](servico-saude.md) | a fazer | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

`QRY-AdminGetFamilyTimeline` ([AdminGetFamilyTimeline.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetFamilyTimeline.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `servico-alimentacao`, `servico-saude`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[FichaFamilia](../../../../05-design/telas/3-aprovado/backoffice/FichaFamilia/README.md), [FichaUsuario](../../../../05-design/telas/3-aprovado/backoffice/FichaUsuario/README.md) · fluxos: [01-atender-suporte](../../../../05-design/fluxos/3-aprovado/backoffice/01-atender-suporte/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Chip, DataTable, Field, InlineConfirm, NavigationRail, ProgressBar, SegmentedControl, Sheet, Snackbar
