import Foundation
import MFPCommon

// The ingredients of a dish on its way to the diary, or already there (RN-ALI-DIARIO-021, -022): how much of each one
// the member ate and what that is worth. It only adds up; the service calculates again when the entry is saved
// (ADR-0092). The same as the web-app's `domain/dish.ts`.

/// The food's own measure the recipe uses ("grande", "fatia"): the amount is told in it.
public struct IngredientMeasure: Equatable, Sendable, Codable {
    public let measureId: String, measureName: String, baseAmount: Double
    public init(measureId: String, measureName: String, baseAmount: Double) {
        self.measureId = measureId; self.measureName = measureName; self.baseAmount = baseAmount
    }
}

public struct DishIngredient: Equatable, Sendable, Codable, Identifiable {
    public let foodId: String, name: String, liquid: Bool, measure: IngredientMeasure?, flexible: Bool
    /// What the recipe takes for this portion, in g or mL: the mark of the bar.
    public var recipeAmount: Double
    /// What was eaten; 0 when it was taken out.
    public var amount: Double
    /// Calories and macros of `recipeAmount`.
    public var recipeValues: Macros
    public var id: String { foodId }

    public init(foodId: String, name: String, liquid: Bool = false, measure: IngredientMeasure? = nil, flexible: Bool = false, recipeAmount: Double,
                amount: Double? = nil, recipeValues: Macros) {
        self.foodId = foodId; self.name = name; self.liquid = liquid; self.measure = measure; self.flexible = flexible
        self.recipeAmount = recipeAmount; self.amount = amount ?? recipeAmount; self.recipeValues = recipeValues
    }

    /// A pinch may round to 0 g in the recipe: it counts as it is there.
    public var isEaten: Bool { amount > 0 || recipeAmount == 0 }
    public var isChanged: Bool { FoodRules.round2(amount) != FoodRules.round2(recipeAmount) }
    public var values: Macros { recipeAmount > 0 ? recipeValues * (amount / recipeAmount) : recipeValues }
}

/// How much of an ingredient was eaten, in g or mL, for the whole portion.
public struct IngredientAmount: Equatable, Sendable {
    public let foodId: String, amount: Double
    public init(foodId: String, amount: Double) { self.foodId = foodId; self.amount = amount }
}

/// `portion` is what the ingredients are for: the servings of a recipe, or the g or mL of a composite food.
public struct Dish: Equatable, Sendable {
    public let portion: Double
    public let ingredients: [DishIngredient]
    /// The ingredient whose field says zero while it is still being typed: it may be the start of "0,5", so it only leaves
    /// the dish when the field is left or the dish is saved (`settled`).
    public private(set) var leaving: String?
    public init(portion: Double, ingredients: [DishIngredient]) { self.init(portion: portion, ingredients: ingredients, leaving: nil) }
    private init(portion: Double, ingredients: [DishIngredient], leaving: String?) { self.portion = portion; self.ingredients = ingredients; self.leaving = leaving }

    /// One serving of a recipe; nil without its ingredients (the search does not bring them).
    public init?(recipe: RecipeHit) {
        guard let all = recipe.ingredients, !all.isEmpty, let servings = recipe.servings, servings > 0 else { return nil }
        self.init(portion: 1, ingredients: Self.oneServing(all, servings))
    }

    /// One serving of a composite food; nil in a simple one.
    public init?(food: FoodDetail) {
        guard let c = food.composition, !c.ingredients.isEmpty else { return nil }
        self.init(portion: c.servingAmount, ingredients: Self.oneServing(c.ingredients, c.servings))
    }

    private static func oneServing(_ ingredients: [FoodIngredient], _ servings: Int) -> [DishIngredient] {
        ingredients.map {
            DishIngredient(foodId: $0.foodId, name: $0.name, liquid: $0.liquid, measure: ownMeasure($0), flexible: $0.flexible,
                           recipeAmount: $0.baseAmount / Double(servings), recipeValues: $0.values * (1 / Double(servings)))
        }
    }

