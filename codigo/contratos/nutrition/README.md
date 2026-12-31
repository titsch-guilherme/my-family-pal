---
id: CODIGO-CONTRATOS-NUTRITION
status: proposto
deriva_de: [03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md, ADR-0018, ADR-0046, ADR-0047, ADR-0078]
afeta: [servico-alimentacao, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# contratos/nutrition

JSON Schema (draft 2020-12) dos commands, queries e eventos do `servico-alimentacao` (slug `nutrition`, rotas `/api/nutrition/v1/...`). Casa legível: [`catalogo-alimentacao.md`](../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md); divergência entre os dois é defeito.

- **Commands** (`commands/<Nome>.v1.json`): corpo do `POST`, `additionalProperties: false`; `x-contract` (rota, autorização, eventos, requisitos), `x-assistant` (`exposed`, `tool`, `confirmation`, `description`) e, quando o command devolve dados, `x-result`.
- **Queries** (`queries/<Nome>.v1.json`): `params` (query string) e `result`.
- **Ler a própria escrita** (ADR-0078, DEC-900): `read-scopes.json` diz os tipos de documento que cada query lê; toda query aceita `versions` e a de um item aceita `minVersion`.
- **Eventos** (`events/<Nome>.v1.json`): campo `data` do envelope CloudEvents 1.0 (`type` = `mfp.nutrition.<Nome>.v1`), **sem** valores nutricionais, nomes de alimentos, metas nem restrições (dado de saúde, `RNF-PRIV-004`).
- Unidades: valores por 100 g (sólido) ou 100 mL (líquido); quantidades na medida escolhida, convertidas pelo serviço (ADR-0047).
- Validação: os 74 schemas passam no `check_schema` do draft 2020-12 (jsonschema, Python); compilar no Ajv 2020 do `@mfp/service-kit` quando o serviço for criado.

| Contrato | O que faz | Ferramenta do assistente | Requisitos |
|---|---|---|---|
| [`CMD-GenerateWeeklyMenu`](commands/GenerateWeeklyMenu.v1.json) | Gera o cardápio da semana a partir das receitas da família, equilibrando as metas de cada membro e respeitando as restrições de quem come; substitui um existente com confirmação. | generate_weekly_menu | RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-009, RF-ALI-RESTRICAO-004, RF-ALI-ALIMENTO-019 |
| [`CMD-UpdateMenuMeal`](commands/UpdateMenuMeal.v1.json) | Troca a receita, as porções ou as quantidades dos ingredientes flexíveis de uma refeição do cardápio, ou a marca como sobra de outra; em cardápio aprovado, mantém o estado e registra a alteração. | update_menu_meal | RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-014 |
| [`CMD-DuplicateMeal`](commands/DuplicateMeal.v1.json) | Replica uma refeição do cardápio para outro dia ou refeição da mesma semana. | duplicate_meal | RF-ALI-CARDAPIO-010 |
| [`CMD-DuplicateWeeklyMenu`](commands/DuplicateWeeklyMenu.v1.json) | Replica um cardápio semanal anterior para outra semana, recalculando as porções pelas metas atuais. | duplicate_weekly_menu | RF-ALI-CARDAPIO-012 |
| [`CMD-ApproveWeeklyMenu`](commands/ApproveWeeklyMenu.v1.json) | Aprova o cardápio da semana (Rascunho → Aprovado). | approve_weekly_menu | RF-ALI-CARDAPIO-005 |
| [`CMD-ClearMenuDay`](commands/ClearMenuDay.v1.json) | Tira do cardápio todas as refeições de um dia; os outros dias não mudam e o aprovado continua aprovado, com a alteração registrada. | clear_menu_day | RF-ALI-CARDAPIO-019 |
| [`CMD-DiscardWeeklyMenu`](commands/DiscardWeeklyMenu.v1.json) | Descarta o cardápio da semana inteira, em Rascunho ou Aprovado, para toda a família; não dá para desfazer. | discard_weekly_menu | RF-ALI-CARDAPIO-020 |
| [`CMD-DismissMenuSetupGuide`](commands/DismissMenuSetupGuide.v1.json) | Dispensa o guia de primeiro uso do cardápio só para o membro que dispensou, em todos os aparelhos dele. | não exposto | RF-ALI-CARDAPIO-013 |
| [`CMD-DismissMenuWarnings`](commands/DismissMenuWarnings.v1.json) | Dispensa avisos do cardápio só para o membro que dispensou, em todos os aparelhos dele, até o cardápio mudar. | não exposto | RF-ALI-CARDAPIO-009 |
| [`CMD-CreateRecipe`](commands/CreateRecipe.v1.json) | Cria uma receita da família com ingredientes do catálogo em medidas do alimento, porções e refeições em que se aplica. | create_recipe | RF-ALI-RECEITA-003, RF-ALI-RECEITA-008, RF-ALI-RECEITA-012 |
| [`CMD-AddRecipeToFamily`](commands/AddRecipeToFamily.v1.json) | Copia uma receita do app para a família: nome, rendimento, refeições e ingredientes. | não exposto | RF-ALI-RECEITA-010 |
| [`CMD-UpdateRecipe`](commands/UpdateRecipe.v1.json) | Altera uma receita da família; cardápios já gerados guardam a cópia dos valores. | update_recipe | RF-ALI-RECEITA-004, RF-ALI-RECEITA-008, RF-ALI-RECEITA-012 |
| [`CMD-DeleteRecipe`](commands/DeleteRecipe.v1.json) | Exclui uma receita da família; cardápios existentes não mudam. | delete_recipe | RF-ALI-RECEITA-005 |
| [`CMD-AddFoodToFamilyCatalog`](commands/AddFoodToFamilyCatalog.v1.json) | Cria um alimento da família vinculado a um item do catálogo base, com os valores copiados e a porção padrão editável. | add_food_to_family_catalog | RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-009 |
| [`CMD-CreateFood`](commands/CreateFood.v1.json) | Cadastra um alimento da família: nome, marca, código, sólido (g) ou líquido (mL), categoria, valores por 100 g/mL (ou de uma porção do rótulo, convertidos), nutrientes opcionais, medidas e alérgenos. | create_food | RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-016, RF-ALI-RESTRICAO-006 |
| [`CMD-UpdateFood`](commands/UpdateFood.v1.json) | Altera um alimento da família (nunca o catálogo base); registros e receitas guardam os valores da época. | update_food | RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013 |
| [`CMD-CreateCompositeFood`](commands/CreateCompositeFood.v1.json) | Cadastra um alimento composto da família, feito de outros alimentos; os valores, os alérgenos e as dietas vêm dos ingredientes, e a porção com nome vira a medida padrão. | create_composite_food | RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-021 |
| [`CMD-UpdateCompositeFood`](commands/UpdateCompositeFood.v1.json) | Altera um alimento composto da família: nome, categoria, nome da porção ou ingredientes; os valores são recalculados, e os registros do diário já feitos ficam como estavam. | update_composite_food | RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-021 |
| [`CMD-DeleteFood`](commands/DeleteFood.v1.json) | Exclui um alimento da família; receitas que o usam ficam avisadas e registros do diário não mudam. | delete_food | RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-009 |
| [`CMD-AddFoodMeasure`](commands/AddFoodMeasure.v1.json) | Acrescenta uma medida própria a um alimento da família (ou ao vínculo da família com um item do base). | add_food_measure | RF-ALI-ALIMENTO-010 |
| [`CMD-SetFoodAllergens`](commands/SetFoodAllergens.v1.json) | Marca os alérgenos e as dietas incompatíveis de um alimento da família. | set_food_allergens | RF-ALI-RESTRICAO-006 |
| [`CMD-SetFoodMenuMeals`](commands/SetFoodMenuMeals.v1.json) | Marca em quais refeições o cardápio gerado pode usar um alimento, da família ou do catálogo base; o do catálogo base continua sem cópia na família. | não exposto | RF-ALI-ALIMENTO-019 |
| [`CMD-SetMemberMacroTargets`](commands/SetMemberMacroTargets.v1.json) | Define ou altera a meta diária do membro, em gramas ou por calorias e %; guarda a versão com autor e origem. | set_member_macro_targets | RF-ALI-MACRO-001, RF-ALI-MACRO-002, RF-ALI-MACRO-004, RF-ALI-MACRO-006, RF-ALI-MACRO-009, RF-ALI-MACRO-011 |
| [`CMD-DeleteMemberMacroTargets`](commands/DeleteMemberMacroTargets.v1.json) | Remove a meta do membro; ele sai do cálculo de porções e das faixas do diário. | delete_member_macro_targets | RF-ALI-MACRO-005 |
| [`CMD-SetDailyFood`](commands/SetDailyFood.v1.json) | Põe, altera ou tira um alimento do dia a dia de um membro com meta: o que ele come todo dia fora das refeições do cardápio, que o cardápio desconta da meta. | não exposto | RF-ALI-MACRO-013 |
| [`CMD-LogFood`](commands/LogFood.v1.json) | Registra um ou vários itens (até 20) numa refeição do diário de um dia (hoje ou passado), com os valores congelados. | log_food | RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-007, RF-ALI-DIARIO-015, RF-ALI-DIARIO-017 |
| [`CMD-LogPlannedMeal`](commands/LogPlannedMeal.v1.json) | "Comi o planejado": registra a refeição do cardápio com a porção do membro. | log_planned_meal | RF-ALI-DIARIO-006 |
| [`CMD-UpdateDiaryEntry`](commands/UpdateDiaryEntry.v1.json) | Muda quantidade, medida, refeição ou ingredientes de um registro do diário; num registro de calorias rápidas, a descrição, as calorias e cada macro. | update_diary_entry | RF-ALI-DIARIO-008, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020 |
| [`CMD-DeleteDiaryEntry`](commands/DeleteDiaryEntry.v1.json) | Remove um registro do diário (pode ser desfeito na tela por alguns segundos). | delete_diary_entry | RF-ALI-DIARIO-008 |
| [`CMD-CopyDiaryMeal`](commands/CopyDiaryMeal.v1.json) | Copia os registros de uma refeição de outro dia para uma refeição do dia aberto, somando aos existentes. | copy_diary_meal | RF-ALI-DIARIO-010 |
| [`CMD-SetFavoriteItem`](commands/SetFavoriteItem.v1.json) | Marca ou desmarca um alimento ou receita como favorito da família. | set_favorite_item | RF-ALI-DIARIO-009 |
| [`CMD-SetDietaryRestrictions`](commands/SetDietaryRestrictions.v1.json) | Define a dieta e as alergias e intolerâncias do membro (substitui o conjunto). | set_dietary_restrictions | RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003 |
| [`CMD-PrepareShoppingList`](commands/PrepareShoppingList.v1.json) | Cria a lista de compras da família no primeiro uso, com o que falta dos cardápios já aprovados da semana atual e das próximas. Com a lista já criada, não muda nada. | não exposto | RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002 |
| [`CMD-AddShoppingItems`](commands/AddShoppingItems.v1.json) | Adiciona um ou vários itens escritos ao fim da lista de compras da família. | add_shopping_items | RF-ALI-COMPRAS-004 |
| [`CMD-UpdateShoppingItem`](commands/UpdateShoppingItem.v1.json) | Edita o texto ou muda o lugar de um item a comprar. Um item do cardápio com o texto editado vira item escrito, e o alimento não volta nessa semana. | update_shopping_item | RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-006 |
| [`CMD-SetShoppingItemsChecked`](commands/SetShoppingItemsChecked.v1.json) | Marca como comprados, ou devolve à lista, um ou vários itens. | set_shopping_items_checked | RF-ALI-COMPRAS-005 |
| [`CMD-RemoveShoppingItem`](commands/RemoveShoppingItem.v1.json) | Remove um item da lista de compras; o alimento do cardápio removido não volta nessa semana. | remove_shopping_item | RF-ALI-COMPRAS-004 |
| [`CMD-ClearCheckedShoppingItems`](commands/ClearCheckedShoppingItems.v1.json) | Apaga todos os comprados da lista; o que já foi comprado para a semana não é pedido de novo. | clear_checked_shopping_items | RF-ALI-COMPRAS-007 |
| [`CMD-RestoreShoppingItems`](commands/RestoreShoppingItems.v1.json) | Desfaz a remoção de um item ou a limpeza dos comprados: cada item volta para onde estava. Vale por 24 horas. | não exposto | RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-007 |
| [`QRY-GetWeeklyMenu`](queries/GetWeeklyMenu.v1.json) | Cardápio da semana (ou de um dia) com estado, refeições, porções por membro e cobertura das metas. | get_weekly_menu | RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-011, RF-ALI-MACRO-007, RF-ALI-ALIMENTO-019, RF-ALI-CARDAPIO-014 |
| [`QRY-GetMenuSetupGuide`](queries/GetMenuSetupGuide.v1.json) | Guia de primeiro uso do cardápio: se aparece para o membro e o progresso de cada passo, lido dos dados da família. | não exposto | RF-ALI-CARDAPIO-013 |
| [`QRY-GetHomeNutritionSummary`](queries/GetHomeNutritionSummary.v1.json) | Alimentação do Início: consumo de hoje, refeições do cardápio e registradas por dia do período, de cada membro que o usuário pode ver, e os passos do guia. Aprovada na rodada r11 do módulo 07 (INI-P-20). | não exposto | RF-INI-PAINEL-002, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-010, RF-INI-PAINEL-011, RF-INI-PAINEL-012, RF-INI-PASSOS-004 |
| [`QRY-SearchRecipes`](queries/SearchRecipes.v1.json) | Receitas da família por nome e refeição. | search_recipes | RF-ALI-RECEITA-001 |
| [`QRY-GetRecipe`](queries/GetRecipe.v1.json) | Receita com ingredientes nas medidas do alimento, valores por ingrediente e por porção, nutrientes por porção. | get_recipe | RF-ALI-RECEITA-002, RF-ALI-RECEITA-006, RF-ALI-RECEITA-009, RF-ALI-RECEITA-012 |
| [`QRY-SearchBaseRecipes`](queries/SearchBaseRecipes.v1.json) | Receitas do app (catálogo base de receitas) por nome e refeição, com a cópia que a família já tem. | não exposto | RF-ALI-RECEITA-010 |
| [`QRY-GetBaseRecipe`](queries/GetBaseRecipe.v1.json) | Receita do app, só leitura: ingredientes com as quantidades, valores por ingrediente e por porção, e a cópia que a família já tem. | não exposto | RF-ALI-RECEITA-010 |
| [`QRY-SearchFoods`](queries/SearchFoods.v1.json) | Busca nos catálogos base e da família por nome ou marca, com filtro de categoria; mostra o selo de verificado. | search_foods | RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-015 |
| [`QRY-GetFood`](queries/GetFood.v1.json) | Alimento com valores por 100 g/mL, medidas, nutrientes, distribuição das calorias por macro, categoria, alérgenos e selo. | get_food | RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019 |
| [`QRY-LookupFoodByBarcode`](queries/LookupFoodByBarcode.v1.json) | Procura um produto pelo código (EAN/UPC) no catálogo da família e no base. | lookup_food_by_barcode | RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-008, RF-ALI-DIARIO-004 |
| [`QRY-GetMemberMacroTargets`](queries/GetMemberMacroTargets.v1.json) | Meta do membro (gramas, calorias, % e origem), aviso de meta sugerida antiga e, se pedido, o histórico de versões. | get_member_macro_targets | RF-ALI-MACRO-003, RF-ALI-MACRO-007, RF-ALI-MACRO-008, RF-ALI-MACRO-012, RF-ALI-MACRO-013 |
| [`QRY-CalculateSuggestedMacroTargets`](queries/CalculateSuggestedMacroTargets.v1.json) | Calcula a meta sugerida de um adulto (Mifflin-St Jeor × atividade, ajuste pelo ritmo, piso por sexo) e mostra a conta; não grava nada. | calculate_suggested_macro_targets | RF-ALI-MACRO-010, RF-ALI-MACRO-012 |
| [`QRY-GetFoodDiary`](queries/GetFoodDiary.v1.json) | Diário do membro num dia: registros por refeição, totais, restante, macros, faixas por refeição com situação e nutrientes (parciais marcados). | get_food_diary | RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-016, RF-ALI-ALIMENTO-019 |
| [`QRY-ListRecentAndFavoriteItems`](queries/ListRecentAndFavoriteItems.v1.json) | Recentes do membro (até 20, últimos 30 dias, com a última quantidade) e favoritos da família, para a busca do diário. | não exposto | RF-ALI-DIARIO-009, RF-ALI-DIARIO-017 |
| [`QRY-GetDietaryRestrictions`](queries/GetDietaryRestrictions.v1.json) | Dieta e alergias do membro, com o que cada uma exclui. | get_dietary_restrictions | RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003, RF-ALI-RESTRICAO-005 |
| [`QRY-GetShoppingList`](queries/GetShoppingList.v1.json) | Lista de compras da família: o que falta comprar, na ordem da família, e os comprados dos últimos 30 dias, do marcado por último ao mais antigo. | get_shopping_list | RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007 |
| [`EVT-WeeklyMenuGenerated`](events/WeeklyMenuGenerated.v1.json) | Cardápio gerado ou replicado (Rascunho). | não exposto | RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-012 |
| [`EVT-WeeklyMenuUpdated`](events/WeeklyMenuUpdated.v1.json) | Refeição do cardápio trocada, ajustada ou replicada, ou dia limpo. | não exposto | RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-019 |
| [`EVT-WeeklyMenuApproved`](events/WeeklyMenuApproved.v1.json) | Cardápio aprovado. | não exposto | RF-ALI-CARDAPIO-005 |
| [`EVT-WeeklyMenuDiscarded`](events/WeeklyMenuDiscarded.v1.json) | Cardápio da semana descartado. | não exposto | RF-ALI-CARDAPIO-020 |
| [`EVT-MenuSetupGuideDismissed`](events/MenuSetupGuideDismissed.v1.json) | Guia de primeiro uso do cardápio dispensado por um membro. | não exposto | RF-ALI-CARDAPIO-013 |
| [`EVT-MenuWarningsDismissed`](events/MenuWarningsDismissed.v1.json) | Avisos do cardápio de uma semana dispensados por um membro. | não exposto | RF-ALI-CARDAPIO-009 |
| [`EVT-RecipeCreated`](events/RecipeCreated.v1.json) | Receita criada. | não exposto | RF-ALI-RECEITA-003, RF-ALI-RECEITA-010 |
| [`EVT-RecipeUpdated`](events/RecipeUpdated.v1.json) | Receita alterada. | não exposto | RF-ALI-RECEITA-004 |
| [`EVT-RecipeDeleted`](events/RecipeDeleted.v1.json) | Receita excluída. | não exposto | RF-ALI-RECEITA-005 |
| [`EVT-FoodCreated`](events/FoodCreated.v1.json) | Alimento da família criado (cadastro ou vínculo com o base). | não exposto | RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-005 |
| [`EVT-FoodUpdated`](events/FoodUpdated.v1.json) | Alimento da família alterado (valores, medidas ou alérgenos). | não exposto | RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-010, RF-ALI-RESTRICAO-006 |
| [`EVT-FoodDeleted`](events/FoodDeleted.v1.json) | Alimento da família excluído. | não exposto | RF-ALI-ALIMENTO-007 |
| [`EVT-FoodMenuMealsSet`](events/FoodMenuMealsSet.v1.json) | Refeições em que o cardápio pode usar um alimento marcadas ou desmarcadas pela família. | não exposto | RF-ALI-ALIMENTO-019 |
| [`EVT-MacroTargetsSet`](events/MacroTargetsSet.v1.json) | Meta do membro definida ou alterada (sem os valores: só a referência e a origem). | não exposto | RF-ALI-MACRO-001, RF-ALI-MACRO-004, RF-ALI-MACRO-009 |
| [`EVT-MacroTargetsDeleted`](events/MacroTargetsDeleted.v1.json) | Meta do membro removida. | não exposto | RF-ALI-MACRO-005 |
| [`EVT-DailyFoodSet`](events/DailyFoodSet.v1.json) | Alimentos do dia a dia de um membro alterados. | não exposto | RF-ALI-MACRO-013 |
| [`EVT-DiaryEntriesLogged`](events/DiaryEntriesLogged.v1.json) | Registros entraram no diário (sem valores nem nomes de alimentos). | não exposto | RF-ALI-DIARIO-003, RF-ALI-DIARIO-006, RF-ALI-DIARIO-010 |
| [`EVT-DiaryEntryUpdated`](events/DiaryEntryUpdated.v1.json) | Registro do diário alterado. | não exposto | RF-ALI-DIARIO-008 |
| [`EVT-DiaryEntryDeleted`](events/DiaryEntryDeleted.v1.json) | Registro do diário removido. | não exposto | RF-ALI-DIARIO-008 |
| [`EVT-FavoriteItemSet`](events/FavoriteItemSet.v1.json) | Favorito marcado ou desmarcado. | não exposto | RF-ALI-DIARIO-009 |
| [`EVT-DietaryRestrictionsSet`](events/DietaryRestrictionsSet.v1.json) | Dieta ou alergias do membro alteradas (sem a lista: o cardápio relê a projeção). | não exposto | RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002 |
| [`EVT-ShoppingListUpdated`](events/ShoppingListUpdated.v1.json) | Lista de compras da família alterada por uma pessoa (sem o texto dos itens). | não exposto | RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007 |
