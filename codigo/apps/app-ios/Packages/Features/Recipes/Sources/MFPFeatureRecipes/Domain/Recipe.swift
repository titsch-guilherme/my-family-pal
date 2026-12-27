import Foundation
import MFPCommon

// Domain of the family's recipes (RF-ALI-RECEITA-*): the same types and rules as the web-app's recipes module and the
// Android `Recipe.kt`. Values per serving always come from the ingredients (RN-ALI-RECEITA-002); nothing here is typed.

/// A meal of the day, as the contract writes it.
public enum Meal: String, CaseIterable, Sendable, Codable {
    case breakfast, lunch
    case afternoonSnack = "afternoon_snack"
    case dinner
    case lateSnack = "late_snack"
}

/// The three groups of the form and the list chips: a recipe "for lunch and dinner" serves both meals.
public enum MealGroup: CaseIterable, Sendable, Hashable {
    case breakfast, lunchAndDinner, snacks

    public var meals: [Meal] {
        switch self {
        case .breakfast: [.breakfast]
        case .lunchAndDinner: [.lunch, .dinner]
        case .snacks: [.afternoonSnack, .lateSnack]
        }
    }
}

public struct Macros: Equatable, Sendable, Codable {
    public var kcal: Double, proteinG: Double, carbsG: Double, fatG: Double
    public init(_ kcal: Double, _ proteinG: Double, _ carbsG: Double, _ fatG: Double) {
        self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG
    }
    public static let zero = Macros(0, 0, 0, 0)
    public static func + (a: Macros, b: Macros) -> Macros { Macros(a.kcal + b.kcal, a.proteinG + b.proteinG, a.carbsG + b.carbsG, a.fatG + b.fatG) }
    public static func * (m: Macros, k: Double) -> Macros { Macros(m.kcal * k, m.proteinG * k, m.carbsG * k, m.fatG * k) }
}

/// A recipe of the list: values of one serving.
public struct RecipeSummary: Equatable, Sendable, Identifiable {
    public let recipeId: String, name: String, perServing: Macros
    public let servings: Int?, meals: [Meal], prepMinutes: Int?, allergens: [String]
    public var id: String { recipeId }
    public init(recipeId: String, name: String, perServing: Macros, servings: Int? = nil, meals: [Meal] = [], prepMinutes: Int? = nil, allergens: [String] = []) {
        self.recipeId = recipeId; self.name = name; self.perServing = perServing; self.servings = servings; self.meals = meals
        self.prepMinutes = prepMinutes; self.allergens = allergens
    }
}

/// An ingredient: the quantity in a measure of the food, its grams (or milliliters) and the values of the whole quantity.
public struct RecipeIngredient: Equatable, Sendable, Identifiable {
    public let foodId: String, name: String, quantity: Double, values: Macros
    public let measureId: String?, measureName: String?, baseAmount: Double?, liquid: Bool, allergens: [String]
    /// The menu may change its quantity to reach each member's target (RN-ALI-RECEITA-014).
    public var flexible: Bool
    public var id: String { foodId }
    public init(foodId: String, name: String, quantity: Double, values: Macros, measureId: String? = nil, measureName: String? = nil,
                baseAmount: Double? = nil, liquid: Bool = false, allergens: [String] = [], flexible: Bool = false) {
        self.foodId = foodId; self.name = name; self.quantity = quantity; self.values = values; self.measureId = measureId
        self.measureName = measureName; self.baseAmount = baseAmount; self.liquid = liquid; self.allergens = allergens; self.flexible = flexible
    }
}

