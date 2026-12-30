import Foundation
import MFPFeatureFoods

/// Ingredients of the example recipes and what the fake keeps of them in a diary entry (RN-ALI-DIARIO-021, -022), as
/// servico-alimentacao does. One serving each, in the amounts of the Diario and AdicionarAlimento prototypes.
enum FakeDishes {
    private static func plain(_ foodId: String, _ name: String, _ amount: Double, _ values: Macros, liquid: Bool = false, flexible: Bool = false) -> FoodIngredient {
        let measure = liquid ? "milliliter" : "gram"
        return FoodIngredient(foodId: foodId, measureId: measure, name: name, measureName: measure, quantity: amount, values: values, baseAmount: amount,
                              liquid: liquid, flexible: flexible)
    }

    private static let perServing: [String: [FoodIngredient]] = [
        "receita-frango-ao-curry-com-arroz": [
            plain("alimento-arroz-branco-cru", "Arroz branco cru", 46, Macros(166.6, 3.2, 36.8, 0.2), flexible: true),
            plain("alimento-peito-de-frango", "Peito de frango", 125, Macros(206.3, 38.8, 0, 4.5), flexible: true),
            plain("alimento-creme-de-leite", "Creme de leite", 50, Macros(100, 0.6, 5.4, 8.4)),
            plain("alimento-leite-de-coco", "Leite de coco", 50, Macros(95, 0.2, 18, 2.5), liquid: true),
            plain("alimento-azeite", "Azeite", 3, Macros(29.2, 0, 0, 3.2)),
            plain("alimento-cebola", "Cebola", 44, Macros(18, 0.2, 4.3, 0)),
            plain("alimento-curry-em-po", "Curry em pó", 1.5, Macros(4.9, 0, 0.5, 0.2)),
        ],
        "receita-omelete-de-legumes": [
            FoodIngredient(foodId: "alimento-ovo", measureId: "medida-un", name: "Ovo", measureName: "un", quantity: 2, values: Macros(155.2, 12.6, 1.2, 10.6), baseAmount: 100),
            plain("alimento-queijo-minas", "Queijo minas", 40, Macros(105.6, 7, 1.2, 8)),
            plain("alimento-azeite", "Azeite", 10, Macros(91.6, 0, 0, 10.4)),
            plain("alimento-legumes", "Legumes", 100, Macros(57.6, 7.4, 3.6, 2)),
        ],
    ]

    private static func rounded(_ m: Macros) -> Macros {
        Macros(FoodRules.round1(m.kcal), FoodRules.round1(m.proteinG), FoodRules.round1(m.carbsG), FoodRules.round1(m.fatG))
    }

    /// QRY-GetRecipe: the ingredients of the whole recipe.
    static func ingredients(of recipeId: String, servings: Int, flexible: Bool = true) -> [FoodIngredient]? {
        let n = Double(servings)
        return perServing[recipeId]?.map {
            FoodIngredient(foodId: $0.foodId, measureId: $0.measureId, name: $0.name, measureName: $0.measureName, quantity: FoodRules.round2($0.quantity * n),
                           values: $0.values * n, baseAmount: FoodRules.round2($0.baseAmount * n), liquid: $0.liquid, flexible: flexible && $0.flexible)
        }
    }

    private static func dish(_ recipeId: String) -> Dish? {
        perServing[recipeId].flatMap { Dish(recipe: RecipeHit(recipeId: recipeId, name: "", perServing: .zero, servings: 1, ingredients: $0)) }
    }

    /// The ingredients as GetFoodDiary returns them.
    private static func listed(_ dish: Dish) -> [DishIngredient] {
        dish.ingredients.map { i in
            var i = i
            i.recipeAmount = FoodRules.round2(i.recipeAmount); i.amount = FoodRules.round2(i.amount); i.recipeValues = rounded(i.recipeValues)
            return i
        }
    }

    /// What the menu has for a member, with the flexible amounts it adjusted; `portion` in servings.
    static func planned(_ recipeId: String, portion: Double, adjusted: [IngredientAmount] = []) -> [DishIngredient]? {
        dish(recipeId)?.at(portion: portion).with(adjusted).map(listed)
    }

    /// RN-ALI-DIARIO-022: the entry with these amounts; at least one ingredient stays in the dish.
    static func change(_ entry: DiaryEntry, _ changes: [IngredientAmount]) throws -> DiaryEntry {
        guard let ingredients = entry.ingredients else {
            if !changes.isEmpty { throw FoodsError(.validation, "no-ingredients") }
            return entry
        }
        guard changes.allSatisfy({ c in ingredients.contains { $0.foodId == c.foodId } }) else { throw FoodsError(.validation, "ingredient-not-in-dish") }
        guard let dish = Dish(portion: 1, ingredients: ingredients).with(changes) else { throw FoodsError(.validation, "ingredient-required") }
        var next = entry
        next.values = rounded(dish.values)
        next.ingredients = listed(dish)
        return next
    }

    /// The new entry with what it is made of: the recipe's or the composite food's ingredients, or what the menu had.
    static func fill(_ entry: DiaryEntry, food: FoodDetail? = nil, planned: Dish? = nil, _ changes: [IngredientAmount] = []) throws -> DiaryEntry {
        let made: Dish? = if let planned {
            planned.at(portion: entry.quantity ?? 1)
        } else if let composite = food.flatMap(Dish.init(food:)) {
            composite.at(portion: entry.baseAmount ?? composite.portion)
        } else {
            entry.sourceId.flatMap(dish)?.at(portion: entry.quantity ?? 1)
        }
        var next = entry
        next.ingredients = made.map(listed)
        return try change(next, changes)
    }

    /// Another quantity multiplies every ingredient; what was taken out stays out.
    static func rescaled(_ entry: DiaryEntry, from before: DiaryEntry) throws -> DiaryEntry {
        guard let ingredients = before.ingredients else { return entry }
        func portion(_ e: DiaryEntry) -> Double { e.baseAmount ?? e.quantity ?? 1 }
        var next = entry
        next.ingredients = listed(Dish(portion: portion(before), ingredients: ingredients).at(portion: portion(entry)))
        return try change(next, [])
    }
}
