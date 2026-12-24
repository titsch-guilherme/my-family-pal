# contratos/nutrition/admin

JSON Schema (draft 2020-12) dos contratos administrativos `Admin<Nome>` de `servico-alimentacao` (slug `nutrition`), usados só pela API de gestão do backoffice (host `admin.<domínio>`; ADR-0061). Casa legível: [`catalogo-administrativo.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md).

**Gerados** por [`_ferramentas/admin_contracts.py`](../../_ferramentas/admin_contracts.py): não edite à mão; mude o gerador e rode `generate`. Além de `x-contract`, cada schema traz `x-admin` (papéis, motivo, confirmação, passkey recente, dado sensível), `x-mcp` (ferramenta e anotações) e `x-assistant.exposed = false`. Validação: compilam no Ajv 2020 (`ajv/dist/2020` + `ajv-formats`).

| Contrato | O que faz | Ferramenta MCP | Requisitos |
|---|---|---|---|
| [`QRY-AdminGetMemberData`](queries/AdminGetMemberData.v1.json) | Resumo dos dados do membro neste módulo, para a ficha da família; os itens sensíveis voltam escondidos até a revelação. | `get_member_data (module = nutrition)` | RF-BKO-VISAO-004, RF-BKO-API-002 |
| [`QRY-AdminGetWeeklyMenu`](queries/AdminGetWeeklyMenu.v1.json) | Espelho de `QRY-GetWeeklyMenu`. | `admin_get_weekly_menu` | RF-BKO-API-003 |
| [`CMD-AdminGenerateWeeklyMenu`](commands/AdminGenerateWeeklyMenu.v1.json) | Espelho de `CMD-GenerateWeeklyMenu`. | `admin_generate_weekly_menu` | RF-BKO-API-003 |
| [`CMD-AdminUpdateMenuMeal`](commands/AdminUpdateMenuMeal.v1.json) | Espelho de `CMD-UpdateMenuMeal`. | `admin_update_menu_meal` | RF-BKO-API-003 |
| [`QRY-AdminSearchRecipes`](queries/AdminSearchRecipes.v1.json) | Espelho de `QRY-SearchRecipes`. | `admin_search_recipes` | RF-BKO-API-004 |
| [`QRY-AdminGetRecipe`](queries/AdminGetRecipe.v1.json) | Espelho de `QRY-GetRecipe`. | `admin_get_recipe` | RF-BKO-API-004 |
| [`CMD-AdminCreateRecipe`](commands/AdminCreateRecipe.v1.json) | Espelho de `CMD-CreateRecipe`. | `admin_create_recipe` | RF-BKO-API-004 |
| [`CMD-AdminUpdateRecipe`](commands/AdminUpdateRecipe.v1.json) | Espelho de `CMD-UpdateRecipe`. | `admin_update_recipe` | RF-BKO-API-004 |
| [`CMD-AdminDeleteRecipe`](commands/AdminDeleteRecipe.v1.json) | Espelho de `CMD-DeleteRecipe`. | `admin_delete_recipe` | RF-BKO-API-004 |
| [`QRY-AdminSearchFoods`](queries/AdminSearchFoods.v1.json) | Espelho de `QRY-SearchFoods`. | `admin_search_foods` | RF-BKO-API-005 |
| [`QRY-AdminGetFood`](queries/AdminGetFood.v1.json) | Espelho de `QRY-GetFood`. | `admin_get_food` | RF-BKO-API-005 |
| [`CMD-AdminCreateFood`](commands/AdminCreateFood.v1.json) | Espelho de `CMD-CreateFood`. | `admin_create_food` | RF-BKO-API-005 |
| [`CMD-AdminUpdateFood`](commands/AdminUpdateFood.v1.json) | Espelho de `CMD-UpdateFood`. | `admin_update_food` | RF-BKO-API-005 |
| [`CMD-AdminDeleteFood`](commands/AdminDeleteFood.v1.json) | Espelho de `CMD-DeleteFood`. | `admin_delete_food` | RF-BKO-API-005 |
| [`QRY-AdminGetMemberMacroTargets`](queries/AdminGetMemberMacroTargets.v1.json) | Espelho de `QRY-GetMemberMacroTargets`. | `admin_get_member_macro_targets` | RF-BKO-API-005 |
| [`CMD-AdminSetMemberMacroTargets`](commands/AdminSetMemberMacroTargets.v1.json) | Espelho de `CMD-SetMemberMacroTargets`. | `admin_set_member_macro_targets` | RF-BKO-API-005 |
| [`QRY-AdminGetDietaryRestrictions`](queries/AdminGetDietaryRestrictions.v1.json) | Espelho de `QRY-GetDietaryRestrictions`. | `admin_get_dietary_restrictions` | RF-BKO-API-005 |
| [`CMD-AdminSetDietaryRestrictions`](commands/AdminSetDietaryRestrictions.v1.json) | Espelho de `CMD-SetDietaryRestrictions`. | `admin_set_dietary_restrictions` | RF-BKO-API-005 |
| [`QRY-AdminGetFoodDiary`](queries/AdminGetFoodDiary.v1.json) | Espelho de `QRY-GetFoodDiary`. | `admin_get_food_diary` | RF-BKO-API-005 |
| [`QRY-AdminSearchBaseFoods`](queries/AdminSearchBaseFoods.v1.json) | Busca no catálogo base por nome, marca, código de barras ou id, com filtros de estado, selo e origem. | `search_base_catalog` | RF-BKO-CATBASE-001 |
| [`CMD-AdminExportBaseFoods`](commands/AdminExportBaseFoods.v1.json) | Exporta o resultado da busca do catálogo base em CSV, no formato do arquivo de lote; o link vale poucos minutos. | `export_base_catalog` | RF-BKO-CATBASE-001 |
| [`QRY-AdminGetBaseFood`](queries/AdminGetBaseFood.v1.json) | Item do catálogo base com todos os campos e o histórico de versões (operador, canal, lote, campos antes e depois, motivo); a carga do repositório aparece com o canal `system`. | `get_base_food` | RF-BKO-CATBASE-001, RF-BKO-CATBASE-008 |
| [`CMD-AdminUpdateBaseFood`](commands/AdminUpdateBaseFood.v1.json) | Corrige um item do catálogo base, ou o desativa e reativa; gera nova versão. Mudar valor nutricional tira o selo, salvo `labelChecked`. | `update_base_food` | RF-BKO-CATBASE-005, RF-BKO-CATBASE-004, RF-BKO-CATBASE-008 |
| [`CMD-AdminCreateCatalogBatchUpload`](commands/AdminCreateCatalogBatchUpload.v1.json) | Pede um endereço de envio para um arquivo de lote grande (CSV UTF-8 do modelo oficial ou JSON Lines). | `create_catalog_batch_upload` | RF-BKO-CATBASE-002 |
| [`CMD-AdminSubmitCatalogBatch`](commands/AdminSubmitCatalogBatch.v1.json) | Envia um lote (até 10.000 linhas, por `uploadId` ou conteúdo) e gera a prévia linha a linha, sem efeito; a prévia vale 24 horas. É a primeira etapa do lote. | `submit_catalog_batch` | RF-BKO-CATBASE-002, RF-BKO-CATBASE-004, RF-BKO-MCP-006 |
| [`QRY-AdminListCatalogBatches`](queries/AdminListCatalogBatches.v1.json) | Lotes dos últimos 30 dias, do mais recente. | `list_catalog_batches` | RF-BKO-CATBASE-003, RF-BKO-CATBASE-008 |
| [`QRY-AdminGetCatalogBatch`](queries/AdminGetCatalogBatch.v1.json) | Estado, andamento, contagens e as linhas da prévia ou do resultado (antes e depois, erros), com filtro; o relatório completo é um arquivo para baixar. | `get_catalog_batch` | RF-BKO-CATBASE-002, RF-BKO-CATBASE-003, RF-BKO-CATBASE-008, RF-BKO-MCP-006 |
| [`CMD-AdminApplyCatalogBatch`](commands/AdminApplyCatalogBatch.v1.json) | Aplica as linhas válidas de uma prévia dentro do prazo; item alterado depois da prévia é rejeitado. Aplicar de novo não repete nada. | `apply_catalog_batch` | RF-BKO-CATBASE-003, RF-BKO-CATBASE-004 |
| [`CMD-AdminUndoCatalogBatch`](commands/AdminUndoCatalogBatch.v1.json) | Gera o lote inverso de um lote aplicado há até 30 dias (com prévia): volta cada item à versão anterior e desativa os criados; item alterado depois é pulado. | `undo_catalog_batch` | RF-BKO-CATBASE-007 |
| [`QRY-AdminListFoodSuggestions`](queries/AdminListFoodSuggestions.v1.json) | Fila de produtos cadastrados pelas famílias sem correspondência no código, sem identificar família ou usuário, da mais antiga. | `list_food_suggestions` | RF-BKO-CATBASE-006 |
| [`CMD-AdminReviewFoodSuggestions`](commands/AdminReviewFoodSuggestions.v1.json) | Aprova (cria item `sugestao-revisada`), rejeita (com motivo) ou junta com um item existente uma ou várias sugestões; várias de uma vez viram um lote. | `review_food_suggestions` | RF-BKO-CATBASE-006 |
| [`EVT-BaseFoodChanged`](events/BaseFoodChanged.v1.json) | Item do catálogo base criado, corrigido, desativado, reativado ou verificado (nova versão); receitas que usam o item recalculam. | — | RF-BKO-CATBASE-005 |
| [`EVT-CatalogBatchApplied`](events/CatalogBatchApplied.v1.json) | Lote do catálogo base terminou de aplicar (inclui o lote inverso do desfazer). | — | RF-BKO-CATBASE-003, RF-BKO-CATBASE-007 |
