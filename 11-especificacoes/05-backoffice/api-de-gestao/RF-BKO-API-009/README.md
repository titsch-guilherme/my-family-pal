---
id: ESP-RF-BKO-API-009
status: gerado
rf: RF-BKO-API-009
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app]
atualizado: 2026-12-24
---

# RF-BKO-API-009 — Gerir treinos e objetivos de um membro pela API

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-BKO-API-009](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-009--gerir-treinos-e-objetivos-de-um-membro-pela-api) · capacidade `api-de-gestao` · revisão: aprovado em 2026-12-13-r01 · registro de validação: `06-qualidade/validacoes/05-backoffice/api-de-gestao/RF-BKO-API-009.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | a fazer | pronta |
| `servico-saude` | [servico-saude.md](servico-saude.md) | implementada | pronta |
| `web-admin-app` | [web-admin-app.md](web-admin-app.md) | a fazer | pronta |

## Contratos (costura entre componentes)

`QRY-AdminListWorkouts` ([AdminListWorkouts.v1.json](../../../../codigo/contratos/health/admin/queries/AdminListWorkouts.v1.json)), `QRY-AdminGetWorkout` ([AdminGetWorkout.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetWorkout.v1.json)), `QRY-AdminGetWorkoutPlan` ([AdminGetWorkoutPlan.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetWorkoutPlan.v1.json)), `CMD-AdminCreateWorkout` ([AdminCreateWorkout.v1.json](../../../../codigo/contratos/health/admin/commands/AdminCreateWorkout.v1.json)), `CMD-AdminUpdateWorkout` ([AdminUpdateWorkout.v1.json](../../../../codigo/contratos/health/admin/commands/AdminUpdateWorkout.v1.json)), `CMD-AdminDeleteWorkout` ([AdminDeleteWorkout.v1.json](../../../../codigo/contratos/health/admin/commands/AdminDeleteWorkout.v1.json)), `CMD-AdminSetWorkoutPlan` ([AdminSetWorkoutPlan.v1.json](../../../../codigo/contratos/health/admin/commands/AdminSetWorkoutPlan.v1.json)), `QRY-AdminListGoals` ([AdminListGoals.v1.json](../../../../codigo/contratos/health/admin/queries/AdminListGoals.v1.json)), `QRY-AdminGetGoal` ([AdminGetGoal.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetGoal.v1.json)), `CMD-AdminCreateGoal` ([AdminCreateGoal.v1.json](../../../../codigo/contratos/health/admin/commands/AdminCreateGoal.v1.json)), `CMD-AdminUpdateGoal` ([AdminUpdateGoal.v1.json](../../../../codigo/contratos/health/admin/commands/AdminUpdateGoal.v1.json)), `CMD-AdminDeleteGoal` ([AdminDeleteGoal.v1.json](../../../../codigo/contratos/health/admin/commands/AdminDeleteGoal.v1.json)), `QRY-AdminGetProgressHistory` ([AdminGetProgressHistory.v1.json](../../../../codigo/contratos/health/admin/queries/AdminGetProgressHistory.v1.json)), `QRY-AdminListBodyAssessments` ([AdminListBodyAssessments.v1.json](../../../../codigo/contratos/health/admin/queries/AdminListBodyAssessments.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`, `servico-alimentacao`, `servico-saude`, `web-admin-app`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.
3. **Integração:** quando `servico-identidade-familia` estiver `implementada`, o teste E2E ou de integração do fluxo troca o fake pelo serviço real (ambiente local, ADR-0035).

## Design

Sem tela.