public struct RecipeDetail: Equatable, Sendable {
    public var recipeId: String, name: String, servings: Int, meals: [Meal], ingredients: [RecipeIngredient], perServing: Macros
    public var nutrientsPerServing: [String: Double], partialNutrients: [String], instructions: String?, prepMinutes: Int?
    public var allergens: [String], notForDiets: [String], createdBy: String?
    /// Weeks (their Mondays) of the menus that use the recipe (RF-ALI-RECEITA-004 C02, -005 C02).
    public var menuWeeks: [String]
    public init(recipeId: String, name: String, servings: Int, meals: [Meal], ingredients: [RecipeIngredient], perServing: Macros,
                nutrientsPerServing: [String: Double] = [:], partialNutrients: [String] = [], instructions: String? = nil, prepMinutes: Int? = nil,
                allergens: [String] = [], notForDiets: [String] = [], createdBy: String? = nil, menuWeeks: [String] = []) {
        self.recipeId = recipeId; self.name = name; self.servings = servings; self.meals = meals; self.ingredients = ingredients
        self.perServing = perServing; self.nutrientsPerServing = nutrientsPerServing; self.partialNutrients = partialNutrients
        self.instructions = instructions; self.prepMinutes = prepMinutes; self.allergens = allergens; self.notForDiets = notForDiets
        self.createdBy = createdBy; self.menuWeeks = menuWeeks
    }
}

/// A recipe of the app in the list, and the family's copy of it, if there is one (RN-ALI-RECEITA-012). Its `recipeId` is
/// the one of the app's catalog.
public struct AppRecipeSummary: Equatable, Sendable, Identifiable {
    public let recipe: RecipeSummary, familyRecipeId: String?
    public var id: String { recipe.recipeId }
    public init(recipe: RecipeSummary, familyRecipeId: String?) { self.recipe = recipe; self.familyRecipeId = familyRecipeId }
}

/// A recipe of the app, read only: no preparation and no address of another site (DEC-521).
public struct AppRecipe: Equatable, Sendable {
    public let recipe: RecipeDetail
    public var familyRecipeId: String?
    public init(recipe: RecipeDetail, familyRecipeId: String?) { self.recipe = recipe; self.familyRecipeId = familyRecipeId }
}

public struct IngredientInput: Equatable, Sendable {
    public let foodId: String, measureId: String, quantity: Double, flexible: Bool
    public init(foodId: String, measureId: String, quantity: Double, flexible: Bool = false) {
        self.foodId = foodId; self.measureId = measureId; self.quantity = quantity; self.flexible = flexible
    }
}

public struct RecipeInput: Equatable, Sendable {
    public let name: String, servings: Int, meals: [Meal], ingredients: [IngredientInput], instructions: String?, prepMinutes: Int?
    public init(name: String, servings: Int, meals: [Meal], ingredients: [IngredientInput], instructions: String? = nil, prepMinutes: Int? = nil) {
        self.name = name; self.servings = servings; self.meals = meals; self.ingredients = ingredients; self.instructions = instructions
        self.prepMinutes = prepMinutes
    }
}

/// A measure of a food: its own (`custom`, `unit`, `large`…) or a universal one (`gram`, `tablespoon`…).
public struct Measure: Equatable, Sendable {
    public let measureId: String, kind: String, name: String?, baseAmount: Double
    public init(_ measureId: String, kind: String, name: String?, baseAmount: Double) {
        self.measureId = measureId; self.kind = kind; self.name = name; self.baseAmount = baseAmount
    }
}

/// A food found for an ingredient: values of 100 g (or mL).
public struct FoodSummary: Equatable, Sendable, Identifiable {
    public let foodId: String, family: Bool, name: String, verified: Bool, perDefault: Macros, baseAmount: Double, liquid: Bool
    public var id: String { foodId }
    public init(foodId: String, family: Bool, name: String, verified: Bool, perDefault: Macros, baseAmount: Double = 100, liquid: Bool = false) {
        self.foodId = foodId; self.family = family; self.name = name; self.verified = verified; self.perDefault = perDefault
        self.baseAmount = baseAmount; self.liquid = liquid
    }
}

public struct FoodDetail: Equatable, Sendable {
    public let foodId: String, family: Bool, name: String, liquid: Bool, per100: Macros, measures: [Measure], verified: Bool
    public let defaultMeasureId: String?, allergens: [String], nutrientsPer100: [String: Double]
    public init(foodId: String, family: Bool, name: String, liquid: Bool, per100: Macros, measures: [Measure], verified: Bool,
                defaultMeasureId: String? = nil, allergens: [String] = [], nutrientsPer100: [String: Double] = [:]) {
        self.foodId = foodId; self.family = family; self.name = name; self.liquid = liquid; self.per100 = per100; self.measures = measures
        self.verified = verified; self.defaultMeasureId = defaultMeasureId; self.allergens = allergens; self.nutrientsPer100 = nutrientsPer100
    }
}

