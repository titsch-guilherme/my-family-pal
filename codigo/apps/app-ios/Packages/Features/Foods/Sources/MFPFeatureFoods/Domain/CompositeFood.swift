import Foundation

// Composite food (RF-ALI-ALIMENTO-018, RN-ALI-ALIMENTO-020): a family food made of others. The serving is the sum of the
// ingredients divided by the servings they make (RF-ALI-ALIMENTO-021) and has a name; no value is typed. The same as the Android `domain/CompositeFood.kt`.

/// Ingredient of a composite food: a food in one of its measures, with its values.
public struct FoodIngredient: Equatable, Sendable, Identifiable {
    public let foodId: String, measureId: String, name: String, measureName: String, quantity: Double, values: Macros
    public let baseAmount: Double, liquid: Bool
    /// Only in a recipe: the menu may change its amount for each member (RN-ALI-RECEITA-014).
    public let flexible: Bool
    public var id: String { foodId }
    public init(foodId: String, measureId: String, name: String, measureName: String, quantity: Double, values: Macros, baseAmount: Double, liquid: Bool = false,
                flexible: Bool = false) {
        self.foodId = foodId; self.measureId = measureId; self.name = name; self.measureName = measureName; self.quantity = quantity
        self.values = values; self.baseAmount = baseAmount; self.liquid = liquid; self.flexible = flexible
    }
}

/// What a composite food is made of.
public struct Composition: Equatable, Sendable {
    public let servingName: String, servingAmount: Double, servings: Int, ingredients: [FoodIngredient]
    public init(servingName: String, servingAmount: Double, servings: Int = 1, ingredients: [FoodIngredient]) {
        self.servingName = servingName; self.servingAmount = servingAmount; self.servings = servings; self.ingredients = ingredients
    }
}

/// Body of CMD-CreateCompositeFood; an edit does not send `menuMeals`, which have their own screen.
public struct CompositeFoodInput: Equatable, Sendable {
    public let name: String, servingName: String, servings: Int, ingredients: [FoodIngredient], category: String?, menuMeals: [Meal]
    public init(name: String, servingName: String, servings: Int, ingredients: [FoodIngredient], category: String? = nil, menuMeals: [Meal] = []) {
        self.name = name; self.servingName = servingName; self.servings = servings; self.ingredients = ingredients; self.category = category; self.menuMeals = menuMeals
    }
}

public enum CompositeRules {
    /// The serving is the sum of the ingredients, milliliters counted as grams, divided by the servings they make.
    public static func serving(_ ingredients: [FoodIngredient], servings: Int = 1) -> (amount: Double, values: Macros) {
        let sum = ingredients.reduce(Macros.zero) { $0 + $1.values }, n = Double(servings)
        return (FoodRules.round2(ingredients.reduce(0) { $0 + $1.baseAmount } / n),
                Macros(FoodRules.round1(sum.kcal / n), FoodRules.round1(sum.proteinG / n), FoodRules.round1(sum.carbsG / n), FoodRules.round1(sum.fatG / n)))
    }

    /// The servings typed in "Rende (porções)", a whole number from 1 to 50 (RN-ALI-ALIMENTO-023); nil when it is not one.
    public static func servings(from text: String) -> Int? {
        let clean = text.trimmingCharacters(in: .whitespaces)
        guard !clean.isEmpty, clean.allSatisfy({ $0.isASCII && $0.isNumber }), let n = Int(clean), (1...50).contains(n) else { return nil }
        return n
    }

    /// `quantity` of `measure` of a food, with the values it adds.
    public static func ingredient(_ food: FoodDetail, _ measure: Measure, _ quantity: Double) -> FoodIngredient {
        let amount = FoodRules.round2(measure.baseAmount * quantity)
        return FoodIngredient(foodId: food.foodId, measureId: measure.measureId, name: food.name, measureName: measure.name ?? measure.kind, quantity: quantity,
                              values: FoodRules.scale(food.per100, amount), baseAmount: amount, liquid: food.liquid)
    }
}

/// The meal groups of "Usar ao gerar o cardápio" (RN-ALI-ALIMENTO-021): the same as the recipes' (RN-ALI-RECEITA-002).
/// "Almoço e jantar" is lunch and dinner, "Lanches" both snacks.
public enum MenuMealGroup: CaseIterable, Sendable, Hashable {
    case breakfast, lunchAndDinner, snacks

    public var meals: [Meal] {
        switch self {
        case .breakfast: [.breakfast]
        case .lunchAndDinner: [.lunch, .dinner]
        case .snacks: [.afternoonSnack, .lateSnack]
        }
    }

    public static func of(_ meals: [Meal]) -> Set<MenuMealGroup> { Set(allCases.filter { g in g.meals.contains(where: meals.contains) }) }

    /// The meals sent to CMD-SetFoodMenuMeals, in the day's order; none takes the food out of the generated menu.
    public static func meals(_ groups: Set<MenuMealGroup>) -> [Meal] { Meal.allCases.filter { m in groups.contains { $0.meals.contains(m) } } }
}

extension FoodForm {
    /// Fields of the composite form with an error; no ingredients disables "Salvar" instead (C06).
    public var compositeErrors: [FormField: FieldError] {
        var errors: [FormField: FieldError] = [:]
        let clean = Self.clean(name)
        if clean.isEmpty || clean.count > 80 { errors[.name] = .name }
        if CompositeRules.servings(from: servings) == nil { errors[.servings] = .servings }
        if Self.clean(servingName).isEmpty { errors[.servingName] = .servingName }
        return errors
    }

    /// The command's body when the form is valid.
    public var compositeInput: CompositeFoodInput? {
        guard compositeErrors.isEmpty, !ingredients.isEmpty, let makes = CompositeRules.servings(from: servings) else { return nil }
        return CompositeFoodInput(name: Self.clean(name), servingName: Self.clean(servingName), servings: makes, ingredients: ingredients,
                                  category: category.isEmpty ? nil : category, menuMeals: MenuMealGroup.meals(menuGroups))
    }

    /// A name as the service keeps it: no spaces around, one between words.
    static func clean(_ text: String) -> String { text.split(whereSeparator: \.isWhitespace).joined(separator: " ") }
}
