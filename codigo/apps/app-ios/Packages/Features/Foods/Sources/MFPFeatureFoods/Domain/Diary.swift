import Foundation

// Food diary, macro targets and dietary restrictions of a member (codigo/contratos/nutrition: GetFoodDiary,
// ListRecentAndFavoriteItems, GetMemberMacroTargets, GetDietaryRestrictions and their commands). Pure, the same as the
// web-app's `domain/diary.ts` and the Android `domain/Diary.kt` (RN-ALI-DIARIO-002, -003, -004).

/// Calendar date (no time or zone), as the contracts' `date` format (`2026-12-12`).
public struct DiaryDay: Hashable, Comparable, Sendable, CustomStringConvertible {
    public let year: Int, month: Int, day: Int
    public init(_ year: Int, _ month: Int, _ day: Int) { self.year = year; self.month = month; self.day = day }

    public init?(iso: String) {
        let p = iso.prefix(10).split(separator: "-").compactMap { Int($0) }
        guard p.count == 3 else { return nil }
        self.init(p[0], p[1], p[2])
    }

    public init(_ date: Date, timeZone: TimeZone = .current) {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = timeZone
        let d = c.dateComponents([.year, .month, .day], from: date)
        self.init(d.year!, d.month!, d.day!)
    }

    public var iso: String { String(format: "%04d-%02d-%02d", year, month, day) }
    public var description: String { iso }
    public static func < (a: DiaryDay, b: DiaryDay) -> Bool { (a.year, a.month, a.day) < (b.year, b.month, b.day) }

    private static let utc: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "UTC")!
        return c
    }()

    /// Noon UTC of the day (formats without changing day in the zones of the Americas and Europe).
    public var date: Date { Self.utc.date(from: DateComponents(year: year, month: month, day: day, hour: 12))! }

    public func adding(days: Int) -> DiaryDay {
        let d = Self.utc.dateComponents([.year, .month, .day], from: Self.utc.date(byAdding: .day, value: days, to: date)!)
        return DiaryDay(d.year!, d.month!, d.day!)
    }

    public func days(until other: DiaryDay) -> Int { Self.utc.dateComponents([.day], from: date, to: other.date).day ?? 0 }

    /// 1 = Monday … 7 = Sunday (ISO).
    public var isoWeekday: Int { (Self.utc.component(.weekday, from: date) + 5) % 7 + 1 }
}

/// "Now" of the diary: the day it opens on and the meal of the hour (RN-ALI-DIARIO-002).
public struct DiaryNow: Equatable, Sendable {
    public let day: DiaryDay, hour: Int, minute: Int
    public init(day: DiaryDay, hour: Int, minute: Int) { self.day = day; self.hour = hour; self.minute = minute }
    public init(_ date: Date, timeZone: TimeZone = .current) {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = timeZone
        let d = c.dateComponents([.hour, .minute], from: date)
        self.init(day: DiaryDay(date, timeZone: timeZone), hour: d.hour!, minute: d.minute!)
    }
}

public enum Meal: String, Sendable, CaseIterable, Codable {
    case breakfast, lunch, afternoonSnack = "afternoon_snack", dinner, lateSnack = "late_snack"

    /// Meal of the hour (RN-ALI-DIARIO-002 over the windows of RN-INI-RESUMO-003): breakfast 4:01–11:00, lunch
    /// 11:01–14:00, afternoon snack 14:01–17:00, dinner 17:01–22:00, late-night snack 22:01–4:00. Another day opens on
    /// breakfast.
    public static func ofHour(_ now: DiaryNow, date: DiaryDay) -> Meal {
        guard date == now.day else { return .breakfast }
        let m = now.hour * 60 + now.minute
        switch m {
        case (4 * 60 + 1)...(11 * 60): return .breakfast
        case (11 * 60 + 1)...(14 * 60): return .lunch
        case (14 * 60 + 1)...(17 * 60): return .afternoonSnack
        case (17 * 60 + 1)...(22 * 60): return .dinner
        default: return .lateSnack
        }
    }
}

public enum EntryKind: String, Sendable, Codable { case food, recipe, quick, planned }

