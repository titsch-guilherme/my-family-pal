---
id: ESP-RF-BKO-ACESSO-004
status: gerado
rf: RF-BKO-ACESSO-004
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores]
afeta: [servico-backoffice, web-admin-app]
atualizado: 2026-12-25
---

# RF-BKO-ACESSO-004 — Reautenticar antes de ação irreversível

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-ACESSO-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-004--reautenticar-antes-de-ação-irreversível) · capacidade `acesso-de-operadores` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-backoffice` | [servico-backoffice.md](servico-backoffice.md) | a atualizar | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`CMD-AdminRemoveMember` ([AdminRemoveMember.v1.json](../../../../codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json)), `CMD-AdminDeleteUserAccount` ([AdminDeleteUserAccount.v1.json](../../../../codigo/contratos/family/admin/commands/AdminDeleteUserAccount.v1.json)), `CMD-AdminDeactivateOperator` ([AdminDeactivateOperator.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminDeactivateOperator.v1.json)), `CMD-AdminResetOperatorFactors` ([AdminResetOperatorFactors.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminResetOperatorFactors.v1.json)), `QRY-AdminGetActionRequest` ([AdminGetActionRequest.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminGetActionRequest.v1.json)), `CMD-AdminApproveActionRequest` ([AdminApproveActionRequest.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminApproveActionRequest.v1.json)), `CMD-AdminRemoveMyPasskey` ([AdminRemoveMyPasskey.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json)), `CMD-AdminGrantMemberMcpAccess` ([AdminGrantMemberMcpAccess.v1.json](../../../../codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json)), `CMD-AdminSetAssistantMonthlyCap` ([AdminSetAssistantMonthlyCap.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json)), `CMD-AdminSetFamilyAssistantCapException` ([AdminSetFamilyAssistantCapException.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json)), `CMD-AdminSetAssistantRequestLimits` ([AdminSetAssistantRequestLimits.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json)), `CMD-AdminSuspendAssistant` ([AdminSuspendAssistant.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json)), `CMD-AdminResumeAssistant` ([AdminResumeAssistant.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminResumeAssistant.v1.json)), `CMD-AdminSetToolConfirmationOverride` ([AdminSetToolConfirmationOverride.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSetToolConfirmationOverride.v1.json)), `CMD-AdminRemoveToolConfirmationOverride` ([AdminRemoveToolConfirmationOverride.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminRemoveToolConfirmationOverride.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-backoffice`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-backoffice` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

[Entrar](../../../../05-design/telas/3-aprovado/backoffice/Entrar/README.md), [FichaUsuario](../../../../05-design/telas/3-aprovado/backoffice/FichaUsuario/README.md) · fluxos: [01-atender-suporte](../../../../05-design/fluxos/3-aprovado/backoffice/01-atender-suporte/README.md) · componentes do design system: Avatar, Badge, Banner, Button, Card, Chip, DataTable, Field, InlineConfirm, NavigationRail, SegmentedControl, Sheet, Snackbar