    /// Measures of the kitchen have no whole piece to count: the amount stays in g or mL, as in the service.
    private static func ownMeasure(_ i: FoodIngredient) -> IngredientMeasure? {
        let kitchen = /x[ií]cara|colher|concha|escumadeira|cup|spoon|ladle/.ignoresCase()
        guard i.quantity > 0, i.measureName != "serving", !NutritionNames.universalMeasures.contains(where: { $0.id == i.measureId }),
              i.measureName.firstMatch(of: kitchen) == nil else { return nil }
        return IngredientMeasure(measureId: i.measureId, measureName: i.measureName, baseAmount: i.baseAmount / i.quantity)
    }

    /// Another portion multiplies every ingredient, the changed ones too; what was taken out stays out.
    public func at(portion next: Double) -> Dish {
        guard next != portion, portion > 0 else { return self }
        let k = next / portion
        return Dish(portion: next, ingredients: ingredients.map { i in
            var i = i
            i.recipeAmount *= k; i.amount *= k; i.recipeValues = i.recipeValues * k
            return i
        }, leaving: leaving)
    }

    public var values: Macros { ingredients.reduce(.zero) { $0 + $1.values } }
    public var hasFlexible: Bool { ingredients.contains(where: \.flexible) }

    /// The dish with these amounts, or nil when nothing would be left in it (RN-ALI-DIARIO-022).
    public func with(_ amounts: [IngredientAmount]) -> Dish? {
        let next = ingredients.map { i in
            var i = i
            if let a = amounts.first(where: { $0.foodId == i.foodId }) { i.amount = a.amount }
            return i
        }
        let still = amounts.contains { $0.foodId == leaving } ? nil : leaving
        return next.contains(where: \.isEaten) ? Dish(portion: portion, ingredients: next, leaving: still) : nil
    }

    /// The same dish, with the field of this ingredient saying zero, or of none.
    public func leaving(_ foodId: String?) -> Dish { Dish(portion: portion, ingredients: ingredients, leaving: foodId) }

    /// What is saved: a button does not take the focus from the field, so the zero in it counts here. The last ingredient stays.
    public var settled: Dish {
        guard let leaving else { return self }
        return with([IngredientAmount(foodId: leaving, amount: 0)]) ?? self.leaving(nil)
    }

    /// "Voltar à receita": the ingredients that are not flexible, each back to the recipe's amount.
    public var backToRecipe: Dish {
        Dish(portion: portion, ingredients: ingredients.map { i in
            var i = i
            if !i.flexible { i.amount = i.recipeAmount }
            return i
        })
    }

    /// What to send: the ingredients that differ from what the service would record on its own, which is `start` at this portion.
    public func changes(from start: Dish) -> [IngredientAmount] {
        zip(ingredients, start.at(portion: portion).ingredients).compactMap { now, before in
            let amount = FoodRules.round2(now.amount)
            return amount == FoodRules.round2(before.amount) ? nil : IngredientAmount(foodId: now.foodId, amount: amount)
        }
    }

    /// How many ingredients of a dish show at first.
    private static let shown = 4

    /// RN-ALI-DIARIO-021: the ones eaten, most calories first; the first `shown` are the 4 with most, always with the flexible ones.
    public static func listed(_ all: [DishIngredient]) -> (list: [DishIngredient], shown: Int) {
        let byKcal = all.filter(\.isEaten).sorted { $0.values.kcal > $1.values.kcal }
        guard byKcal.count > shown else { return (byKcal, byKcal.count) }
        let room = max(0, shown - byKcal.count(where: \.flexible))
        let others = Set(byKcal.filter { !$0.flexible }.prefix(room).map(\.foodId))
        let first = byKcal.filter { $0.flexible || others.contains($0.foodId) }
        return (first + byKcal.filter { !$0.flexible && !others.contains($0.foodId) }, first.count)
    }
}