public struct DiaryEntry: Equatable, Sendable, Identifiable {
    public var entryId: String, meal: Meal, kind: EntryKind, name: String, values: Macros, recordedBy: String, recordedAt: String
    public var sourceId: String?, quantity: Double?, measureName: String?, measureId: String?
    public var nutrients: [String: Double]
    /// `allergen:<id>` and `diet:<id>` for the member's restrictions today.
    public var warnings: [String]
    public var baseAmount: Double?, liquid: Bool
    /// Logged by "Comi o planejado", also a swapped item of kind food or recipe: "do cardápio" (RN-ALI-DIARIO-007, -020).
    public var fromMenu: Bool
    /// What the dish is made of, with what the member changed; nil in a plain food and in entries from before the list (RF-ALI-DIARIO-018).
    public var ingredients: [DishIngredient]?
    public var id: String { entryId }
    public init(entryId: String, meal: Meal, kind: EntryKind, name: String, values: Macros, recordedBy: String, recordedAt: String,
                sourceId: String? = nil, quantity: Double? = nil, measureName: String? = nil, measureId: String? = nil,
                nutrients: [String: Double] = [:], warnings: [String] = [], baseAmount: Double? = nil, liquid: Bool = false, fromMenu: Bool = false,
                ingredients: [DishIngredient]? = nil) {
        self.entryId = entryId; self.meal = meal; self.kind = kind; self.name = name; self.values = values; self.recordedBy = recordedBy
        self.recordedAt = recordedAt; self.sourceId = sourceId; self.quantity = quantity; self.measureName = measureName
        self.measureId = measureId; self.nutrients = nutrients; self.warnings = warnings; self.baseAmount = baseAmount; self.liquid = liquid
        self.fromMenu = fromMenu || kind == .planned; self.ingredients = ingredients
    }
}

public struct PercentSplit: Equatable, Sendable, Codable {
    public let carbs: Int, protein: Int, fat: Int
    public init(carbs: Int, protein: Int, fat: Int) { self.carbs = carbs; self.protein = protein; self.fat = fat }
}

public enum TargetsOrigin: String, Sendable, Codable { case manual, suggested, defaultSplit = "default_split" }

public struct Targets: Equatable, Sendable {
    public let kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?
    public let percentMode: Bool, percent: PercentSplit?, origin: TargetsOrigin?
    public init(kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?, percentMode: Bool = false, percent: PercentSplit? = nil, origin: TargetsOrigin? = nil) {
        self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG
        self.percentMode = percentMode; self.percent = percent; self.origin = origin
    }

    /// Calorie target that counts (RN-ALI-DIARIO-003): the informed one, or 4/4/9 when the three macros exist.
    public var effectiveKcal: Double? {
        if let kcal { return kcal }
        guard let p = proteinG, let c = carbsG, let f = fatG else { return nil }
        return 4 * p + 4 * c + 9 * f
    }
}

public enum MealStatus: Sendable, Equatable { case below, within, above }

public struct KcalRange: Equatable, Sendable {
    public let minKcal: Double, maxKcal: Double
    public init(_ minKcal: Double, _ maxKcal: Double) { self.minKcal = minKcal; self.maxKcal = maxKcal }
}

public struct MealSummary: Equatable, Sendable {
    public let meal: Meal, totalKcal: Double, range: KcalRange?, status: MealStatus?
    public init(meal: Meal, totalKcal: Double, range: KcalRange?, status: MealStatus?) {
        self.meal = meal; self.totalKcal = totalKcal; self.range = range; self.status = status
    }
}

/// One serving of a food of the menu, in its default measure: 1 "cup", 100 "gram".
public struct FoodServing: Equatable, Sendable, Codable {
    public let quantity: Double, measureName: String
    public init(_ quantity: Double, _ measureName: String) { self.quantity = quantity; self.measureName = measureName }
}

/// Meal of the approved menu, with the member's portion (not an entry).
public struct PlannedMeal: Equatable, Sendable, Codable {
    public let meal: Meal, recipeId: String, recipeName: String, portion: Double, kcal: Double
    /// Only in a food (RF-ALI-ALIMENTO-019), whose id is in `recipeId`: what one serving is.
    public let serving: FoodServing?
    /// What the menu has of each ingredient for the member, in this portion (RN-ALI-DIARIO-022).
    public var ingredients: [DishIngredient]?
    /// The foods and recipes of a meal with several (RN-ALI-CARDAPIO-026).
    public let items: [PlannedItem]?
    /// Only in a line of `lines`: the item of the meal, whose `portion` is in its own measure.
    public let itemId: String?
    public init(meal: Meal, recipeId: String, recipeName: String, portion: Double, kcal: Double, serving: FoodServing? = nil, ingredients: [DishIngredient]? = nil,
                items: [PlannedItem]? = nil, itemId: String? = nil) {
        self.ingredients = ingredients; self.items = items; self.itemId = itemId
        self.meal = meal; self.recipeId = recipeId; self.recipeName = recipeName; self.portion = portion; self.kcal = kcal; self.serving = serving
    }
}

