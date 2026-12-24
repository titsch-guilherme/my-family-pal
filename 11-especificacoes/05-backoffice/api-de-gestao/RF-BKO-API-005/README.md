---
id: ESP-RF-BKO-API-005
status: gerado
rf: RF-BKO-API-005
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-API-005 — Gerir alimentos, metas e restrições pela API

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-API-005](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-005--gerir-alimentos-metas-e-restrições-pela-api) · capacidade `api-de-gestao` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/api-de-gestao/RF-BKO-API-005.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `servico-saude` | [servico-saude.md](servico-saude.md) | a fazer | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-AdminSearchFoods` ([AdminSearchFoods.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminSearchFoods.v1.json)), `QRY-AdminGetFood` ([AdminGetFood.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetFood.v1.json)), `CMD-AdminCreateFood` ([AdminCreateFood.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminCreateFood.v1.json)), `CMD-AdminUpdateFood` ([AdminUpdateFood.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminUpdateFood.v1.json)), `CMD-AdminDeleteFood` ([AdminDeleteFood.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminDeleteFood.v1.json)), `QRY-AdminGetMemberMacroTargets` ([AdminGetMemberMacroTargets.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetMemberMacroTargets.v1.json)), `CMD-AdminSetMemberMacroTargets` ([AdminSetMemberMacroTargets.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminSetMemberMacroTargets.v1.json)), `QRY-AdminGetDietaryRestrictions` ([AdminGetDietaryRestrictions.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetDietaryRestrictions.v1.json)), `CMD-AdminSetDietaryRestrictions` ([AdminSetDietaryRestrictions.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminSetDietaryRestrictions.v1.json)), `QRY-AdminGetFoodDiary` ([AdminGetFoodDiary.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetFoodDiary.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `servico-alimentacao`, `servico-saude`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

Sem tela.
