// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var recipesTitle: String { pick("Receitas", "Recipes") }
    static var recipesPlaceholderBody: String { pick("Catálogo de receitas.", "Recipe catalog.") }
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
    static var addFoodNewRecipe: String { pick("Nova receita", "New recipe") }
    static var addFoodCreateRecipe: String { pick("Criar receita", "Create recipe") }
    static var recipesSearchPlaceholder: String { pick("Buscar receita", "Search recipe") }
    static var recipesAll: String { pick("Todas", "All") }
    static var recipesLunchAndDinner: String { pick("Almoço e jantar", "Lunch and dinner") }
    static var recipesSnacks: String { pick("Lanches", "Snacks") }
    static var recipesFavorites: String { pick("Favoritas", "Favorites") }
    static func recipesServingsCount(_ count: String) -> String { pick("\(count) porções", "\(count) servings") }
    static var recipesEmptyBody: String { pick("As receitas da família entram no cardápio e no diário com os valores calculados dos ingredientes.", "The family's recipes go into the menu and the diary with values calculated from the ingredients.") }
    static func recipesYieldsShort(_ count: String) -> String { pick("rende \(count)", "makes \(count)") }
    static var recipesIngredients: String { pick("Ingredientes", "Ingredients") }
    static var recipesInstructions: String { pick("Modo de preparo", "Instructions") }
    static var recipesNutrientsPerServing: String { pick("Nutrientes por porção", "Nutrients per serving") }
    static func recipesPartialIngredients(_ count: String, _ names: String) -> String { pick("* Parcial: \(count) ingrediente sem este dado (\(names))", "* Partial: \(count) ingredient without this data (\(names))") }
    static var recipesLogToDiary: String { pick("Registrar no diário", "Log to diary") }
    static var recipesMarkFavorite: String { pick("Marcar como favorita", "Mark as favorite") }
    static var recipesMealsQuestion: String { pick("Em que refeições ela entra", "Which meals it fits") }
    static var recipesMealsHint: String { pick("Marque ao menos uma. O cardápio só a coloca nessas refeições.", "Pick at least one. The menu only places it in those meals.") }
    static var recipesYieldField: String { pick("Rende (porções)", "Makes (servings)") }
    static var recipesPrepTime: String { pick("Tempo de preparo", "Prep time") }
    static var recipesAddIngredient: String { pick("Adicionar ingrediente", "Add ingredient") }
    static var recipesCalculated: String { pick("calculado dos ingredientes", "calculated from the ingredients") }
    static var recipesInstructionsPlaceholder: String { pick("Doure a cebola…", "Sauté the onion…") }
    static var recipesSave: String { pick("Salvar receita", "Save recipe") }
    static var recipesIngredient: String { pick("Ingrediente", "Ingredient") }
    static var recipesEditTitle: String { pick("Editar receita", "Edit recipe") }
    static func recipesDeleteBody(_ range: String) -> String { pick("Esta receita está no cardápio de \(range). Os cardápios já planejados não mudam, e os registros do diário guardam os valores.", "This recipe is on the menu for \(range). Menus already planned don't change, and diary entries keep their values.") }
    static var recipesDeleted: String { pick("Receita excluída.", "Recipe deleted.") }
    static var recipesAddOneIngredient: String { pick("Adicione ao menos um ingrediente.", "Add at least one ingredient.") }
    static var nutritionServing: String { pick("porção", "serving") }
    static var nutritionServings: String { pick("porções", "servings") }
    static var recipesPickOneMeal: String { pick("Marque ao menos uma refeição", "Pick at least one meal") }
}