extension PlannedMeal {
    /// Each thing the member has in the meal; an item with nothing for them is left out.
    public var lines: [PlannedMeal] {
        items?.filter { $0.quantity > 0 }.map { i in
            PlannedMeal(meal: meal, recipeId: i.itemId, recipeName: i.name, portion: i.quantity, kcal: i.kcal, serving: i.serving.map { FoodServing(1, $0.measureName) },
                        ingredients: i.ingredients, itemId: i.itemId)
        } ?? [self]
    }
}

/// One food or recipe of a meal of the menu with several: `quantity` is in its measure; in servings, of a recipe.
public struct PlannedItem: Equatable, Sendable, Codable {
    public let itemId: String, name: String, quantity: Double, kcal: Double
    /// Only of a food.
    public let serving: FoodServing?
    public let ingredients: [DishIngredient]?
    public init(itemId: String, name: String, quantity: Double, kcal: Double, serving: FoodServing? = nil, ingredients: [DishIngredient]? = nil) {
        self.itemId = itemId; self.name = name; self.quantity = quantity; self.kcal = kcal; self.serving = serving; self.ingredients = ingredients
    }
}

/// An item of the planned meal as it was eaten: without `quantity` and `replacement`, as planned.
public struct PlannedItemLog: Equatable, Sendable {
    public let itemId: String, quantity: Double?, replacement: PlannedReplacement?, ingredientAmounts: [IngredientAmount]
    public init(itemId: String, quantity: Double? = nil, replacement: PlannedReplacement? = nil, ingredientAmounts: [IngredientAmount] = []) {
        self.itemId = itemId; self.quantity = quantity; self.replacement = replacement; self.ingredientAmounts = ingredientAmounts
    }
}

/// "Trocar" in "Registrar <refeição>" (RN-ALI-DIARIO-020): what the member ate in place of the planned item.
public enum PlannedReplacement: Equatable, Sendable {
    case food(foodId: String, measureId: String, quantity: Double)
    case recipe(recipeId: String, servings: Double)
}

public enum PlannedSwap {
    /// RN-ALI-DIARIO-020: the quantity of the new item that keeps the calories of the swapped one, rounded to the measure's
    /// step and never below one step; without calories on either side, `fallback`.
    public static func quantity(previousKcal: Double, kcalPerUnit: Double, step: Double, fallback: Double) -> Double {
        guard previousKcal > 0, kcalPerUnit > 0 else { return fallback }
        let steps = (previousKcal / kcalPerUnit / step).rounded()
        return (max(1, steps) * step * 100).rounded() / 100
    }
    /// 5 for grams and milliliters, 0.25 for the others.
    public static func step(_ measureId: String?) -> Double { measureId == "gram" || measureId == "milliliter" ? 5 : 0.25 }
    /// A quantity of the planned recipe: 0.25 to 3 servings, in steps of 0.25 (CMD-LogPlannedMeal).
    public static func validServings(_ q: Double?) -> Bool {
        guard let q else { return false }
        return q >= 0.25 && q <= 3 && (q * 4).rounded() == q * 4
    }
}

public struct FoodDiary: Equatable, Sendable {
    public let date: DiaryDay, entries: [DiaryEntry], totals: Macros, targets: Targets?, remainingKcal: Double?, meals: [MealSummary]
    public let nutrients: [String: Double], partialNutrients: [String], estimated: Bool, plannedMeals: [PlannedMeal]
    public init(date: DiaryDay, entries: [DiaryEntry], totals: Macros, targets: Targets?, remainingKcal: Double?, meals: [MealSummary],
                nutrients: [String: Double] = [:], partialNutrients: [String] = [], estimated: Bool = false, plannedMeals: [PlannedMeal] = []) {
        self.date = date; self.entries = entries; self.totals = totals; self.targets = targets; self.remainingKcal = remainingKcal
        self.meals = meals; self.nutrients = nutrients; self.partialNutrients = partialNutrients; self.estimated = estimated; self.plannedMeals = plannedMeals
    }
    public func entries(of meal: Meal) -> [DiaryEntry] { entries.filter { $0.meal == meal } }
    public func summary(of meal: Meal) -> MealSummary? { meals.first { $0.meal == meal } }
}

