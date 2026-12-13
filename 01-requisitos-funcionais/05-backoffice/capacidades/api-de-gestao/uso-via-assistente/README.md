---
id: UA-BKO-API
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-13
---

# uso-via-assistente — api-de-gestao

**Assistente da família:** nenhuma ferramenta nova. O assistente da família continua usando os comandos públicos com o token do membro (ADR-0017); os espelhos administrativos nunca são expostos ao `api-agente`.

**Canal de IA do backoffice (servidor MCP):** cada operação da API de gestão é uma ferramenta MCP gerada do mesmo contrato (`RF-BKO-MCP-002`). Para os dados de membros, as ferramentas seguem o padrão `admin_<operação>` a partir dos espelhos:

| Grupo | Ferramentas MCP (exemplos) | Operações espelhadas | Confirmação |
|---|---|---|---|
| Cardápio | `admin_get_weekly_menu`, `admin_update_menu_meal`, `admin_generate_weekly_menu` | `QRY-GetWeeklyMenu`, `CMD-UpdateMenuMeal`, `CMD-GenerateWeeklyMenu` | escrita em duas etapas |
| Receitas | `admin_search_recipes`, `admin_create_recipe`, `admin_update_recipe`, `admin_delete_recipe` | `QRY-SearchRecipes`, `CMD-CreateRecipe`, `CMD-UpdateRecipe`, `CMD-DeleteRecipe` | escrita em duas etapas |
| Alimentos da família | `admin_update_food`, `admin_delete_food` | `CMD-UpdateFood`, `CMD-DeleteFood` | duas etapas |
| Metas e restrições | `admin_set_member_macro_targets`, `admin_set_dietary_restrictions` | `CMD-SetMemberMacroTargets`, `CMD-SetDietaryRestrictions` | duas etapas; exige revelação |
| Treinos e objetivos | `admin_get_workout_plan`, `admin_update_workout`, `admin_update_goal` | `QRY-GetWorkoutPlan`, `CMD-UpdateWorkout`, `CMD-UpdateGoal` | duas etapas; exige revelação |

A lista completa sai do catálogo administrativo quando ele for publicado (ADR-0061); o teste de paridade garante que nenhuma operação fica sem ferramenta. Exemplo de pedido: "troca o jantar de quarta da família do guilherme pela sopa de legumes, caso 1234" → prévia com o antes e o depois → confirmação → alteração.
