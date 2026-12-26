---
id: ESP-RF-BKO-API-004
status: gerado
rf: RF-BKO-API-004
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
atualizado: 2026-12-25
---

# RF-BKO-API-004 — Gerir as receitas de uma família pela API

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-API-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-004--gerir-as-receitas-de-uma-família-pela-api) · capacidade `api-de-gestao` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/api-de-gestao/RF-BKO-API-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |
| `servico-saude` | [servico-saude.md](servico-saude.md) | a fazer | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-AdminSearchRecipes` ([AdminSearchRecipes.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminSearchRecipes.v1.json)), `QRY-AdminGetRecipe` ([AdminGetRecipe.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetRecipe.v1.json)), `CMD-AdminCreateRecipe` ([AdminCreateRecipe.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminCreateRecipe.v1.json)), `CMD-AdminUpdateRecipe` ([AdminUpdateRecipe.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminUpdateRecipe.v1.json)), `CMD-AdminDeleteRecipe` ([AdminDeleteRecipe.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminDeleteRecipe.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `servico-alimentacao`, `servico-saude`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

Sem tela.
