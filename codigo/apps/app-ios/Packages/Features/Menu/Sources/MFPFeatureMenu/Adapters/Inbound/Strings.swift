// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var commonCancel: String { pick("Cancelar", "Cancel") }
    static var commonClose: String { pick("Fechar", "Close") }
    static var commonBack: String { pick("Voltar", "Back") }
    static var commonRetry: String { pick("Tentar de novo", "Try again") }
    static var commonNetwork: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static var commonLoading: String { pick("Carregando…", "Loading…") }
    static var menuError: String { pick("Não foi possível carregar. Tente de novo em instantes.", "Couldn't load. Try again in a moment.") }
    static var commonLoadError: String { pick("Não foi possível carregar", "Couldn't load") }
    static var navMenu: String { pick("Alimentação", "Food") }
    static var navNutrition: String { pick("Alimentação", "Nutrition") }
    static func shellLoadingModule(_ module: String) -> String { pick("Carregando \(module)…", "Loading \(module)…") }
    static var menuTitle: String { pick("Cardápio da semana", "Weekly menu") }
    static var menuEmpty: String { pick("Cardápio da semana vazio", "This week's menu is empty") }
    static var menuPlaceholderBody: String { pick("Cardápio semanal.", "Weekly menu.") }
    static var navMenuSection: String { pick("Cardápio", "Menu") }
    static var nutritionBreakfast: String { pick("Café da manhã", "Breakfast") }
    static var nutritionLunch: String { pick("Almoço", "Lunch") }
    static var nutritionAfternoonSnack: String { pick("Lanche da tarde", "Afternoon snack") }
    static var nutritionDinner: String { pick("Jantar", "Dinner") }
    static var nutritionLateSnack: String { pick("Lanche da noite", "Late-night snack") }
    static var nutritionMeal: String { pick("Refeição", "Meal") }
    static var nutritionMacros: String { pick("Macros", "Macros") }
    static var nutritionCalories: String { pick("Calorias", "Calories") }
    static var nutritionCarbs: String { pick("Carboidrato", "Carbs") }
    static var nutritionProtein: String { pick("Proteína", "Protein") }
    static var nutritionFat: String { pick("Gordura", "Fat") }
    static var nutritionSaturated: String { pick("Saturada", "Saturated") }
    static var nutritionUnsaturated: String { pick("Insaturada", "Unsaturated") }
    static var nutritionOptional: String { pick("(opcional)", "(optional)") }
    static var nutritionRecipe: String { pick("Receita", "Recipe") }
    static var nutritionMeasure: String { pick("Medida", "Measure") }
    static var nutritionFacts: String { pick("Informação nutricional", "Nutrition facts") }
    static func nutritionFactsPer(_ amount: String) -> String { pick("Informação nutricional (por \(amount))", "Nutrition facts (per \(amount))") }
    static func nutritionValuesPer(_ amount: String) -> String { pick("Valores por \(amount)", "Values per \(amount)") }
    static func nutritionSplitLabel(_ carbs: String, _ protein: String, _ fat: String) -> String { pick("Carboidrato \(carbs)%, proteína \(protein)%, gordura \(fat)% das calorias", "Carbs \(carbs)%, protein \(protein)%, fat \(fat)% of calories") }
    static func nutritionKcalPerServing(_ kcal: String) -> String { pick("\(kcal) kcal por porção", "\(kcal) kcal per serving") }
    static func nutritionContains(_ allergen: String) -> String { pick("Contém \(allergen)", "Contains \(allergen)") }
    static func nutritionRestrictionWarning(_ allergen: String, _ restriction: String, _ member: String) -> String { pick("Contém \(allergen): atenção à \(restriction) de \(member)", "Contains \(allergen): mind \(member)'s \(restriction)") }
    static var nutritionAllergensMissing: String { pick("Alérgenos não informados", "Allergens not provided") }
    static var nutritionLog: String { pick("Registrar", "Log") }
    static var nutritionAdd: String { pick("Adicionar", "Add") }
    static var nutritionEdit: String { pick("Editar", "Edit") }
    static var nutritionDelete: String { pick("Excluir", "Delete") }
    static func nutritionDeleteNamed(_ name: String) -> String { pick("Excluir “\(name)”?", "Delete “\(name)”?") }
    static var nutritionUndo: String { pick("Desfazer", "Undo") }
    static var nutritionMoreActions: String { pick("Mais ações", "More actions") }
    static var nutritionMarkFavorite: String { pick("Marcar como favorito", "Mark as favorite") }
    static var nutritionYou: String { pick("Você", "You") }
    static var nutritionWhoseData: String { pick("De quem são os dados", "Whose data") }
    static var nutritionName: String { pick("Nome", "Name") }
    static var nutritionToday: String { pick("Hoje", "Today") }
    static var nutritionYesterday: String { pick("Ontem", "Yesterday") }
    static var nutritionTomorrow: String { pick("Amanhã", "Tomorrow") }
    static var menuThisWeek: String { pick("Esta semana", "This week") }
    static var menuPastWeek: String { pick("Semana passada", "Last week") }
    static var menuStatusApproved: String { pick("Aprovado", "Approved") }
    static var menuStatusDraft: String { pick("Rascunho", "Draft") }
    static var menuCoverageToday: String { pick("Cobertura das metas hoje", "Target coverage today") }
    static func menuCoveragePercent(_ percent: String) -> String { pick("\(percent)% da meta", "\(percent)% of target") }
    static var menuTargetMet: String { pick("Meta atendida", "Target met") }
    static var menuMacroMet: String { pick("Atendido", "Met") }
    static func menuMemberCoverage(_ name: String, _ percent: String) -> String { pick("\(name): \(percent)% da meta", "\(name): \(percent)% of target") }
    static var menuNoTarget: String { pick("sem meta", "no target") }
    static func menuNoTargetNote(_ name: String) -> String { pick("\(name): sem meta, sem cobertura. Cada adulto vê a cobertura de todos os membros.", "\(name): no target, no coverage. Every adult sees the coverage of all members.") }
    static var menuPreviousWeek: String { pick("Semana anterior", "Previous week") }
    static var menuNextWeek: String { pick("Próxima semana", "Next week") }
    static var menuDay: String { pick("Dia", "Day") }
    static func menuAdjustNamed(_ name: String) -> String { pick("Ajustar \(name)", "Adjust \(name)") }
    static var menuEmptyTitle: String { pick("Ainda não há cardápio para esta semana", "There's no menu for this week yet") }
    static var menuEmptyBody: String { pick("Gere um cardápio com as receitas da família, as metas de cada um e as restrições, ou repita uma semana anterior.", "Generate a menu from the family's recipes, everyone's targets and restrictions, or repeat a previous week.") }
    static var menuGenerate: String { pick("Gerar cardápio", "Generate menu") }
    static var menuRepeatWeek: String { pick("Repetir uma semana", "Repeat a week") }
    static func menuGenerateBody(_ restrictions: String) -> String { pick("Usa as receitas da família, as metas e as restrições de cada um (\(restrictions)).", "Uses the family's recipes, and everyone's targets and restrictions (\(restrictions)).") }
    static var menuIncludeLateSnack: String { pick("Incluir o lanche da noite", "Include the late-night snack") }
    static var menuReplaceDraft: String { pick("Substituir o rascunho atual", "Replace the current draft") }
    static var menuReplaceDraftHint: String { pick("O rascunho de agora é descartado.", "The current draft is discarded.") }
    static var menuGenerateAction: String { pick("Gerar", "Generate") }
    static var menuGeneratingTitle: String { pick("Gerando o cardápio", "Generating the menu") }
    static func menuGeneratingBody(_ recipes: String, _ people: String, _ days: String, _ meals: String, _ restrictions: String) -> String { pick("Combinando \(recipes) receitas para \(people) pessoas, \(days) dias e \(meals) refeições, \(restrictions).", "Combining \(recipes) recipes for \(people) people, \(days) days and \(meals) meals, \(restrictions).") }
    static func menuWithoutFor(_ what: String, _ member: String) -> String { pick("sem \(what) para \(member)", "without \(what) for \(member)") }
    static func menuDietFor(_ diet: String, _ member: String) -> String { pick("dieta \(diet) para \(member)", "\(diet) diet for \(member)") }
    static var menuNoRestrictionsAtTable: String { pick("sem restrições à mesa", "with no restrictions at the table") }
    static var menuGenerating: String { pick("Gerando", "Generating") }
    static var menuDraftBanner: String { pick("Rascunho. Ajuste o que quiser e aprove para a família ver como cardápio da semana.", "Draft. Adjust anything you want and approve it so the family sees it as the week's menu.") }
    static var menuApprove: String { pick("Aprovar", "Approve") }
    static func menuProteinNotMetTitle(_ name: String) -> String { pick("Meta de proteína de \(name) não atendida", "\(name)'s protein target not met") }
    static var menuFewCompatibleRecipes: String { pick("Poucas receitas compatíveis com as restrições da família", "Few recipes fit the family's restrictions") }
    static var menuViewRecipes: String { pick("Ver receitas", "View recipes") }
    static func menuViewTargetOf(_ name: String) -> String { pick("Ver meta da \(name)", "View \(name)'s target") }
    static func menuApproveTitle(_ range: String) -> String { pick("Aprovar o cardápio de \(range)?", "Approve the menu for \(range)?") }
    static var menuApproveBody: String { pick("A família passa a ver este cardápio. Depois de aprovado, você ainda pode ajustar: ele continua aprovado e a mudança fica registrada.", "The family will see this menu. After approval you can still adjust it: it stays approved and the change is recorded.") }
    static func menuApproved(_ range: String) -> String { pick("Cardápio de \(range) aprovado.", "Menu for \(range) approved.") }
    static var menuAdjustMeal: String { pick("Ajustar refeição", "Adjust meal") }
    static var menuServings: String { pick("Porções", "Servings") }
    static var menuServingsHint: String { pick("Calculadas pela meta de cada um. Mudar aqui recalcula a cobertura do dia.", "Calculated from each person's target. Changing them here recalculates the day's coverage.") }
    static var menuSwapRecipe: String { pick("Trocar a receita", "Swap the recipe") }
    static var menuRepeatOtherDays: String { pick("Repetir em outros dias", "Repeat on other days") }
    static var menuLeaveEmpty: String { pick("Deixar a refeição vazia", "Leave the meal empty") }
    static func menuRepeatMealIn(_ meal: String, _ day: String) -> String { pick("Repetir o \(meal) de \(day) em", "Repeat \(day)'s \(meal) on") }
    static func menuRepeatInDays(_ count: String) -> String { pick("Repetir em \(count) dia", "Repeat on \(count) day") }
    static var menuRepeatWhichWeek: String { pick("Repetir qual semana?", "Repeat which week?") }
    static func menuMealsCount(_ count: String) -> String { pick("\(count) refeições", "\(count) meals") }
    static var menuPastWeekBanner: String { pick("Semana passada. Só consulta: para usar de novo, repita a semana.", "Last week. View only: to use it again, repeat the week.") }
    static var menuRepeatThisWeek: String { pick("Repetir esta semana", "Repeat this week") }
    static var nutritionUnitOz: String { pick("oz", "oz") }
    static var nutritionUnitFlOz: String { pick("fl oz", "fl oz") }
    static var nutritionOunces: String { pick("onças", "ounces") }
    static var nutritionFluidOunces: String { pick("onças fluidas", "fluid ounces") }
    static var nutritionServing: String { pick("porção", "serving") }
    static var nutritionServings: String { pick("porções", "servings") }
    static func menuProteinCoverage(_ percent: String) -> String { pick("Prot. \(percent)%", "Prot. \(percent)%") }
    static func menuCarbsCoverage(_ percent: String) -> String { pick("Carb. \(percent)%", "Carbs \(percent)%") }
    static func menuFatCoverage(_ percent: String) -> String { pick("Gord. \(percent)%", "Fat \(percent)%") }
    static var foodsErrorAdultRequired: String { pick("Só um adulto da família pode mudar o catálogo.", "Only an adult in the family can change the catalog.") }
    static func diaryDietWarning(_ diet: String, _ member: String) -> String { pick("Não combina com a dieta \(diet) de \(member)", "Doesn't fit \(member)'s \(diet) diet") }
    static func menuRangeSameMonth(_ start: String, _ end: String, _ month: String) -> String { pick("\(start) a \(end) de \(month)", "\(month) \(start) to \(end)") }
    static func menuRangeTwoMonths(_ start: String, _ startMonth: String, _ end: String, _ endMonth: String) -> String { pick("\(start) de \(startMonth) a \(end) de \(endMonth)", "\(startMonth) \(start) to \(endMonth) \(end)") }
    static func menuRangeShortSameMonth(_ start: String, _ end: String, _ month: String) -> String { pick("\(start) a \(end) \(month)", "\(month) \(start) to \(end)") }
    static func menuRangeShortTwoMonths(_ start: String, _ startMonth: String, _ end: String, _ endMonth: String) -> String { pick("\(start) \(startMonth) a \(end) \(endMonth)", "\(startMonth) \(start) to \(endMonth) \(end)") }
    static func menuDayGroup(_ when: String, _ day: String) -> String { pick("\(when), \(day)", "\(when), \(day)") }
    static var menuNoMealsDay: String { pick("Sem refeições planejadas neste dia.", "No meals planned for this day.") }
    static var menuNoMenuToday: String { pick("Ainda não há cardápio para hoje.", "There is no menu for today yet.") }
    static var menuOpenWeek: String { pick("Ver a semana", "See the week") }
    static var menuTodayMenu: String { pick("Cardápio de hoje", "Today's menu") }
    static func menuTargetChangedTitle(_ name: String) -> String { pick("A meta de \(name) mudou", "\(name)'s target changed") }
    static var menuTargetChangedBody: String { pick("As porções deste rascunho usam a meta anterior. Gere o cardápio de novo para usar a nova.", "The servings in this draft use the previous target. Generate the menu again to use the new one.") }
    static func menuTargetNotMetTitle(_ macro: String, _ name: String) -> String { pick("Meta de \(macro) de \(name) não atendida", "\(name)'s \(macro) target not met") }
    static func menuTargetNotMetBody(_ macro: String, _ name: String, _ percent: String, _ day: String) -> String { pick("A meta de \(macro) de \(name) ficou em \(percent)% em \(day).", "\(name)'s \(macro) target was at \(percent)% on \(day).") }
    static var menuTargetNotMetHint: String { pick("Cadastre mais receitas ou ajuste a meta.", "Add more recipes or adjust the target.") }
    static func menuMoreDaysNotMet(_ count: String) -> String { pick("Mais \(count) dias com meta fora da faixa.", "\(count) more days with a target out of range.") }
    static var menuNoTargetsTitle: String { pick("Ninguém da família tem meta", "Nobody in the family has a target") }
    static var menuNoTargetsBody: String { pick("O cardápio usa 1 porção para cada um e não há cobertura a calcular.", "The menu uses 1 serving for everyone and there is no coverage to compute.") }
    static var menuSetTargets: String { pick("Metas diárias de macros", "Daily macro targets") }
    static func menuNoRecipesForMeal(_ meal: String) -> String { pick("Não há receitas para \(meal): a refeição ficou vazia.", "There are no recipes for \(meal): the meal was left empty.") }
    static var menuRepeatedRecipes: String { pick("Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana.", "There are few recipes to vary: some repeat more than twice in the week.") }
    static func menuRestrictionsLimited(_ restrictions: String) -> String { pick("Mais limitaram: \(restrictions).", "Most limiting: \(restrictions).") }
    static var menuNoRecipesTitle: String { pick("É preciso cadastrar receitas", "Recipes are needed") }
    static var menuNoRecipesBody: String { pick("O cardápio usa as receitas da família. Cadastre pelo menos uma para gerar.", "The menu uses the family recipes. Add at least one to generate it.") }
    static var menuNewRecipe: String { pick("Nova receita", "New recipe") }
    static var menuReplaceApproved: String { pick("Substituir o cardápio aprovado", "Replace the approved menu") }
    static var menuReplaceApprovedHint: String { pick("O cardápio de agora é descartado e o novo nasce em rascunho.", "The current menu is discarded and the new one starts as a draft.") }
    static func menuReplaceWeekTitle(_ range: String) -> String { pick("Substituir o cardápio de \(range)?", "Replace the menu of \(range)?") }
    static var menuReplaceWeekBody: String { pick("O cardápio de agora é descartado e a cópia nasce em rascunho.", "The current menu is discarded and the copy starts as a draft.") }
    static var menuReplace: String { pick("Substituir", "Replace") }
    static func menuWeekRepeated(_ range: String) -> String { pick("Semana repetida em \(range).", "Week repeated on \(range).") }
    static var menuNoPastWeeks: String { pick("Nenhuma semana anterior com cardápio.", "No previous week with a menu.") }
    static var menuMealSaved: String { pick("Refeição salva.", "Meal saved.") }
    static var menuMealCleared: String { pick("A refeição ficou vazia.", "The meal was left empty.") }
    static func menuMealRepeated(_ count: String) -> String { pick("Refeição repetida em \(count) dia.", "Meal repeated on \(count) day.") }
    static func menuMealRepeatedPlural(_ count: String) -> String { pick("Refeição repetida em \(count) dias.", "Meal repeated on \(count) days.") }
    static func menuRepeatInDaysPlural(_ count: String) -> String { pick("Repetir em \(count) dias", "Repeat on \(count) days") }
    static func menuGenerated(_ range: String) -> String { pick("Cardápio de \(range) gerado em rascunho.", "Menu of \(range) generated as a draft.") }
    static var menuGuideOverline: String { pick("Primeiros passos", "First steps") }
    static var menuGuideTitle: String { pick("Prepare o primeiro cardápio", "Set up your first menu") }
    static var menuGuideBody: String { pick("Com a meta de cada adulto e algumas receitas por refeição, o cardápio sai sem refeições vazias.", "With each adult's target and a few recipes per meal, the menu comes out with no empty meals.") }
    static var menuGuideDismiss: String { pick("Dispensar", "Dismiss") }
    static var menuGuideProgressLabel: String { pick("Progresso do guia", "Guide progress") }
    static func menuGuideProgress(_ done: String, _ total: String) -> String { pick("\(done) de \(total) passos feitos", "\(done) of \(total) steps done") }
    static var menuGuideDoneStep: String { pick("Feito. ", "Done. ") }
    static var menuGuideStepTargets: String { pick("Meta de cada adulto", "Each adult's target") }
    static var menuGuideStepBreakfast: String { pick("Receitas de café da manhã", "Breakfast recipes") }
    static var menuGuideStepLunchDinner: String { pick("Receitas de almoço e jantar", "Lunch and dinner recipes") }
    static var menuGuideStepSnack: String { pick("Receitas de lanche", "Snack recipes") }
    static func menuGuideAdults(_ count: String, _ total: String) -> String { pick("\(count) de \(total) adultos", "\(count) of \(total) adults") }
    static func menuGuideRecipes(_ count: String, _ total: String) -> String { pick("\(count) de \(total) receitas", "\(count) of \(total) recipes") }
    static var menuGuideCalculate: String { pick("Calcular", "Calculate") }
    static func menuGuideCalculateFor(_ name: String) -> String { pick("Calcular a meta de \(name)", "Calculate \(name)'s target") }
    static var menuGuideAdd: String { pick("Adicionar", "Add") }
    static var menuGuideAddBreakfast: String { pick("Adicionar receitas de café da manhã", "Add breakfast recipes") }
    static var menuGuideAddLunchDinner: String { pick("Adicionar receitas de almoço e jantar", "Add lunch and dinner recipes") }
    static var menuGuideAddSnack: String { pick("Adicionar receitas de lanche", "Add snack recipes") }
    static var menuChooseRecipe: String { pick("Escolher a receita", "Choose the recipe") }
    static var menuSearchRecipes: String { pick("Buscar receita", "Search recipe") }
    static func menuIncompatibleTitle(_ recipe: String, _ meal: String) -> String { pick("Usar “\(recipe)” no \(meal)?", "Use “\(recipe)” for \(meal)?") }
    static func menuIncompatibleMeal(_ meals: String, _ meal: String) -> String { pick("A receita é de \(meals): a categoria não combina com o \(meal).", "The recipe is for \(meals): the category does not match \(meal).") }
    static var menuUseAnyway: String { pick("Usar mesmo assim", "Use anyway") }
    static var menuManualServing: String { pick("ajustada à mão", "set by hand") }
    static func menuMemberServing(_ name: String, _ count: String, _ unit: String) -> String { pick("\(name): \(count) \(unit)", "\(name): \(count) \(unit)") }
    static var menuSave: String { pick("Salvar", "Save") }
    static var menuMealNotFound: String { pick("Esta refeição não está mais no cardápio.", "This meal is no longer in the menu.") }
    static var menuErrorPastWeek: String { pick("Semana passada: só consulta.", "Past week: read only.") }
    static var menuErrorMenuExists: String { pick("A semana já tem cardápio. Confirme a substituição.", "The week already has a menu. Confirm the replacement.") }
    static var menuErrorGeneric: String { pick("Não foi possível salvar. Tente de novo.", "Could not save. Try again.") }
    static var menuLoggedPlanned: String { pick("Registrado do cardápio.", "Logged from the menu.") }
    static func menuMacroBarLabel(_ protein: String, _ carbs: String, _ fat: String) -> String { pick("Proteína \(protein)%, carboidrato \(carbs)%, gordura \(fat)%", "Protein \(protein)%, carbs \(carbs)%, fat \(fat)%") }
    static func menuDayIsToday(_ day: String) -> String { pick("\(day) · hoje", "\(day) · today") }
    static func menuWeekLine(_ range: String, _ status: String) -> String { pick("\(range) · \(status)", "\(range) · \(status)") }
    static func menuFoodPerServing(_ portion: String, _ kcal: String) -> String { pick("\(portion) por porção · \(kcal) kcal", "\(portion) per serving · \(kcal) kcal") }
    static var menuCloseWarning: String { pick("Fechar aviso", "Close warning") }
    static func menuMoreWarnings(_ count: String) -> String { pick("Mais \(count) avisos", "\(count) more warnings") }
    static var menuOneMoreWarning: String { pick("Mais 1 aviso", "1 more warning") }
    static var menuFewerWarnings: String { pick("Mostrar menos", "Show less") }
    static func menuServingChip(_ name: String, _ count: String, _ unit: String) -> String { pick("\(name), \(count) \(unit)", "\(name), \(count) \(unit)") }
    static func menuWeekOf(_ range: String) -> String { pick("Semana de \(range)", "Week of \(range)") }
    static var menuFlexibleIngredients: String { pick("Ingredientes flexíveis", "Flexible ingredients") }
    static func menuFlexibleHint(_ unit: String) -> String { pick("Em \(unit), ajustados à meta de cada um. Mudar aqui recalcula a cobertura do dia.", "In \(unit), adjusted to each person's target. Changing them here recalculates the day's coverage.") }
    static func menuFlexibleInRecipe(_ amount: String) -> String { pick("Na receita: \(amount) por porção", "In the recipe: \(amount) per serving") }
    static func menuFlexibleTotal(_ amount: String) -> String { pick("Preparar \(amount) no total", "Prepare \(amount) in total") }
    static func menuFlexibleFor(_ food: String, _ member: String, _ unit: String) -> String { pick("\(food) para \(member), em \(unit)", "\(food) for \(member), in \(unit)") }
    static var menuFlexibleInvalid: String { pick("Informe uma quantidade, como 60.", "Enter an amount, such as 60.") }
    static func menuOwnAmounts(_ amounts: String) -> String { pick("Para você: \(amounts)", "For you: \(amounts)") }
    static func menuAmountOfFood(_ amount: String, _ food: String) -> String { pick("\(amount) de \(food)", "\(amount) of \(food)") }
    static var shoppingTitle: String { pick("Lista de compras", "Shopping list") }
    static var shoppingViewList: String { pick("Ver lista", "View list") }
    static var shoppingViewMenu: String { pick("Ver cardápio", "View menu") }
    static var shoppingToBuy: String { pick("A comprar", "To buy") }
    static var shoppingChecked: String { pick("Comprados", "Bought") }
    static var shoppingCheckedOne: String { pick("1 comprado", "1 bought") }
    static func shoppingCheckedMany(_ count: String) -> String { pick("\(count) comprados", "\(count) bought") }
    static var shoppingAdd: String { pick("Adicionar item", "Add item") }
    static var shoppingNewItem: String { pick("Novo item", "New item") }
    static var shoppingNewItemPlaceholder: String { pick("Escreva um item", "Write an item") }
    static var shoppingItem: String { pick("Item", "Item") }
    static var shoppingRemove: String { pick("Remover", "Remove") }
    static func shoppingRemoved(_ name: String) -> String { pick("\(name) removido.", "\(name) removed.") }
    static var shoppingClear: String { pick("Limpar comprados", "Clear bought") }
    static var shoppingClearedOne: String { pick("1 comprado apagado.", "1 bought item deleted.") }
    static func shoppingClearedMany(_ count: String) -> String { pick("\(count) comprados apagados.", "\(count) bought items deleted.") }
    static func shoppingMove(_ name: String) -> String { pick("Mover \(name)", "Move \(name)") }
    static var shoppingMoveUp: String { pick("Mover para cima", "Move up") }
    static var shoppingMoveDown: String { pick("Mover para baixo", "Move down") }
    static var shoppingEmptyTitle: String { pick("Nada para comprar", "Nothing to buy") }
    static var shoppingEmptyBody: String { pick("Aprove o cardápio da semana e os ingredientes aparecem aqui, ou escreva um item.", "Approve the week's menu and the ingredients show up here, or write an item.") }
    static var shoppingFull: String { pick("A lista chegou a 300 itens. Marque ou remova algum para adicionar outro.", "The list has reached 300 items. Check or remove one to add another.") }
    static func shoppingOffline(_ time: String) -> String { pick("Sem conexão, mostrando dados de \(time). Conecte-se para mudar a lista.", "Offline, showing data from \(time). Connect to change the list.") }
    static var shoppingLoading: String { pick("Carregando", "Loading") }
    static var shoppingGone: String { pick("Este item já saiu da lista.", "This item is no longer on the list.") }
}