/// Who uses the screens: the family, the member and whether the member may change the catalog (an adult).
public struct RecipesContext: Equatable, Sendable {
    public let familyId: String, memberId: String, displayName: String, canEdit: Bool
    public init(familyId: String, memberId: String, displayName: String, canEdit: Bool) {
        self.familyId = familyId; self.memberId = memberId; self.displayName = displayName; self.canEdit = canEdit
    }
}

public struct MemberRestrictions: Equatable, Sendable {
    public let diet: String?, restrictions: [String], excludedAllergens: [String]
    public init(diet: String?, restrictions: [String], excludedAllergens: [String]) {
        self.diet = diet; self.restrictions = restrictions; self.excludedAllergens = excludedAllergens
    }
}

/// Percent of the calories from carbs, protein and fat (sums 100).
public struct Split: Equatable, Sendable {
    public let carbs: Int, protein: Int, fat: Int
    public var any: Bool { carbs + protein + fat > 0 }
}

/// An allergen the member avoids and the ingredients that bring it.
public struct Conflict: Equatable, Sendable {
    public let allergen: String, ingredients: [String]
}

public enum FormField: Hashable, Sendable { case name, meals, servings, prepMinutes, ingredients }

/// The recipe being written: what the fields hold as typed.
public struct RecipeForm: Equatable, Sendable {
    public var name = "", groups: [MealGroup] = [], servings = "", prepMinutes = "", instructions = ""
    public var ingredients: [RecipeIngredient] = []
    public init(name: String = "", groups: [MealGroup] = [], servings: String = "", prepMinutes: String = "", instructions: String = "",
                ingredients: [RecipeIngredient] = []) {
        self.name = name; self.groups = groups; self.servings = servings; self.prepMinutes = prepMinutes; self.instructions = instructions
        self.ingredients = ingredients
    }
}

/// Rules of the recipe screens (RN-ALI-RECEITA-*), as the web-app's `recipe-rules.ts`.
public enum RecipeRules {
    public static func round1(_ n: Double) -> Double { (n * 10).rounded() / 10 }
    public static func round2(_ n: Double) -> Double { (n * 100).rounded() / 100 }

    public static func mealsOfGroups(_ groups: [MealGroup]) -> [Meal] { Meal.allCases.filter { m in groups.contains { $0.meals.contains(m) } } }
    public static func groupsOfMeals(_ meals: [Meal]) -> [MealGroup] { MealGroup.allCases.filter { g in g.meals.contains { meals.contains($0) } } }

    /// RF-ALI-RECEITA-006: the sum of the ingredients divided by the servings.
    public static func perServing(_ ingredients: [RecipeIngredient], servings: Int) -> Macros {
        ingredients.reduce(Macros.zero) { $0 + $1.values } * (servings > 0 ? 1 / Double(servings) : 0)
    }

    /// RF-ALI-RECEITA-009 C01: the part of one serving, and its grams.
    public static func ingredientPerServing(_ i: RecipeIngredient, servings: Int) -> (values: Macros, base: Double?) {
        (i.values * (1 / Double(servings)), i.baseAmount.map { $0 / Double(servings) })
    }

    /// Grams (or mL) of `quantity` of a measure, and the values of that amount (RF-ALI-RECEITA-008).
    public static func ingredientValues(_ food: FoodDetail, _ measure: Measure, quantity: Double) -> (base: Double, values: Macros) {
        let base = round2(measure.baseAmount * quantity)
        let k = base / 100
        let p = food.per100
        return (base, Macros(round1(p.kcal * k), round1(p.proteinG * k), round1(p.carbsG * k), round1(p.fatG * k)))
    }