public enum ItemKind: String, Sendable, Codable { case food, recipe }

public struct QuickItem: Equatable, Sendable, Identifiable {
    public let itemKind: ItemKind, itemId: String, name: String, values: Macros, verified: Bool
    public let lastQuantity: Double?, lastMeasureId: String?, measureName: String?, baseAmount: Double?, liquid: Bool
    public let nutrients: [String: Double]
    public var id: String { "\(itemKind.rawValue)#\(itemId)" }
    public init(itemKind: ItemKind, itemId: String, name: String, values: Macros, verified: Bool = false, lastQuantity: Double? = nil,
                lastMeasureId: String? = nil, measureName: String? = nil, baseAmount: Double? = nil, liquid: Bool = false, nutrients: [String: Double] = [:]) {
        self.itemKind = itemKind; self.itemId = itemId; self.name = name; self.values = values; self.verified = verified
        self.lastQuantity = lastQuantity; self.lastMeasureId = lastMeasureId; self.measureName = measureName; self.baseAmount = baseAmount
        self.liquid = liquid; self.nutrients = nutrients
    }
}

/// A family recipe in the diary search (QRY-SearchRecipes, QRY-GetRecipe): recorded by servings (RF-ALI-DIARIO-005).
public struct RecipeHit: Equatable, Sendable, Identifiable {
    public let recipeId: String, name: String, perServing: Macros, servings: Int?, allergens: [String]
    /// Diets an ingredient does not fit; only QRY-GetRecipe brings them.
    public let notForDiets: [String]
    /// Of the whole recipe; only QRY-GetRecipe brings them.
    public let ingredients: [FoodIngredient]?
    /// The meals it is for; only QRY-GetRecipe brings them.
    public let meals: [Meal]
    public var id: String { recipeId }
    public init(recipeId: String, name: String, perServing: Macros, servings: Int? = nil, allergens: [String] = [],
                notForDiets: [String] = [], ingredients: [FoodIngredient]? = nil, meals: [Meal] = []) {
        self.meals = meals; self.ingredients = ingredients; self.notForDiets = notForDiets
        self.recipeId = recipeId; self.name = name; self.perServing = perServing; self.servings = servings; self.allergens = allergens
    }
}

public struct RecentAndFavorites: Equatable, Sendable {
    public let recent: [QuickItem], favorites: [QuickItem]
    public init(recent: [QuickItem], favorites: [QuickItem]) { self.recent = recent; self.favorites = favorites }
}

public struct TargetsHistoryItem: Equatable, Sendable {
    public let targets: Targets, changedBy: String, changedAt: String
    public init(targets: Targets, changedBy: String, changedAt: String) { self.targets = targets; self.changedBy = changedBy; self.changedAt = changedAt }
}

public struct MemberTargets: Equatable, Sendable {
    public let targets: Targets?, staleSuggestion: Bool, history: [TargetsHistoryItem]
    /// Weight used by the suggested target in force and the latest weight record (RF-ALI-MACRO-012), and the target of
    /// the active weight goal, for the note of a suggested target ("a partir do objetivo").
    public let suggestionWeightKg: Double?, currentWeightKg: Double?, weightGoalTargetKg: Double?
    /// Eaten every day outside the menu's meals, which the menu takes off the target (RN-ALI-MACRO-017).
    public let dailyFoods: [DailyFood]
    public init(targets: Targets?, staleSuggestion: Bool, history: [TargetsHistoryItem] = [], suggestionWeightKg: Double? = nil,
                currentWeightKg: Double? = nil, weightGoalTargetKg: Double? = nil, dailyFoods: [DailyFood] = []) {
        self.dailyFoods = dailyFoods
        self.targets = targets; self.staleSuggestion = staleSuggestion; self.history = history
        self.suggestionWeightKg = suggestionWeightKg; self.currentWeightKg = currentWeightKg; self.weightGoalTargetKg = weightGoalTargetKg
    }
}

