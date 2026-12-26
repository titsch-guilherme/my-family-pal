---
id: ESP-RF-BKO-ACAO-007
status: gerado
rf: RF-BKO-ACAO-007
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia]
afeta: [servico-identidade-familia, web-admin-app]
atualizado: 2026-12-25
---

# RF-BKO-ACAO-007 — Exportar os dados de um usuário a pedido do titular

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-ACAO-007](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario/README.md#rf-bko-acao-007--exportar-os-dados-de-um-usuário-a-pedido-do-titular) · capacidade `acoes-de-familia` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/acoes-de-familia/RF-BKO-ACAO-007.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-AdminExportUserData` ([AdminExportUserData.v1.json](../../../../codigo/contratos/family/admin/commands/AdminExportUserData.v1.json)), `QRY-AdminGetUserDataExport` ([AdminGetUserDataExport.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetUserDataExport.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[FichaUsuario](../../../../05-design/telas/3-aprovado/backoffice/FichaUsuario/README.md) · fluxos: [01-atender-suporte](../../../../05-design/fluxos/3-aprovado/backoffice/01-atender-suporte/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Chip, DataTable, Field, InlineConfirm, NavigationRail, SegmentedControl, Snackbar
