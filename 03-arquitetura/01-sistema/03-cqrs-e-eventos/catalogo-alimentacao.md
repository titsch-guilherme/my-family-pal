---
id: ARQ-CATALOGO-ALIMENTACAO
status: proposto
deriva_de: [01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas, 01-requisitos-funcionais/_artefatos/catalogo-de-medidas-de-porcao, 01-requisitos-funcionais/_artefatos/catalogo-de-nutrientes, 01-requisitos-funcionais/_artefatos/catalogo-de-restricoes-alimentares, 01-requisitos-funcionais/_artefatos/catalogo-de-objetivos-nutricionais, 05-design/telas/alimentacao.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos, ADR-0046, ADR-0047, ADR-0048, ADR-0049]
afeta: [servico-alimentacao, api-agente, web-app, app-android, app-ios]
atualizado: 2026-12-24
---

# Catálogo — `servico-alimentacao`

Commands, queries e eventos do módulo `01-requisitos-funcionais/02-alimentacao` (rascunho, revisto com referência no Lifesum em 2026-12-12): cardápio semanal, receitas, catálogo de alimentos, metas por membro, diário alimentar e restrições. Autorização e confirmação seguem as regras de negócio do módulo (nível superior). A coluna "Ferramenta" liga o contrato ao catálogo de ferramentas do assistente (seção 02), onde fica o nível de confirmação.

Convenções (envelope, versionamento, idempotência): [`README.md`](README.md). Slug do serviço no path: `/api/nutrition/v1/...`.

Schemas executáveis (JSON Schema 2020-12): [`codigo/contratos/nutrition/`](../../../codigo/contratos/nutrition/README.md). Divergência entre esta tabela e o schema é defeito.

## Regras comuns