/// A food of the day to day of a member (RF-ALI-MACRO-013); each food appears once.
public struct DailyFood: Equatable, Sendable, Identifiable {
    public let food: FoodIngredient, composite: Bool
    public var id: String { food.foodId }
    public init(food: FoodIngredient, composite: Bool) { self.food = food; self.composite = composite }
}

extension [DailyFood] {
    public var kcal: Double { reduce(0) { $0 + $1.food.values.kcal } }
}

// MARK: - Suggested target (RF-ALI-MACRO-010, DEC-744)

public enum WeightGoal: String, Sendable, CaseIterable { case lose, maintain, gain
    /// Its id in catalogo-de-objetivos-nutricionais.
    public var catalogId: String { switch self { case .lose: "lose-weight"; case .maintain: "maintain-weight"; case .gain: "gain-weight" } }
}

/// Activity level as the contract spells it (`very_active`); the catalog spells it `very-active`.
public enum ActivityLevel: String, Sendable, CaseIterable { case sedentary, light, moderate, active, veryActive = "very_active"
    public var catalogId: String { rawValue.replacingOccurrences(of: "_", with: "-") }
}

public enum ProfileField: String, Sendable { case weight, height, sex, birthDate }

/// QRY-CalculateSuggestedMacroTargets params: without goal and level, the query only returns `prefill`.
public struct SuggestionParams: Equatable, Hashable, Sendable {
    public var goal: WeightGoal?, activityLevel: ActivityLevel?, pacePercentPerWeek: Double?, restingKcal: Double?
    public var weightKg: Double?, targetWeightKg: Double?, heightCm: Double?, sex: String?, birthDate: String?
    public init(goal: WeightGoal? = nil, activityLevel: ActivityLevel? = nil, pacePercentPerWeek: Double? = nil, restingKcal: Double? = nil,
                weightKg: Double? = nil, targetWeightKg: Double? = nil, heightCm: Double? = nil, sex: String? = nil, birthDate: String? = nil) {
        self.goal = goal; self.activityLevel = activityLevel; self.pacePercentPerWeek = pacePercentPerWeek; self.restingKcal = restingKcal
        self.weightKg = weightKg; self.targetWeightKg = targetWeightKg; self.heightCm = heightCm; self.sex = sex; self.birthDate = birthDate
    }
}

/// What the health area already knows of the member (DEC-744), so the screen asks only the rest (C03).
public struct SuggestionPrefill: Equatable, Sendable {
    public let goal: WeightGoal?, currentWeightKg: Double?, targetWeightKg: Double?, hasWeightGoal: Bool, activityLevel: ActivityLevel?, restingKcal: Double?
    public init(goal: WeightGoal?, currentWeightKg: Double?, targetWeightKg: Double?, hasWeightGoal: Bool, activityLevel: ActivityLevel?, restingKcal: Double?) {
        self.goal = goal; self.currentWeightKg = currentWeightKg; self.targetWeightKg = targetWeightKg; self.hasWeightGoal = hasWeightGoal
        self.activityLevel = activityLevel; self.restingKcal = restingKcal
    }
}

public struct SuggestionExplanation: Equatable, Sendable {
    public let bmrKcal: Double, factor: Double, adjustmentKcal: Double, floorApplied: Bool, maintenanceKcal: Double?
    public init(bmrKcal: Double, factor: Double, adjustmentKcal: Double, floorApplied: Bool, maintenanceKcal: Double?) {
        self.bmrKcal = bmrKcal; self.factor = factor; self.adjustmentKcal = adjustmentKcal; self.floorApplied = floorApplied; self.maintenanceKcal = maintenanceKcal
    }
}

public struct Suggestion: Equatable, Sendable {
    public enum Problem: String, Sendable { case targetNotBelow = "target-not-below-current", targetNotAbove = "target-not-above-current" }
    public let suggested: Targets?, explanation: SuggestionExplanation?, missingProfile: [ProfileField], prefill: SuggestionPrefill?, problem: Problem?
    public init(suggested: Targets?, explanation: SuggestionExplanation?, missingProfile: [ProfileField], prefill: SuggestionPrefill?, problem: Problem?) {
        self.suggested = suggested; self.explanation = explanation; self.missingProfile = missingProfile; self.prefill = prefill; self.problem = problem
    }
}

