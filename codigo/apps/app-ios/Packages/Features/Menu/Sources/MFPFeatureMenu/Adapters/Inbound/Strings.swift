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
    static var addFoodSearchPlaceholder: String { pick("Buscar alimento ou receita", "Search food or recipe") }
    static var diaryRemaining: String { pick("Restam", "Remaining") }
    static var diaryAbove: String { pick("Acima", "Over") }
    static var diarySwap: String { pick("Trocar", "Swap") }
    static func diarySwapFor(_ name: String) -> String { pick("Trocar \(name)", "Swap \(name)") }
    static var diaryNextDay: String { pick("Próximo dia", "Next day") }
    static var diaryQuantity: String { pick("Quantidade", "Amount") }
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
    static var menuGenerate: String { pick("Gerar cardápio", "Generate menu") }
    static var menuRepeatWeek: String { pick("Repetir uma semana", "Repeat a week") }
    static func menuGenerateBody(_ restrictions: String) -> String { pick("Usa as receitas da família, as metas e as restrições de cada um (\(restrictions)).", "Uses the family's recipes, and everyone's targets and restrictions (\(restrictions)).") }
    static var menuIncludeLateSnack: String { pick("Incluir o lanche da noite", "Include the late-night snack") }
    static var menuReplaceDraft: String { pick("Substituir o rascunho atual", "Replace the current draft") }
    static var menuReplaceDraftHint: String { pick("O rascunho de agora é descartado.", "The current draft is discarded.") }
    static var menuGenerateAction: String { pick("Gerar", "Generate") }
    static var menuGeneratingTitle: String { pick("Gerando o cardápio", "Generating the menu") }
    static func menuWithoutFor(_ what: String, _ member: String) -> String { pick("sem \(what) para \(member)", "without \(what) for \(member)") }
    static func menuDietFor(_ diet: String, _ member: String) -> String { pick("dieta \(diet) para \(member)", "\(diet) diet for \(member)") }
    static var menuNoRestrictionsAtTable: String { pick("sem restrições à mesa", "with no restrictions at the table") }
    static func menuRestrictionsUnread(_ member: String) -> String { pick("Não foi possível ler as restrições de \(member).", "We couldn't read \(member)'s restrictions.") }
    static func menuRestrictionsUnreadMany(_ members: String) -> String { pick("Não foi possível ler as restrições de \(members).", "We couldn't read the restrictions of \(members).") }
    static var menuDraftBanner: String { pick("Rascunho. Ajuste o que quiser e aprove para a família ver como cardápio da semana.", "Draft. Adjust anything you want and approve it so the family sees it as the week's menu.") }
    static var menuApprove: String { pick("Aprovar", "Approve") }
    static func menuProteinNotMetTitle(_ name: String) -> String { pick("Meta de proteína de \(name) não atendida", "\(name)'s protein target not met") }
    static var menuFewCompatibleRecipes: String { pick("Poucas receitas compatíveis com as restrições da família", "Few recipes fit the family's restrictions") }
    static var menuViewRecipes: String { pick("Ver receitas", "View recipes") }
    static func menuViewTargetOf(_ name: String) -> String { pick("Ver meta da \(name)", "View \(name)'s target") }
    static func menuApproveTitle(_ range: String) -> String { pick("Aprovar o cardápio de \(range)?", "Approve the menu for \(range)?") }
    static var menuApproveBody: String { pick("A família passa a ver este cardápio. Depois de aprovado, você ainda pode ajustar: ele continua aprovado e a mudança fica registrada.", "The family will see this menu. After approval you can still adjust it: it stays approved and the change is recorded.") }
    static func menuApproved(_ range: String) -> String { pick("Cardápio de \(range) aprovado.", "Menu for \(range) approved.") }
    static func menuClearNamedDay(_ day: String) -> String { pick("Limpar \(day)", "Clear \(day)") }
    static func menuClearDayHint(_ count: String) -> String { pick("Tira as \(count) refeições do dia", "Takes out the \(count) meals of the day") }
    static var menuClearDayHintOne: String { pick("Tira a refeição do dia", "Takes out the meal of the day") }
    static func menuDayCleared(_ day: String) -> String { pick("\(day) ficou sem refeições.", "\(day) has no meals now.") }
    static var menuDiscardMenu: String { pick("Descartar o cardápio", "Discard the menu") }
    static func menuDiscardMenuHint(_ range: String) -> String { pick("Apaga a semana de \(range)", "Deletes the week of \(range)") }
    static func menuDiscarded(_ range: String) -> String { pick("Cardápio de \(range) descartado.", "Menu for \(range) discarded.") }
    static var menuNoMeal: String { pick("Sem refeição", "No meal") }
    static var menuChooseMeal: String { pick("Escolher", "Choose") }
    static func menuChooseMealNamed(_ meal: String) -> String { pick("Escolher \(meal)", "Choose \(meal)") }
    static func menuClearDayTitle(_ day: String) -> String { pick("Limpar \(day)?", "Clear \(day)?") }
    static func menuClearDayBody(_ count: String) -> String { pick("As \(count) refeições desse dia saem do cardápio da família. O que já está no diário continua lá.", "The \(count) meals of this day leave the family's menu. What is already in the diary stays there.") }
    static var menuClearDayBodyOne: String { pick("A refeição desse dia sai do cardápio da família. O que já está no diário continua lá.", "The meal of this day leaves the family's menu. What is already in the diary stays there.") }
    static var menuClearDay: String { pick("Limpar o dia", "Clear the day") }
    static func menuDiscardTitle(_ range: String) -> String { pick("Descartar o cardápio de \(range)?", "Discard the menu for \(range)?") }
    static var menuDiscardBody: String { pick("Ele sai para toda a família e não dá para desfazer. O diário e o que já foi comprado continuam.", "It goes away for the whole family and cannot be undone. The diary and what was already bought stay.") }
    static var menuDiscard: String { pick("Descartar", "Discard") }
    static var menuAdjustMeal: String { pick("Ajustar refeição", "Adjust meal") }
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
    static func diaryMacroOf(_ macro: String, _ consumed: String, _ target: String) -> String { pick("\(macro): \(consumed) de \(target) g", "\(macro): \(consumed) of \(target) g") }
    static func diaryKcalOf(_ consumed: String, _ target: String) -> String { pick("\(consumed) de \(target) kcal", "\(consumed) of \(target) kcal") }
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
    static func menuOwnAmounts(_ amounts: String) -> String { pick("Para você: \(amounts)", "For you: \(amounts)") }
    static func menuAmountOfFood(_ amount: String, _ food: String) -> String { pick("\(amount) de \(food)", "\(amount) of \(food)") }
    static var menuAdjustFor: String { pick("Ajustar para", "Adjust for") }
    static func menuYourDay(_ day: String) -> String { pick("\(day), seu dia", "\(day), your day") }
    static func menuDayOfMember(_ day: String, _ name: String) -> String { pick("\(day), dia de \(name)", "\(day), \(name)'s day") }
    static var menuDayImpact: String { pick("Impacto no dia", "Effect on the day") }
    static func menuDayTotalKcal(_ kcal: String) -> String { pick("\(kcal) kcal no dia", "\(kcal) kcal for the day") }
    static func menuKcalChange(_ before: String, _ after: String, _ difference: String) -> String { pick("Antes \(before) kcal, agora \(after) kcal (\(difference))", "Before \(before) kcal, now \(after) kcal (\(difference))") }
    static var menuDragToSee: String { pick("Arraste para ver o dia mudar.", "Drag to see the day change.") }
    static var menuSameKcal: String { pick("Sem mudança nas calorias do dia.", "No change in the day's calories.") }
    static var menuNoTargetTotal: String { pick("Sem meta: só o total do dia.", "No target: only the day's total.") }
    static func menuInRecipe(_ amount: String) -> String { pick("Na receita: \(amount)", "In the recipe: \(amount)") }
    static func menuBarValue(_ amount: String, _ reference: String) -> String { pick("\(amount), na receita: \(reference)", "\(amount), in the recipe: \(reference)") }
    static func menuFoodInUnit(_ food: String, _ unit: String) -> String { pick("\(food), em \(unit)", "\(food), in \(unit)") }
    static var menuNotIncluded: String { pick("Não entra", "Left out") }
    static func menuKcalAmount(_ kcal: String) -> String { pick("\(kcal) kcal", "\(kcal) kcal") }
    static func menuToPrepare(_ amount: String, _ people: String) -> String { pick("Preparar \(amount) no total: \(people)", "Prepare \(amount) in total: \(people)") }
    static var menuOthersFollow: String { pick("Os outros ingredientes seguem a porção.", "The other ingredients follow the serving.") }
    static var menuBackToCalculated: String { pick("Voltar ao calculado", "Back to calculated") }
    static var menuPortion: String { pick("Porção", "Serving") }
    static var menuServingSuggested: String { pick("Sugerida para manter as calorias da receita anterior.", "Suggested to keep the calories of the previous recipe.") }
    static var menuServingCalculated: String { pick("Calculada pela meta de cada um.", "Calculated from each person's target.") }
    static var menuEmptyMealTitle: String { pick("Refeição vazia", "Empty meal") }
    static func menuEmptyMealBody(_ day: String, _ meal: String) -> String { pick("O \(meal) de \(day) ficou sem prato.", "\(day): nothing planned for \(meal).") }
    static var menuEmptyMealsTitle: String { pick("Refeições vazias", "Empty meals") }
    static func menuEmptyMealsBody(_ count: String, _ meal: String, _ day: String) -> String { pick("\(count) refeições ficaram vazias. A primeira é o \(meal) de \(day).", "\(count) meals were left empty. The first is \(meal) on \(day).") }
    static var menuWaitingRecipes: String { pick("Abrindo o caderno de receitas", "Opening the recipe book") }
    static var menuWaitingBroccoli: String { pick("Convencendo o brócolis a participar", "Talking the broccoli into joining in") }
    static var menuWaitingRice: String { pick("Pesando o arroz, quase grão por grão", "Weighing the rice, almost grain by grain") }
    static var menuWaitingSeconds: String { pick("Perguntando quem vai querer repetir", "Asking who will want seconds") }
    static var menuWaitingPot: String { pick("Dando uma mexida na panela", "Giving the pot a stir") }
    static var menuWaitingDessert: String { pick("Escondendo a sobremesa até domingo", "Hiding the dessert until Sunday") }
    static var menuWaitingBread: String { pick("Negociando o último pedaço de pão", "Negotiating the last piece of bread") }
    static var menuWaitingProtein: String { pick("Fazendo a conta das proteínas", "Doing the protein math") }
    static var menuWaitingDifferent: String { pick("Procurando algo diferente para a quarta", "Looking for something different for Wednesday") }
    static var menuWaitingSeasoning: String { pick("Provando o tempero, só para garantir", "Tasting the seasoning, just to be sure") }
    static var menuWaitingLunchbox: String { pick("Separando a marmita de cada um", "Packing everyone's lunchbox") }
    static var menuWaitingTable: String { pick("Arrumando a mesa da semana", "Setting the table for the week") }
    static var menuWaitingSlow: String { pick("Está demorando mais que o normal. Ainda estamos montando.", "It is taking longer than usual. We are still putting it together.") }
    static var menuWaitingSeeNow: String { pick("Ver agora", "See it now") }
    static var menuWaitingReady: String { pick("Cardápio pronto", "Menu ready") }
    static var menuPlanStart: String { pick("Montar passo a passo", "Plan step by step") }
    static var menuPlanEmptyBody: String { pick("Escolha as refeições dia a dia e o app calcula as quantidades de cada um. Com pressa, ele gera a semana inteira sozinho.", "Choose the meals day by day and the app works out each person's amounts. In a hurry, it generates the whole week by itself.") }
    static func menuPlanStopped(_ ready: String, _ total: String) -> String { pick("Você começou a montar esta semana. \(ready) de \(total) dias prontos.", "You started planning this week. \(ready) of \(total) days ready.") }
    static var menuPlanContinue: String { pick("Continuar", "Continue") }
    static var menuPlanTitle: String { pick("Montar cardápio", "Plan the menu") }
    static var menuPlanBegin: String { pick("Começar", "Start") }
    static var menuPlanIntro: String { pick("Você escolhe as refeições de cada dia. O app sugere, calcula a quantidade de cada pessoa e mostra se o dia fecha a meta.", "You choose the meals of each day. The app suggests, works out each person's amount and shows whether the day meets the target.") }
    static var menuPlanMealsToPlan: String { pick("Refeições para planejar", "Meals to plan") }
    static var menuPlanConsidered: String { pick("O que o app já considera", "What the app already takes into account") }
    static func menuPlanTargetsOf(_ names: String) -> String { pick("Metas de \(names).", "Targets of \(names).") }
    static var menuPlanDaysOfWeek: String { pick("Dias da semana", "Days of the week") }
    static func menuPlanDayCount(_ day: String, _ total: String) -> String { pick("Dia \(day) de \(total)", "Day \(day) of \(total)") }
    static func menuPlanCurrentDay(_ day: String) -> String { pick("\(day) (atual)", "\(day) (current)") }
    static func menuPlanReadyDay(_ day: String) -> String { pick("\(day), pronto", "\(day), ready") }
    static var menuPlanWeekSummary: String { pick("Resumo da semana", "Week summary") }
    static var menuPlanComplete: String { pick("Completar com o app", "Complete with the app") }
    static var menuPlanDayCoverage: String { pick("Cobertura do dia", "Coverage of the day") }
    static var menuPlanPartial: String { pick("As quantidades se ajustam conforme você escolhe o resto do dia.", "The amounts adjust as you choose the rest of the day.") }
    static var menuPlanSuggestions: String { pick("Sugestões para a meta e as restrições de todos.", "Suggestions for everyone's targets and restrictions.") }
    static var menuPlanNoSuggestions: String { pick("Nenhuma receita desta refeição serve para todos.", "No recipe for this meal suits everyone.") }
    static var menuPlanBest: String { pick("Melhor para o dia", "Best for the day") }
    static func menuPlanMacrosLine(_ kcal: String, _ protein: String, _ carbs: String, _ fat: String) -> String { pick("\(kcal) kcal · P \(protein) g · C \(carbs) g · G \(fat) g", "\(kcal) kcal · P \(protein) g · C \(carbs) g · F \(fat) g") }
    static var menuPlanSkip: String { pick("Não planejar", "Don't plan") }
    static var menuPlanSkipped: String { pick("Sem planejar", "Not planned") }
    static var menuPlanToChoose: String { pick("A escolher", "To choose") }
    static func menuPlanSwapNamed(_ meal: String) -> String { pick("Trocar \(meal)", "Swap \(meal)") }
    static func menuPlanRepeatNamed(_ meal: String) -> String { pick("Repetir \(meal) em outros dias", "Repeat \(meal) on other days") }
    static func menuPlanCopyFrom(_ day: String) -> String { pick("Copiar de \(day)", "Copy from \(day)") }
    static var menuPlanToSummary: String { pick("Ver o resumo", "See the summary") }
    static func menuPlanDietOf(_ names: String) -> String { pick("Não combina com a dieta de \(names).", "Not suitable for the diet of \(names).") }
    static func menuPlanContainsFor(_ allergen: String, _ names: String) -> String { pick("Contém \(allergen): \(names).", "Contains \(allergen): \(names).") }
    static var menuPlanFromLastWeek: String { pick("Do cardápio da semana anterior", "From last week's menu") }
    static var menuPlanFromThisWeek: String { pick("Do cardápio desta semana", "From this week's menu") }
    static func menuPlanCopyFor(_ meal: String, _ day: String) -> String { pick("Para o \(meal) de \(day). As quantidades são calculadas para este dia.", "For \(meal) on \(day). The amounts are worked out for this day.") }
    static var menuPlanCopyDay: String { pick("Copiar o dia inteiro", "Copy the whole day") }
    static var menuPlanCopyDayHint: String { pick("O dia inteiro só preenche as refeições que você ainda não escolheu.", "The whole day only fills in the meals you have not chosen yet.") }
    static func menuPlanRepeatTitle(_ meal: String, _ day: String) -> String { pick("Repetir \(meal) de \(day) em", "Repeat \(meal) of \(day) on") }
    static func menuPlanRepeatBody(_ name: String) -> String { pick("\(name). As quantidades são calculadas para cada dia.", "\(name). The amounts are worked out for each day.") }
    static var menuPlanChangeTitle: String { pick("Trocar o que já foi escolhido?", "Change what was already chosen?") }
    static func menuPlanChangeBody(_ meal: String, _ days: String) -> String { pick("Já há outra escolha para \(meal) em \(days).", "There is already another choice for \(meal) on \(days).") }
    static var menuPlanKeepChosen: String { pick("Manter", "Keep") }
    static var menuPlanWeekTitle: String { pick("Sua semana", "Your week") }
    static func menuPlanWeekHint(_ range: String) -> String { pick("\(range). Toque num dia para mudar.", "\(range). Tap a day to change it.") }
    static var menuPlanMissingOne: String { pick("1 refeição sem escolha.", "1 meal not chosen.") }
    static func menuPlanMissing(_ count: String) -> String { pick("\(count) refeições sem escolha.", "\(count) meals not chosen.") }
    static var menuPlanNoChoice: String { pick("Sem escolha", "Not chosen") }
    static func menuPlanChangeDay(_ day: String) -> String { pick("Mudar \(day)", "Change \(day)") }
    static var menuPlanLegend: String { pick("Porcentagem da meta de calorias. O ✓ marca o dia com calorias e macros na faixa.", "Percentage of the calorie target. The ✓ marks the day with calories and macros within range.") }
    static var menuPlanCreate: String { pick("Criar cardápio", "Create menu") }
    static var menuPlanReplaceTitle: String { pick("Substituir o cardápio desta semana?", "Replace this week's menu?") }
    static func menuPlanReplaceBody(_ range: String) -> String { pick("Já existe um cardápio para \(range). Criar este substitui o atual, que não volta.", "There is already a menu for \(range). Creating this one replaces it, and it cannot be brought back.") }
    static func menuPlanCreated(_ range: String) -> String { pick("Cardápio de \(range) criado em rascunho.", "Menu for \(range) created as a draft.") }
    static var menuPlanOffline: String { pick("Sem conexão para calcular o dia. Suas escolhas continuam guardadas neste aparelho.", "No connection to work out the day. Your choices are still kept on this device.") }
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
    static var menuMealFull: String { pick("Uma refeição tem no máximo 10 itens.", "A meal can have up to 10 items.") }
    static var menuWeekFull: String { pick("A semana tem no máximo 150 itens.", "A week can have up to 150 items.") }
    static var menuMenuTooLarge: String { pick("O cardápio desta semana ficou grande demais. Tire alguns itens e tente de novo.", "This week's menu got too big. Remove some items and try again.") }
    static var menuAddItem: String { pick("Adicionar item", "Add item") }
    static func menuAddItemTo(_ meal: String) -> String { pick("Adicionar item ao \(meal)", "Add item to \(meal)") }
    static var menuRemoveItem: String { pick("Tirar", "Remove") }
    static func menuRemoveItemNamed(_ name: String) -> String { pick("Tirar \(name)", "Remove \(name)") }
    static func menuItemCount(_ count: String) -> String { pick("\(count) itens", "\(count) items") }
    static func menuPlateMore(_ first: String, _ second: String, _ count: String) -> String { pick("\(first), \(second) e mais \(count)", "\(first), \(second) and \(count) more") }
    static var menuPlatePortion: String { pick("Porção do prato", "Plate portion") }
    static var menuPlatePortionHint: String { pick("Muda todos os itens juntos. 1 porção é o que foi escolhido na busca.", "Changes all items together. 1 serving is what was picked in the search.") }
    static func menuInPortion(_ amount: String) -> String { pick("Na porção: \(amount)", "In one serving: \(amount)") }
    static func menuBarValueInPortion(_ amount: String, _ reference: String) -> String { pick("\(amount), na porção: \(reference)", "\(amount), in one serving: \(reference)") }
    static func menuPickedPortion(_ amount: String) -> String { pick("Escolhido: \(amount)", "Picked: \(amount)") }
    static func menuToPrepareTotal(_ amount: String) -> String { pick("Preparar \(amount) no total", "Prepare \(amount) in total") }
}