    /// Largest-remainder split of the calories (4 kcal/g carbs and protein, 9 kcal/g fat).
    public static func calorieSplit(_ m: Macros) -> Split {
        let kcal = [m.carbsG * 4, m.proteinG * 4, m.fatG * 9]
        let total = kcal.reduce(0, +)
        guard total > 0 else { return Split(carbs: 0, protein: 0, fat: 0) }
        let raw = kcal.map { $0 / total * 100 }
        var floors = raw.map { Int($0.rounded(.down)) }
        var left = 100 - floors.reduce(0, +)
        let order = raw.indices.sorted { a, b in
            let fa = raw[a] - raw[a].rounded(.down), fb = raw[b] - raw[b].rounded(.down)
            return fa != fb ? fa > fb : a < b
        }
        for i in order where left > 0 {
            floors[i] += 1
            left -= 1
        }
        return Split(carbs: floors[0], protein: floors[1], fat: floors[2])
    }

    /// RF-ALI-RESTRICAO-005: the allergens of the recipe the member avoids, each with the ingredients that bring it.
    public static func restrictionConflicts(_ recipe: RecipeDetail, excluded: [String]) -> [Conflict] {
        var all = recipe.allergens
        if all.isEmpty { for a in recipe.ingredients.flatMap(\.allergens) where !all.contains(a) { all.append(a) } }
        return all.filter(excluded.contains).map { a in Conflict(allergen: a, ingredients: recipe.ingredients.filter { $0.allergens.contains(a) }.map(\.name)) }
    }

    private static func integer(_ text: String) -> Int? {
        let t = text.trimmingCharacters(in: .whitespaces)
        guard !t.isEmpty, t.allSatisfy(\.isASCII), t.allSatisfy(\.isNumber) else { return nil }
        return Int(t)
    }

    /// RF-ALI-RECEITA-003: name up to 80, at least one meal, 1 to 50 servings, 1 to 600 minutes, one ingredient.
    public static func validate(_ form: RecipeForm) -> Set<FormField> {
        var out = Set<FormField>()
        let name = form.name.trimmingCharacters(in: .whitespacesAndNewlines)
        if name.isEmpty || name.count > 80 { out.insert(.name) }
        if form.groups.isEmpty { out.insert(.meals) }
        if !(integer(form.servings).map { (1...50).contains($0) } ?? false) { out.insert(.servings) }
        let prep = form.prepMinutes.trimmingCharacters(in: .whitespaces)
        if !prep.isEmpty && !(integer(prep).map { (1...600).contains($0) } ?? false) { out.insert(.prepMinutes) }
        if form.ingredients.isEmpty { out.insert(.ingredients) }
        return out
    }

    public static func input(_ form: RecipeForm) -> RecipeInput {
        let instructions = form.instructions.trimmingCharacters(in: .whitespacesAndNewlines)
        return RecipeInput(
            name: form.name.trimmingCharacters(in: .whitespacesAndNewlines),
            servings: integer(form.servings) ?? 0,
            meals: mealsOfGroups(form.groups),
            ingredients: form.ingredients.map {
                IngredientInput(foodId: $0.foodId, measureId: $0.measureId ?? ($0.liquid ? "milliliter" : "gram"), quantity: $0.quantity, flexible: $0.flexible)
            },
            instructions: instructions.isEmpty ? nil : instructions,
            prepMinutes: integer(form.prepMinutes))
    }

    public static func formOf(_ r: RecipeDetail) -> RecipeForm {
        RecipeForm(name: r.name, groups: groupsOfMeals(r.meals), servings: String(r.servings), prepMinutes: r.prepMinutes.map(String.init) ?? "",
                   instructions: r.instructions ?? "", ingredients: r.ingredients)
    }

    /// "0,5" or "0.5", and the thousands separator of the language is read as one (DEC-2011); more than 0 and up to 10 000, two decimals.
    public static func parseQuantity(_ text: String, portuguese: Bool = false) -> Double? {
        guard let n = Double(TypedNumber.normalized(text, portuguese: portuguese)), n > 0, n <= 10_000 else { return nil }
        return round2(n)
    }
}