/// What "Usar esta meta" writes in the health area first (RN-ALI-MACRO-014, -015): only what was missing there.
public struct SuggestionHealthWrites: Equatable, Sendable {
    public struct Profile: Equatable, Sendable {
        public var heightCm: Double?, sex: String?, birthDate: String?, activityLevel: ActivityLevel?, restingEnergyKcal: Double?
        public init() {}
        public var isEmpty: Bool { heightCm == nil && sex == nil && birthDate == nil && activityLevel == nil && restingEnergyKcal == nil }
    }
    public var weightKg: Double?, weightGoal: (initialKg: Double, targetKg: Double, title: String)?, profile: Profile?
    public init() {}
    public static func == (a: Self, b: Self) -> Bool {
        a.weightKg == b.weightKg && a.profile == b.profile && a.weightGoal?.initialKg == b.weightGoal?.initialKg
            && a.weightGoal?.targetKg == b.weightGoal?.targetKg && a.weightGoal?.title == b.weightGoal?.title
    }
}

public struct DietaryRestrictions: Equatable, Sendable {
    public let diet: String?, restrictions: [String], excludedAllergens: [String]
    public init(diet: String?, restrictions: [String], excludedAllergens: [String]) {
        self.diet = diet; self.restrictions = restrictions; self.excludedAllergens = excludedAllergens
    }
    public static let none = DietaryRestrictions(diet: nil, restrictions: [], excludedAllergens: [])
}

/// What changes in an entry of quick calories, each value on its own (RN-ALI-DIARIO-023): nil stays as it is.
public struct QuickChanges: Equatable, Sendable {
    public var kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?
    /// The new description; empty goes back to "Calorias rápidas".
    public var name: String?
    public init(kcal: Double? = nil, proteinG: Double? = nil, carbsG: Double? = nil, fatG: Double? = nil, name: String? = nil) {
        self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG; self.name = name
    }
    public var hasValues: Bool { kcal != nil || proteinG != nil || carbsG != nil || fatG != nil }
    public var isEmpty: Bool { !hasValues && name == nil }
}

/// One item of CMD-LogFood.
public enum LogItem: Equatable, Sendable {
    /// `ingredientAmounts`: only what the member changed in a dish (RN-ALI-DIARIO-022).
    case food(foodId: String, measureId: String? = nil, quantity: Double? = nil, ingredientAmounts: [IngredientAmount] = [])
    case recipe(recipeId: String, quantity: Double, ingredientAmounts: [IngredientAmount] = [])
    case quick(values: Macros, name: String? = nil)

    /// Without the changes in the ingredients.
    public var asRecipe: LogItem {
        switch self {
        case .food(let foodId, let measureId, let quantity, _): .food(foodId: foodId, measureId: measureId, quantity: quantity)
        case .recipe(let recipeId, let quantity, _): .recipe(recipeId: recipeId, quantity: quantity)
        case .quick: self
        }
    }
}

/// SetMemberMacroTargets `targets`: grams are stored; percent is only the editing mode (RN-ALI-MACRO-011).
public struct TargetsInput: Equatable, Sendable {
    public let percentMode: Bool, kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?, percent: PercentSplit?, origin: TargetsOrigin?
    public init(percentMode: Bool, kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?, percent: PercentSplit? = nil, origin: TargetsOrigin? = nil) {
        self.percentMode = percentMode; self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG
        self.percent = percent; self.origin = origin
    }
}

public struct LogResult: Equatable, Sendable {
    public let entryIds: [String], warnings: [String]
    public init(entryIds: [String], warnings: [String] = []) { self.entryIds = entryIds; self.warnings = warnings }
}

public enum DiaryRules {
    /// Split of the "Manter peso" goal (catalogo-de-objetivos-nutricionais), used when the member has no weight goal.
    public static let defaultSplit = PercentSplit(carbs: 50, protein: 20, fat: 30)

    /// Grams of each macro from calories and a % split (RN-ALI-MACRO-011): carbs and protein /4, fat /9.
    public static func gramsFromPercent(kcal: Double, _ p: PercentSplit) -> (carbs: Int, protein: Int, fat: Int) {
        (Int((kcal * Double(p.carbs) / 100 / 4).rounded()), Int((kcal * Double(p.protein) / 100 / 4).rounded()), Int((kcal * Double(p.fat) / 100 / 9).rounded()))
    }
}
