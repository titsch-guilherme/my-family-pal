# contratos/health/admin

JSON Schema (draft 2020-12) dos contratos administrativos `Admin<Nome>` de `servico-saude` (slug `health`), usados só pela API de gestão do backoffice (host `admin.<domínio>`; ADR-0061). Casa legível: [`catalogo-administrativo.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md).

**Gerados** por [`_ferramentas/admin_contracts.py`](../../_ferramentas/admin_contracts.py): não edite à mão; mude o gerador e rode `generate`. Além de `x-contract`, cada schema traz `x-admin` (papéis, motivo, confirmação, passkey recente, dado sensível), `x-mcp` (ferramenta e anotações) e `x-assistant.exposed = false`. Validação: compilam no Ajv 2020 (`ajv/dist/2020` + `ajv-formats`).

| Contrato | O que faz | Ferramenta MCP | Requisitos |
|---|---|---|---|
| [`QRY-AdminGetMemberData`](queries/AdminGetMemberData.v1.json) | Resumo dos dados do membro neste módulo, para a ficha da família; os itens sensíveis voltam escondidos até a revelação. | `get_member_data (module = health)` | RF-BKO-VISAO-004, RF-BKO-API-002 |
| [`QRY-AdminListWorkouts`](queries/AdminListWorkouts.v1.json) | Espelho de `QRY-ListWorkouts`. | `admin_list_workouts` | RF-BKO-API-009 |
| [`QRY-AdminGetWorkout`](queries/AdminGetWorkout.v1.json) | Espelho de `QRY-GetWorkout`. | `admin_get_workout` | RF-BKO-API-009 |
| [`QRY-AdminGetWorkoutPlan`](queries/AdminGetWorkoutPlan.v1.json) | Espelho de `QRY-GetWorkoutPlan`. | `admin_get_workout_plan` | RF-BKO-API-009 |
| [`CMD-AdminCreateWorkout`](commands/AdminCreateWorkout.v1.json) | Espelho de `CMD-CreateWorkout`. | `admin_create_workout` | RF-BKO-API-009 |
| [`CMD-AdminUpdateWorkout`](commands/AdminUpdateWorkout.v1.json) | Espelho de `CMD-UpdateWorkout`. | `admin_update_workout` | RF-BKO-API-009 |
| [`CMD-AdminDeleteWorkout`](commands/AdminDeleteWorkout.v1.json) | Espelho de `CMD-DeleteWorkout`. | `admin_delete_workout` | RF-BKO-API-009 |
| [`CMD-AdminSetWorkoutPlan`](commands/AdminSetWorkoutPlan.v1.json) | Espelho de `CMD-SetWorkoutPlan`. | `admin_set_workout_plan` | RF-BKO-API-009 |
| [`QRY-AdminListGoals`](queries/AdminListGoals.v1.json) | Espelho de `QRY-ListGoals`. | `admin_list_goals` | RF-BKO-API-009 |
| [`QRY-AdminGetGoal`](queries/AdminGetGoal.v1.json) | Espelho de `QRY-GetGoal`. | `admin_get_goal` | RF-BKO-API-009 |
| [`CMD-AdminCreateGoal`](commands/AdminCreateGoal.v1.json) | Espelho de `CMD-CreateGoal`. | `admin_create_goal` | RF-BKO-API-009 |
| [`CMD-AdminUpdateGoal`](commands/AdminUpdateGoal.v1.json) | Espelho de `CMD-UpdateGoal`. | `admin_update_goal` | RF-BKO-API-009 |
| [`CMD-AdminDeleteGoal`](commands/AdminDeleteGoal.v1.json) | Espelho de `CMD-DeleteGoal`. | `admin_delete_goal` | RF-BKO-API-009 |
| [`QRY-AdminGetProgressHistory`](queries/AdminGetProgressHistory.v1.json) | Espelho de `QRY-GetProgressHistory`. | `admin_get_progress_history` | RF-BKO-API-009 |
| [`QRY-AdminListBodyAssessments`](queries/AdminListBodyAssessments.v1.json) | Espelho de `QRY-ListBodyAssessments`. | `admin_list_body_assessments` | RF-BKO-API-009 |
