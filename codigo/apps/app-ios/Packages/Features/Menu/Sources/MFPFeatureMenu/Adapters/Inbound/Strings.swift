// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var navMenu: String { pick("Alimentação", "Food") }
    static var menuPlaceholderBody: String { pick("Cardápio semanal.", "Weekly menu.") }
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
    static var nutritionServing: String { pick("porção", "serving") }
    static var nutritionServings: String { pick("porções", "servings") }
    static func menuProteinCoverage(_ percent: String) -> String { pick("Prot. \(percent)%", "Prot. \(percent)%") }
    static func menuCarbsCoverage(_ percent: String) -> String { pick("Carb. \(percent)%", "Carbs \(percent)%") }
    static func menuFatCoverage(_ percent: String) -> String { pick("Gord. \(percent)%", "Fat \(percent)%") }
}