- **Sujeitos** (nomes do [catálogo de identidade e família](catalogo-identidade-familia.md#sujeitos-usados-nas-colunas-de-autorização)): `self`; **outro adulto da família**, que vê e altera metas, diário e restrições de outro adulto, sem delegação, com o autor registrado (decisão de 2026-12-07, PQ-028); `guardian` (dependente); `dependent` com conta (só o próprio, com as exceções de cada linha). Cardápio, receitas e alimentos da família são da família: qualquer adulto altera, dependente com conta só consulta.
- **Unidades e valores (ADR-0047):** alimentos guardam valores por 100 g (sólido) ou 100 mL (líquido); a quantidade de um registro ou ingrediente vem na medida escolhida (universal do [`ART-MEDIDAS-PORCAO`](../../../01-requisitos-funcionais/_artefatos/catalogo-de-medidas-de-porcao/README.md) ou própria do alimento) e o serviço converte. O registro do diário e o cardápio **congelam** os valores do momento (`RN-ALI-DIARIO-001`, `RN-ALI-RECEITA-006`).
- **Catálogos nos requisitos:** nutrientes (`ART-NUTRIENTES`), categorias (`ART-CATEGORIAS-ALIMENTOS`), restrições (`ART-RESTRICOES`) e parâmetros da meta sugerida e das faixas (`ART-OBJETIVOS-NUTRICIONAIS`) são lidos da versão publicada; ids de catálogo trafegam, textos não.
- **Catálogo base (ADR-0046):** somente leitura para a família (`RF-ALI-ALIMENTO-009`): os commands de alimento só aceitam `foodId` da família, menos `CMD-SetFoodMenuMeals`, que guarda a marcação da família à parte e não muda nem copia o item (`RN-ALI-ALIMENTO-021`); o base é atualizado pelo backoffice.
- **Dia do diário:** data local do membro; `CMD-LogFood` e afins recusam data futura (`RN-ALI-DIARIO-005`); para um dia futuro, `QRY-GetFoodDiary` devolve as refeições planejadas do cardápio com a porção do membro e o consumo estimado, sem gravar nada (ALI-P-31). O registro é online first, sem fila offline (ADR-0042; ADR-0049 rejeitado, ALI-P-36).
- **Privacidade:** eventos não levam valores nutricionais, nomes de alimentos, metas, dietas nem alergias, só referências (`RNF-PRIV-004`, `RNF-PRIV-008`). Dados do serviço são excluídos ao consumir `EVT-MemberRemoved`, `EVT-MemberLeft`, `EVT-FamilyDeleted` e `EVT-UserAccountDeleted`; `EVT-MemberJoined` alimenta a projeção de membros usada nas porções.
- **Peso, altura, sexo e nascimento:** `QRY-CalculateSuggestedMacroTargets` lê a cópia mínima que o projetor guarda dos eventos do `servico-saude` (DEC-744); sem esses dados, devolve `missingProfile` e não calcula.
- **Confirmação condicional:** `CMD-GenerateWeeklyMenu` e `CMD-DuplicateWeeklyMenu` (simples só quando substituem um cardápio), `CMD-UpdateMenuMeal` e `CMD-DuplicateMeal` (simples só em cardápio aprovado).
- **Lista de compras:** `CMD-ApproveWeeklyMenu`, `CMD-UpdateMenuMeal`, `CMD-DuplicateMeal`, `CMD-ClearMenuDay` e `CMD-DiscardWeeklyMenu` recalculam a lista na mesma transação do cardápio (`RN-ALI-COMPRAS-003`, `-007`), sem evento próprio: o projetor relê a lista ao receber o evento do cardápio. A lista é um registro só por família; `CMD-PrepareShoppingList` a cria no primeiro uso.

## Commands

| ID | Quem pode | Entrada principal | Eventos | Ferramenta do assistente | Confirmação | Requisitos |
|---|---|---|---|---|---|---|
| `CMD-GenerateWeeklyMenu` | adulto da família | `weekStart`, `replaceExisting`, `options`, `plan` (opcional; as escolhas do passo a passo e o que fazer com o que falta, ADR-0092), `locale` (opcional; o alimento do catálogo base entra com o nome no idioma do app, DEC-1565) | `EVT-WeeklyMenuGenerated` | `generate_weekly_menu` | condicional | RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-009, RF-ALI-RESTRICAO-004, RF-ALI-ALIMENTO-019, RF-ALI-CARDAPIO-016 |
| `CMD-UpdateMenuMeal` | adulto da família | `menuId`, `date`, `meal`, `recipeId`, `servings`, `ingredientAmounts`, `leftoverOf` | `EVT-WeeklyMenuUpdated` | `update_menu_meal` | condicional | RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-014 |
| `CMD-DuplicateMeal` | adulto da família | `menuId`, `from`, `to` | `EVT-WeeklyMenuUpdated` | `duplicate_meal` | condicional | RF-ALI-CARDAPIO-010 |
| `CMD-DuplicateWeeklyMenu` | adulto da família | `sourceWeekStart`, `targetWeekStart`, `replaceExisting` | `EVT-WeeklyMenuGenerated` | `duplicate_weekly_menu` | condicional | RF-ALI-CARDAPIO-012 |
| `CMD-ApproveWeeklyMenu` | adulto da família | `menuId` | `EVT-WeeklyMenuApproved` | `approve_weekly_menu` | simples | RF-ALI-CARDAPIO-005 |
| `CMD-ClearMenuDay` | adulto da família | `menuId`, `date` | `EVT-WeeklyMenuUpdated` | `clear_menu_day` | simples | RF-ALI-CARDAPIO-019 |
| `CMD-DiscardWeeklyMenu` | adulto da família | `menuId` | `EVT-WeeklyMenuDiscarded` | `discard_weekly_menu` | simples | RF-ALI-CARDAPIO-020 |
| `CMD-DismissMenuSetupGuide` | adulto da família (o próprio guia) | — | `EVT-MenuSetupGuideDismissed` | não exposto | nenhuma | RF-ALI-CARDAPIO-013 |
| `CMD-DismissMenuWarnings` | qualquer membro da família (os próprios avisos) | `menuId`, `warnings` | `EVT-MenuWarningsDismissed` | não exposto | nenhuma | RF-ALI-CARDAPIO-009 |
| `CMD-CreateRecipe` | adulto da família | `name`, `servings`, `meals`, `ingredients`, `instructions`, `prepMinutes` (opcional), `locale` (opcional; o nome do item do catálogo base fica no idioma do app, DEC-347) | `EVT-RecipeCreated` | `create_recipe` | nenhuma | RF-ALI-RECEITA-003, RF-ALI-RECEITA-008, RF-ALI-RECEITA-012 |
| `CMD-AddRecipeToFamily` | adulto da família | `baseRecipeId`, `locale` (opcional) | `EVT-RecipeCreated` | não exposto | nenhuma | RF-ALI-RECEITA-010 |
| `CMD-UpdateRecipe` | adulto da família | `recipeId`, `name`, `servings`, `meals`, `ingredients`, `instructions`, `prepMinutes` (opcional), `locale` (opcional; o nome do item do catálogo base fica no idioma do app, DEC-347) | `EVT-RecipeUpdated` | `update_recipe` | nenhuma | RF-ALI-RECEITA-004, RF-ALI-RECEITA-008, RF-ALI-RECEITA-012 |
| `CMD-DeleteRecipe` | adulto da família | `recipeId` | `EVT-RecipeDeleted` | `delete_recipe` | simples | RF-ALI-RECEITA-005 |
| `CMD-AddFoodToFamilyCatalog` | adulto da família | `baseFoodId`, `defaultMeasure`, `locale` (opcional; o nome do item do catálogo base fica no idioma do app, DEC-347) | `EVT-FoodCreated` | `add_food_to_family_catalog` | nenhuma | RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-009 |
| `CMD-CreateFood` | adulto da família | `name`, `brand`, `barcode`, `state`, `category`, `basis`, `values`, `nutrients`, `measures`, `allergens`, `notForDiets` | `EVT-FoodCreated` | `create_food` | nenhuma | RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-016, RF-ALI-RESTRICAO-006 |
| `CMD-UpdateFood` | adulto da família | `foodId`, `name`, `brand`, `category`, `values`, `nutrients`, `measures` | `EVT-FoodUpdated` | `update_food` | nenhuma | RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013 |
| `CMD-CreateCompositeFood` | adulto da família | `name`, `category`, `servingName`, `servings`, `ingredients`, `menuMeals` | `EVT-FoodCreated`, `EVT-FoodMenuMealsSet` | `create_composite_food` | nenhuma | RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-021 |
| `CMD-UpdateCompositeFood` | adulto da família | `foodId`, `name`, `category`, `servingName`, `servings`, `ingredients` | `EVT-FoodUpdated`, `EVT-RecipeUpdated` | `update_composite_food` | nenhuma | RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-021 |
| `CMD-DeleteFood` | adulto da família | `foodId` | `EVT-FoodDeleted` | `delete_food` | simples | RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-009 |
| `CMD-AddFoodMeasure` | adulto da família | `foodId`, `measure` | `EVT-FoodUpdated` | `add_food_measure` | nenhuma | RF-ALI-ALIMENTO-010 |
| `CMD-SetFoodAllergens` | adulto da família | `foodId`, `allergens`, `notForDiets` | `EVT-FoodUpdated` | `set_food_allergens` | nenhuma | RF-ALI-RESTRICAO-006 |
| `CMD-SetFoodMenuMeals` | adulto da família | `foodId`, `meals` | `EVT-FoodMenuMealsSet` | não exposto | nenhuma | RF-ALI-ALIMENTO-019 |
| `CMD-SetMemberMacroTargets` | self; outro adulto da família (sem delegação); guardian (dependente) | `memberId`, `targets` | `EVT-MacroTargetsSet` | `set_member_macro_targets` | nenhuma | RF-ALI-MACRO-001, RF-ALI-MACRO-002, RF-ALI-MACRO-004, RF-ALI-MACRO-006, RF-ALI-MACRO-009, RF-ALI-MACRO-011 |
| `CMD-DeleteMemberMacroTargets` | self; outro adulto da família (sem delegação); guardian (dependente) | `memberId` | `EVT-MacroTargetsDeleted` | `delete_member_macro_targets` | simples | RF-ALI-MACRO-005 |
| `CMD-SetDailyFood` | self; outro adulto da família (sem delegação); guardian (dependente) | `memberId`, `foodId`, `amount` | `EVT-DailyFoodSet` | não exposto | nenhuma | RF-ALI-MACRO-013 |
| `CMD-LogFood` | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | `memberId`, `date`, `meal`, `items`, `locale` (opcional; o nome do item do catálogo base fica no idioma do app, DEC-347) | `EVT-DiaryEntriesLogged` | `log_food` | nenhuma | RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-007, RF-ALI-DIARIO-015, RF-ALI-DIARIO-017 |
| `CMD-LogPlannedMeal` | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | `memberId`, `date`, `meal`, `servings`, `replacement` (opcional), `locale` (opcional; o nome do item do catálogo base fica no idioma do app, DEC-347) | `EVT-DiaryEntriesLogged` | `log_planned_meal` | nenhuma | RF-ALI-DIARIO-006 |
| `CMD-UpdateDiaryEntry` | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | `entryId`, `meal`, `measureId`, `quantity`, `quick`, `quickName` | `EVT-DiaryEntryUpdated` | `update_diary_entry` | nenhuma | RF-ALI-DIARIO-008, RF-ALI-DIARIO-020 |
| `CMD-DeleteDiaryEntry` | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | `entryId` | `EVT-DiaryEntryDeleted` | `delete_diary_entry` | simples | RF-ALI-DIARIO-008 |
| `CMD-CopyDiaryMeal` | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | `memberId`, `fromDate`, `fromMeal`, `toDate`, `toMeal` | `EVT-DiaryEntriesLogged` | `copy_diary_meal` | nenhuma | RF-ALI-DIARIO-010 |
| `CMD-SetFavoriteItem` | self; guardian (dependente); dependent com conta (o próprio) | `memberId`, `itemKind`, `itemId`, `favorite` | `EVT-FavoriteItemSet` | `set_favorite_item` | nenhuma | RF-ALI-DIARIO-009 |
| `CMD-SetDietaryRestrictions` | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (as próprias) | `memberId`, `diet`, `restrictions` | `EVT-DietaryRestrictionsSet` | `set_dietary_restrictions` | simples | RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003 |
| `CMD-PrepareShoppingList` | qualquer membro da família com conta, inclusive o dependente | — | `EVT-ShoppingListUpdated` | não exposto | nenhuma | RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002 |
| `CMD-AddShoppingItems` | qualquer membro da família com conta, inclusive o dependente | `texts` | `EVT-ShoppingListUpdated` | `add_shopping_items` | nenhuma | RF-ALI-COMPRAS-004 |
| `CMD-UpdateShoppingItem` | qualquer membro da família com conta, inclusive o dependente | `itemId`, `text`, `beforeItemId` | `EVT-ShoppingListUpdated` | `update_shopping_item` | nenhuma | RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-006 |
| `CMD-SetShoppingItemsChecked` | qualquer membro da família com conta, inclusive o dependente | `itemIds`, `checked` | `EVT-ShoppingListUpdated` | `set_shopping_items_checked` | nenhuma | RF-ALI-COMPRAS-005 |
| `CMD-RemoveShoppingItem` | qualquer membro da família com conta, inclusive o dependente | `itemId` | `EVT-ShoppingListUpdated` | `remove_shopping_item` | simples | RF-ALI-COMPRAS-004 |
| `CMD-ClearCheckedShoppingItems` | qualquer membro da família com conta, inclusive o dependente | — | `EVT-ShoppingListUpdated` | `clear_checked_shopping_items` | simples | RF-ALI-COMPRAS-007 |
| `CMD-RestoreShoppingItems` | qualquer membro da família com conta, inclusive o dependente | `itemIds` | `EVT-ShoppingListUpdated` | não exposto | nenhuma | RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-007 |

## Queries

| ID | Quem pode | Retorna | Ferramenta do assistente | Requisitos |
|---|---|---|---|---|
| `QRY-GetWeeklyMenu` | qualquer membro da família (metas de outros adultos visíveis a adultos; dependente com conta vê a própria cobertura) | Cardápio da semana (ou de um dia) com estado, refeições, porções por membro e cobertura das metas. | `get_weekly_menu` | RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-011, RF-ALI-MACRO-007, RF-ALI-ALIMENTO-019, RF-ALI-CARDAPIO-014 |
| `QRY-PreviewMenuDay` | adulto da família | Prévia de um dia do cardápio montado passo a passo: quantidades, cobertura e sugestões, sem gravar. Vai por `POST /queries/PreviewMenuDay`, com os parâmetros no corpo, e quem responde é o `command-side`, onde está o cálculo da geração (ADR-0092). | — | RF-ALI-CARDAPIO-016 |
| `QRY-GetMenuSetupGuide` | adulto da família (o próprio guia; dependente recebe `visible: false`) | Guia de primeiro uso do cardápio: se aparece e o progresso de cada passo (RN-ALI-CARDAPIO-014), lido dos dados da família. | não exposto | RF-ALI-CARDAPIO-013 |
| `QRY-GetHomeNutritionSummary` | adulto da família (os membros ativos que ele pode ver) | Alimentação do Início: consumo de hoje contra a meta, refeições do cardápio e registradas por dia do período (até 92 dias) e os passos do guia, numa chamada só. | não exposto | RF-INI-PAINEL-002, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-010, RF-INI-PAINEL-011, RF-INI-PAINEL-012, RF-INI-PASSOS-004 |
| `QRY-SearchRecipes` | qualquer membro da família | Receitas da família por nome e refeição. | `search_recipes` | RF-ALI-RECEITA-001 |
| `QRY-GetRecipe` | qualquer membro da família | Receita com ingredientes nas medidas do alimento, valores por ingrediente e por porção, nutrientes por porção. | `get_recipe` | RF-ALI-RECEITA-002, RF-ALI-RECEITA-006, RF-ALI-RECEITA-009, RF-ALI-RECEITA-012 |
| `QRY-SearchBaseRecipes` | qualquer membro da família | Receitas do app (catálogo base de receitas) por nome e refeição, com a cópia que a família já tem. | não exposto | RF-ALI-RECEITA-010 |
| `QRY-GetBaseRecipe` | qualquer membro da família | Receita do app, só leitura: ingredientes com as quantidades, valores por ingrediente e por porção, e a cópia que a família já tem. Sem modo de preparo nem endereço da receita original. | não exposto | RF-ALI-RECEITA-010 |
| `QRY-SearchFoods` | qualquer membro da família | Busca nos catálogos base e da família por nome ou marca, com filtro de categoria; mostra o selo de verificado. | `search_foods` | RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-015 |
| `QRY-GetFood` | qualquer membro da família | Alimento com valores por 100 g/mL, medidas, nutrientes, distribuição das calorias por macro, categoria, alérgenos e selo; no alimento composto, também os ingredientes e a porção. | `get_food` | RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019 |
| `QRY-LookupFoodByBarcode` | qualquer membro da família | Procura um produto pelo código (EAN/UPC) no catálogo da família e no base. | `lookup_food_by_barcode` | RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-008, RF-ALI-DIARIO-004 |
| `QRY-GetMemberMacroTargets` | self; outro adulto da família; guardian (dependente); dependent com conta (a própria) | Meta do membro (gramas, calorias, % e origem), alimentos do dia a dia, aviso de meta sugerida antiga e, se pedido, o histórico de versões. Com `locale`, o alimento do catálogo base vem com o nome no idioma do app (DEC-347). | `get_member_macro_targets` | RF-ALI-MACRO-003, RF-ALI-MACRO-007, RF-ALI-MACRO-008, RF-ALI-MACRO-012, RF-ALI-MACRO-013 |
| `QRY-CalculateSuggestedMacroTargets` | self; outro adulto da família; nunca para dependente | Calcula a meta sugerida de um adulto (Mifflin-St Jeor × atividade, ajuste pelo ritmo, piso por sexo) e mostra a conta; não grava nada. | `calculate_suggested_macro_targets` | RF-ALI-MACRO-010, RF-ALI-MACRO-012 |
| `QRY-GetFoodDiary` | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | Diário do membro num dia: registros por refeição, totais, restante, macros, faixas por refeição com situação e nutrientes (parciais marcados). | `get_food_diary` | RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-016, RF-ALI-ALIMENTO-019 |
| `QRY-ListRecentAndFavoriteItems` | self; outro adulto da família (sem delegação); guardian (dependente); dependent com conta (o próprio) | Recentes do membro (até 20, últimos 30 dias, com a última quantidade) e favoritos da família, para a busca do diário. | não exposto | RF-ALI-DIARIO-009, RF-ALI-DIARIO-017 |
| `QRY-GetDietaryRestrictions` | self; outro adulto da família; guardian (dependente); dependent com conta (as próprias) | Dieta e alergias do membro, com o que cada uma exclui. | `get_dietary_restrictions` | RF-ALI-RESTRICAO-001, RF-ALI-RESTRICAO-002, RF-ALI-RESTRICAO-003, RF-ALI-RESTRICAO-005 |
| `QRY-GetShoppingList` | qualquer membro da família com conta, inclusive o dependente | Lista de compras da família: o que falta comprar, na ordem da família, e os comprados dos últimos 30 dias, do marcado por último ao mais antigo. | `get_shopping_list` | RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007 |

**Rota pública, fora do CQRS (`DEC-1714`):** `GET /api/nutrition/v1/open-data/open-food-facts` redireciona, sem login, para o arquivo da cópia aberta dos produtos de marca (`RN-IDF-SOBRE-009`, `RF-IDF-SOBRE-005`). Não lê nem devolve dado de família, e só existe onde há produtos de marca.

## Eventos

| ID (`type` = `mfp.nutrition.<Nome>.v1`) | Quando | Campos principais de `data` | Consumidores previstos |
|---|---|---|---|
| `EVT-WeeklyMenuGenerated` | Cardápio gerado ou replicado (Rascunho). | `menuId`, `weekStart`, `replaced`, `mealCount` | projeções, Início (07) |
| `EVT-WeeklyMenuUpdated` | Refeição do cardápio trocada, ajustada ou replicada, ou dia limpo. | `menuId`, `weekStart`, `changed` | projeções, Início (07) |
| `EVT-WeeklyMenuApproved` | Cardápio aprovado. | `menuId`, `weekStart` | projeções, Início (07) |
| `EVT-WeeklyMenuDiscarded` | Cardápio da semana descartado. O registro da semana fica sem o cardápio, só com a versão, para o próximo continuar dela. | `menuId`, `weekStart` | projeções, Início (07) |
| `EVT-MenuSetupGuideDismissed` | Guia de primeiro uso do cardápio dispensado por um membro. | `memberId` | projeções |
| `EVT-MenuWarningsDismissed` | Avisos do cardápio de uma semana dispensados por um membro. | `memberId`, `weekStart` | projeções |
| `EVT-RecipeCreated` | Receita criada. | `recipeId` | projeções |
| `EVT-RecipeUpdated` | Receita alterada. | `recipeId` | projeções |
| `EVT-RecipeDeleted` | Receita excluída. | `recipeId` | projeções |
| `EVT-FoodCreated` | Alimento da família criado (cadastro ou vínculo com o base). | `foodId`, `fromBaseFoodId` | projeções (busca) |
| `EVT-FoodUpdated` | Alimento da família alterado (valores, medidas ou alérgenos). | `foodId` | projeções (busca) |
| `EVT-FoodDeleted` | Alimento da família excluído. | `foodId` | projeções (busca) |
| `EVT-FoodMenuMealsSet` | Refeições em que o cardápio pode usar um alimento marcadas ou desmarcadas pela família. | `foodId` | projeções |
| `EVT-MacroTargetsSet` | Meta do membro definida ou alterada (sem os valores: só a referência e a origem). | `memberId`, `origin` | projeções, Início (07) |
| `EVT-MacroTargetsDeleted` | Meta do membro removida. | `memberId` | projeções, Início (07) |
| `EVT-DailyFoodSet` | Alimentos do dia a dia de um membro alterados (sem os alimentos: só a referência). | `memberId` | projeções |
| `EVT-DiaryEntriesLogged` | Registros entraram no diário (sem valores nem nomes de alimentos). | `memberId`, `date`, `meal`, `entryIds` | projeções, Início (07) |
| `EVT-DiaryEntryUpdated` | Registro do diário alterado. | `memberId`, `date`, `entryId` | projeções |
| `EVT-DiaryEntryDeleted` | Registro do diário removido. | `memberId`, `date`, `entryId` | projeções |
| `EVT-FavoriteItemSet` | Favorito marcado ou desmarcado. | `memberId`, `itemKind`, `itemId`, `favorite` | projeções |
| `EVT-DietaryRestrictionsSet` | Dieta ou alergias do membro alteradas (sem a lista: o cardápio relê a projeção). | `memberId` | geração do cardápio, projeções |
| `EVT-ShoppingListUpdated` | Lista de compras alterada por uma pessoa (sem o texto dos itens). | `change` | projeções |

## Eventos consumidos

| Evento | Origem | Efeito |
|---|---|---|
| `EVT-MemberJoined`, `EVT-MemberRemoved`, `EVT-MemberLeft` | `servico-identidade-familia` | Projeção de membros (porções do cardápio, seletor do diário); saída apaga diário, metas e restrições do membro; os favoritos são da família e ficam |
| `EVT-FamilyDeleted`, `EVT-UserAccountDeleted` | `servico-identidade-familia` | Exclusão dos dados da família ou do membro |
| `EVT-DependentConvertedToAdult` | `servico-identidade-familia` | O responsável perde o acesso ao diário, metas e restrições do membro |
| `EVT-HealthProfileUpdated`, `EVT-ProgressRecorded`, `EVT-ProgressEntryUpdated`, `EVT-ProgressEntryDeleted`, `EVT-GoalCreated`, `EVT-GoalUpdated`, `EVT-GoalDeleted` | `servico-saude` | Cópia mínima por membro adulto (perfil, últimos pesos e objetivo de peso ativo) para a meta sugerida e o aviso de meta antiga (`RN-ALI-MACRO-014` a `-016`, DEC-744); apagada quando o membro sai ou a família é excluída |

## Requisitos sem contrato próprio

| Requisito | Por quê |
|---|---|
| `RF-ALI-DIARIO-015` | Escolha da refeição no botão "Adicionar" é só de interface; o registro usa `CMD-LogFood`; "Exercício" abre o registro rápido do módulo 03 (`CMD-LogWorkoutSession`) |
| `RF-ALI-ALIMENTO-009` | Regra de autorização dos commands de alimento (o base não é alterável pela família), sem command próprio |

## Perguntas em aberto

1. ~~`EVT-HealthProfileUpdated` ainda não existe no catálogo do `servico-saude`~~: resolvido pela DEC-744 (os eventos da Saúde levam os valores; a alimentação guarda uma cópia mínima).
2. Upload da foto da receita: saiu da primeira implementação (`BL-ALI-RECEITA-01`, revisão r02 do módulo 02).
