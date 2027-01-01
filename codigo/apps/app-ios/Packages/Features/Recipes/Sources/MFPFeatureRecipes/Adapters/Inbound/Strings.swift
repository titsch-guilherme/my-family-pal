// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var commonCancel: String { pick("Cancelar", "Cancel") }
    static var commonSave: String { pick("Salvar", "Save") }
    static var commonClose: String { pick("Fechar", "Close") }
    static var commonBack: String { pick("Voltar", "Back") }
    static var commonRetry: String { pick("Tentar de novo", "Try again") }
    static var commonNetwork: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static var commonLoading: String { pick("Carregando…", "Loading…") }
    static var recipesError: String { pick("Não foi possível carregar. Tente de novo em instantes.", "Couldn't load. Try again in a moment.") }
    static var commonLoadError: String { pick("Não foi possível carregar", "Couldn't load") }
    static var recipesTitle: String { pick("Receitas", "Recipes") }
    static var navNutrition: String { pick("Alimentação", "Nutrition") }
    static func shellLoadingModule(_ module: String) -> String { pick("Carregando \(module)…", "Loading \(module)…") }
    static var recipesEmpty: String { pick("Nenhuma receita ainda", "No recipes yet") }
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
    static var addFoodBarcode: String { pick("Código de barras", "Barcode") }
    static var addFoodNewRecipe: String { pick("Nova receita", "New recipe") }
    static func addFoodNothingFound(_ text: String) -> String { pick("Nada encontrado para “\(text)”", "Nothing found for “\(text)”") }
    static var addFoodNothingFoundBody: String { pick("Cadastre o alimento ou crie a receita para a família usar sempre.", "Create the food or the recipe so the family can always use it.") }
    static var addFoodCreateRecipe: String { pick("Criar receita", "Create recipe") }
    static var addFoodHowMuch: String { pick("Quanto?", "How much?") }
    static var foodsBaseCatalog: String { pick("Catálogo base", "Base catalog") }
    static var foodsVerified: String { pick("Verificado", "Verified") }
    static var foodsSearchPlaceholder: String { pick("Buscar alimento", "Search food") }
    static var foodsCreateFood: String { pick("Cadastrar alimento", "Create food") }
    static var diaryRemove: String { pick("Remover", "Remove") }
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
    static var foodsLoadMore: String { pick("Carregar mais", "Load more") }
    static var foodsErrorAdultRequired: String { pick("Só um adulto da família pode mudar o catálogo.", "Only an adult in the family can change the catalog.") }
    static var foodsErrorGeneric: String { pick("Não foi possível concluir. Tente de novo.", "Couldn't finish. Try again.") }
    static func foodsCarbsShort(_ grams: String) -> String { pick("C \(grams) g", "C \(grams) g") }
    static func foodsProteinShort(_ grams: String) -> String { pick("P \(grams) g", "P \(grams) g") }
    static func foodsFatShort(_ grams: String) -> String { pick("G \(grams) g", "F \(grams) g") }
    static var addFoodQuantityInvalid: String { pick("Informe uma quantidade maior que 0.", "Enter a quantity greater than 0.") }
    static var addFoodQuantityTooLarge: String { pick("Informe uma quantidade menor.", "Enter a smaller quantity.") }
    static func recipesMinutes(_ count: String) -> String { pick("\(count) min", "\(count) min") }
    static func recipesHours(_ count: String) -> String { pick("\(count) h", "\(count) h") }
    static func recipesHoursMinutes(_ hours: String, _ minutes: String) -> String { pick("\(hours) h \(minutes) min", "\(hours) h \(minutes) min") }
    static var recipesPerServingUnit: String { pick("kcal por porção", "kcal per serving") }
    static func recipesContainsFor(_ allergen: String, _ member: String) -> String { pick("Contém \(allergen) · \(member)", "Contains \(allergen) · \(member)") }
    static func recipesMacroLine(_ protein: String, _ carbs: String, _ fat: String) -> String { pick("P \(protein) g · C \(carbs) g · G \(fat) g", "P \(protein) g · C \(carbs) g · F \(fat) g") }
    static var recipesUnmarkFavorite: String { pick("Tirar das favoritas", "Remove from favorites") }
    static var recipesDeleteBodyPlain: String { pick("Os cardápios já planejados não mudam, e os registros do diário guardam os valores.", "Menus already planned don't change, and diary entries keep their values.") }
    static var recipesSaved: String { pick("Receita salva.", "Recipe saved.") }
    static var recipesNameRequired: String { pick("Digite o nome da receita, até 80 caracteres.", "Enter the recipe name, up to 80 characters.") }
    static var recipesServingsInvalid: String { pick("Informe de 1 a 50 porções.", "Enter 1 to 50 servings.") }
    static var recipesPrepInvalid: String { pick("Informe de 1 a 600 minutos.", "Enter 1 to 600 minutes.") }
    static func recipesIngredientPerServing(_ amount: String, _ kcal: String, _ carbs: String, _ protein: String, _ fat: String) -> String { pick("Por porção: \(amount) · \(kcal) kcal · C \(carbs) g · P \(protein) g · G \(fat) g", "Per serving: \(amount) · \(kcal) kcal · C \(carbs) g · P \(protein) g · F \(fat) g") }
    static func recipesIngredientValues(_ amount: String, _ kcal: String, _ carbs: String, _ protein: String, _ fat: String) -> String { pick("\(amount) = \(kcal) kcal · C \(carbs) g · P \(protein) g · G \(fat) g", "\(amount) = \(kcal) kcal · C \(carbs) g · P \(protein) g · F \(fat) g") }
    static var recipesRemoveIngredient: String { pick("Tirar da receita", "Remove from the recipe") }
    static func recipesFoodLine(_ source: String, _ amount: String, _ kcal: String) -> String { pick("\(source) · \(amount) · \(kcal) kcal", "\(source) · \(amount) · \(kcal) kcal") }
    static var recipesFamilyCatalog: String { pick("Da família", "Family") }
    static var recipesDuplicateIngredient: String { pick("Este alimento já está na receita.", "This food is already in the recipe.") }
    static var recipesNotFound: String { pick("Esta receita não está mais na família.", "This recipe is no longer in the family.") }
    static func recipesMealsLine(_ meals: String) -> String { pick("Para \(meals)", "For \(meals)") }
    static var recipesChooseIngredient: String { pick("Escolha o ingrediente", "Choose the ingredient") }
    static var recipesSaveChanges: String { pick("Salvar", "Save") }
    static var recipesNewRecipeTitle: String { pick("Nova receita", "New recipe") }
    static var recipesPartialNote: String { pick("* Parcial: algum ingrediente não informa este dado.", "* Partial: some ingredient does not inform this value.") }
    static var recipesMealGroup: String { pick("Refeição", "Meal") }
    static func menuRangeSameMonth(_ start: String, _ end: String, _ month: String) -> String { pick("\(start) a \(end) de \(month)", "\(month) \(start) to \(end)") }
    static func menuRangeTwoMonths(_ start: String, _ startMonth: String, _ end: String, _ endMonth: String) -> String { pick("\(start) de \(startMonth) a \(end) de \(endMonth)", "\(startMonth) \(start) to \(endMonth) \(end)") }
    static func menuRangeShortSameMonth(_ start: String, _ end: String, _ month: String) -> String { pick("\(start) a \(end) \(month)", "\(month) \(start) to \(end)") }
    static func menuRangeShortTwoMonths(_ start: String, _ startMonth: String, _ end: String, _ endMonth: String) -> String { pick("\(start) \(startMonth) a \(end) \(endMonth)", "\(startMonth) \(start) to \(endMonth) \(end)") }
    static var shoppingTitle: String { pick("Lista de compras", "Shopping list") }
    static func recipesInMenuEditNote(_ range: String) -> String { pick("Esta receita está no cardápio de \(range). Esse cardápio mantém os valores de quando ela entrou; gere de novo para usar a versão nova.", "This recipe is on the menu for \(range). That menu keeps the values from when it was added; generate it again to use the new version.") }
    static var recipesFromApp: String { pick("Do app", "From the app") }
    static var recipesFromAppNote: String { pick("Receitas prontas do app. Adicione à família para usar no cardápio e editar.", "Ready-made recipes from the app. Add them to the family to use them in the menu and edit them.") }
    static var recipesFromAppRecipeNote: String { pick("Receita do app. Adicione à família para usar no cardápio e mudar os ingredientes.", "A recipe from the app. Add it to the family to use it in the menu and change the ingredients.") }
    static var recipesInFamily: String { pick("Na família", "In the family") }
    static var recipesAddToFamily: String { pick("Adicionar à família", "Add to family") }
    static var recipesViewInFamily: String { pick("Ver na família", "View in family") }
    static var recipesAddedToFamily: String { pick("Adicionada à família", "Added to the family") }
    static var recipesViewFromApp: String { pick("Ver receitas do app", "See recipes from the app") }
    static var recipesFlexibleQuantity: String { pick("Quantidade flexível", "Flexible amount") }
    static var recipesFlexibleQuantityHint: String { pick("O cardápio pode aumentar ou diminuir este ingrediente para chegar à meta de cada pessoa. Os outros ficam como na receita.", "The menu can increase or decrease this ingredient to reach each person's target. The others stay as in the recipe.") }
    static var recipesFlexible: String { pick("Flexível", "Flexible") }
    static var recipesFlexibleNote: String { pick("O cardápio ajusta os flexíveis à meta de cada pessoa. Aqui estão as quantidades da receita.", "The menu adjusts the flexible ones to each person's target. These are the recipe's amounts.") }
}
