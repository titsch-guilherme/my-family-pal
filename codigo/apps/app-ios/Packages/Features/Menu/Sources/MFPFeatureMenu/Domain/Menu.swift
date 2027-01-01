import Foundation
import MFPCommon

// The family's weekly menu (RF-ALI-CARDAPIO-*), as the Android `Menu.kt` and the web's menu domain: weeks from Monday
// to Sunday, meals with each member's serving, the coverage of the targets and the service's warning codes (DEC-104).

/// A calendar day (no time, no zone): "2026-12-12" in the contracts.
public struct MenuDay: Hashable, Comparable, Sendable, CustomStringConvertible {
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
    public static func < (a: MenuDay, b: MenuDay) -> Bool { (a.year, a.month, a.day) < (b.year, b.month, b.day) }

    static let utc: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "UTC")!
        return c
    }()

    /// Noon UTC of the day (formats without changing day in the zones of the Americas and Europe).
    public var date: Date { Self.utc.date(from: DateComponents(year: year, month: month, day: day, hour: 12))! }

    public func adding(days: Int) -> MenuDay {
        let d = Self.utc.dateComponents([.year, .month, .day], from: Self.utc.date(byAdding: .day, value: days, to: date)!)
        return MenuDay(d.year!, d.month!, d.day!)
    }

    public func adding(weeks: Int) -> MenuDay { adding(days: 7 * weeks) }
    public func days(until other: MenuDay) -> Int { Self.utc.dateComponents([.day], from: date, to: other.date).day ?? 0 }

    /// 1 = Monday … 7 = Sunday (ISO).
    public var isoWeekday: Int { (Self.utc.component(.weekday, from: date) + 5) % 7 + 1 }
}

public enum Meal: String, Sendable, CaseIterable, Codable, Comparable {
    case breakfast, lunch, afternoonSnack = "afternoon_snack", dinner, lateSnack = "late_snack"
    var order: Int { Meal.allCases.firstIndex(of: self)! }
    public static func < (a: Meal, b: Meal) -> Bool { a.order < b.order }
}

public struct Macros: Equatable, Sendable {
    public var kcal: Double, proteinG: Double, carbsG: Double, fatG: Double
    public init(_ kcal: Double, _ proteinG: Double, _ carbsG: Double, _ fatG: Double) {
        self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG
    }

    public static let zero = Macros(0, 0, 0, 0)
    func adding(_ other: Macros, times factor: Double = 1) -> Macros {
        Macros(kcal + other.kcal * factor, proteinG + other.proteinG * factor, carbsG + other.carbsG * factor, fatG + other.fatG * factor)
    }
}

/// A member's serving in a meal; `manual` when set by hand (RF-ALI-CARDAPIO-004 C02).
public struct MenuServing: Equatable, Sendable {
    public var memberId: String, servings: Double, manual: Bool
    public init(_ memberId: String, _ servings: Double, manual: Bool = false) { self.memberId = memberId; self.servings = servings; self.manual = manual }
}

/// A food's own measure used in the recipe ("fatia"): the amount moves in quarters of it (RN-ALI-CARDAPIO-017).
public struct IngredientMeasure: Equatable, Sendable {
    public let measureId: String, measureName: String
    /// In g or mL.
    public let baseAmount: Double
    public init(measureId: String, measureName: String, baseAmount: Double) {
        self.measureId = measureId; self.measureName = measureName; self.baseAmount = baseAmount
    }
}

/// An ingredient of the dish, with what the amount of one serving is worth (RN-ALI-CARDAPIO-020).
public struct MenuIngredient: Equatable, Sendable {
    public let foodId: String, name: String, liquid: Bool, measure: IngredientMeasure?, flexible: Bool, amountPerServing: Double, values: Macros
    public init(foodId: String, name: String, liquid: Bool = false, measure: IngredientMeasure? = nil, flexible: Bool, amountPerServing: Double, values: Macros) {
        self.foodId = foodId; self.name = name; self.liquid = liquid; self.measure = measure; self.flexible = flexible
        self.amountPerServing = amountPerServing; self.values = values
    }
}

/// A flexible ingredient of the recipe in this meal: what each member eats of it, in g or mL (RN-ALI-CARDAPIO-017, -018).
public struct FlexibleIngredient: Equatable, Sendable {
    public struct Share: Equatable, Sendable {
        public var memberId: String, amount: Double
        /// Different from what the recipe gives for the member's servings.
        public var adjusted: Bool
        /// Set by hand.
        public var manual: Bool
        public init(_ memberId: String, _ amount: Double, adjusted: Bool = false, manual: Bool = false) {
            self.memberId = memberId; self.amount = amount; self.adjusted = adjusted; self.manual = manual
        }
    }

    public var foodId: String, name: String, liquid: Bool, measure: IngredientMeasure?, amountPerServing: Double, members: [Share]
    public init(foodId: String, name: String, liquid: Bool = false, measure: IngredientMeasure? = nil, amountPerServing: Double, members: [Share]) {
        self.measure = measure
        self.foodId = foodId; self.name = name; self.liquid = liquid; self.amountPerServing = amountPerServing; self.members = members
    }
}

/// An amount changed by hand, in g or mL; `itemId` is the recipe it is in, in a meal with items.
public struct IngredientAmount: Equatable, Hashable, Sendable {
    public let memberId: String, itemId: String?, foodId: String, amount: Double
    public init(_ memberId: String, _ foodId: String, _ amount: Double, itemId: String? = nil) {
        self.memberId = memberId; self.foodId = foodId; self.amount = amount; self.itemId = itemId
    }
}

/// How much of an item a member eats, changed by hand, in the measure of the item (RN-ALI-CARDAPIO-026 e).
public struct ItemAmount: Equatable, Hashable, Sendable {
    public let memberId: String, itemId: String, quantity: Double
    public init(_ memberId: String, _ itemId: String, _ quantity: Double) { self.memberId = memberId; self.itemId = itemId; self.quantity = quantity }
}

/// One serving of a food of the menu, in the measure it was picked in: 1 "cup", 100 "gram".
public struct FoodServing: Equatable, Sendable {
    public let quantity: Double, measureId: String, measureName: String
    public init(_ quantity: Double, _ measureName: String, measureId: String? = nil) {
        self.quantity = quantity; self.measureName = measureName; self.measureId = measureId ?? measureName
    }
}

/// A food or a recipe picked for a meal: the quantity is one serving of the plate (RN-ALI-CARDAPIO-026).
public struct PickedItem: Equatable, Hashable, Sendable {
    public var food: Bool, itemId: String
    /// Only of a food.
    public var measureId: String?
    public var quantity: Double
    /// Only on this device; the service has its own.
    public var name: String?
    public init(food: Bool, _ itemId: String, measureId: String? = nil, quantity: Double = 1, name: String? = nil) {
        self.food = food; self.itemId = itemId; self.measureId = measureId; self.quantity = quantity; self.name = name
    }

    var toSend: PickedItem { PickedItem(food: food, itemId, measureId: measureId, quantity: quantity) }
}

extension [PickedItem] {
    /// The same food in the same measure adds up; in another one, the service adds them up (RN-ALI-CARDAPIO-026 a).
    public func adding(_ more: [PickedItem]) -> [PickedItem] {
        more.reduce(into: self) { all, item in
            if let at = all.firstIndex(where: { $0.itemId == item.itemId && $0.measureId == item.measureId }) {
                all[at].quantity = ((all[at].quantity + item.quantity) * 100).rounded() / 100
            } else {
                all.append(item)
            }
        }
    }

    var toSend: [PickedItem] { map(\.toSend) }
}

/// What goes in a meal: a dish of the app's choice, or the items picked in the search.
public enum MealContent: Equatable, Hashable, Sendable {
    case dish(String)
    case items([PickedItem])

    /// A serving of a recipe alone is that recipe, as the app's own choice is; anything else is a meal with items.
    public init(_ items: [PickedItem]) {
        if items.count == 1, !items[0].food, items[0].quantity == 1 { self = .dish(items[0].itemId) } else { self = .items(items) }
    }

    public var recipeId: String? { if case .dish(let id) = self { id } else { nil } }
    public var items: [PickedItem] { if case .items(let items) = self { items } else { [] } }
}

/// An item of a meal, with what each member eats of it (RN-ALI-CARDAPIO-026).
public struct MenuItem: Equatable, Sendable {
    public struct Share: Equatable, Sendable {
        public var memberId: String, quantity: Double, manual: Bool
        public init(_ memberId: String, _ quantity: Double, manual: Bool = false) { self.memberId = memberId; self.quantity = quantity; self.manual = manual }
    }
    public var food: Bool, itemId: String, name: String
    /// In one serving of the plate, in the measure of `serving`; servings in a recipe.
    public var quantity: Double
    /// Only in a food.
    public var serving: FoodServing?
    /// Of `serving`, or of one serving of the recipe.
    public var perServing: Macros
    public var members: [Share], flexible: [FlexibleIngredient], ingredients: [MenuIngredient]
    public init(food: Bool, _ itemId: String, _ name: String, quantity: Double, serving: FoodServing? = nil, perServing: Macros, members: [Share] = [],
                flexible: [FlexibleIngredient] = [], ingredients: [MenuIngredient] = []) {
        self.food = food; self.itemId = itemId; self.name = name; self.quantity = quantity; self.serving = serving; self.perServing = perServing
        self.members = members; self.flexible = flexible; self.ingredients = ingredients
    }
    /// Who joined after the menu was made has what was picked.
    public func quantity(of memberId: String) -> Double { members.first { $0.memberId == memberId }?.quantity ?? quantity }
}

public struct MenuMeal: Equatable, Sendable {
    public var date: MenuDay, meal: Meal, recipeId: String, recipeName: String, servings: [MenuServing], perServing: Macros
    public var flexible: [FlexibleIngredient]
    /// Everything in the dish; empty for a simple food and in the menus made before the list existed.
    public var ingredients: [MenuIngredient]
    /// Only in a food (RF-ALI-ALIMENTO-019), whose id is in `recipeId`: what one serving is.
    public var serving: FoodServing?
    /// What was picked for the meal; empty in one with a dish of the app's choice, or from before the items. With them,
    /// `servings` and `perServing` are of the whole plate.
    public var items: [MenuItem]
    /// Restrictions of who eats, only in a preview: `allergen:<x>` or `diet:<y>`.
    public var warnings: [String]
    public init(date: MenuDay, meal: Meal, recipeId: String, recipeName: String, servings: [MenuServing], perServing: Macros,
                flexible: [FlexibleIngredient] = [], ingredients: [MenuIngredient] = [], serving: FoodServing? = nil, items: [MenuItem] = [], warnings: [String] = []) {
        self.items = items; self.warnings = warnings
        self.flexible = flexible; self.ingredients = ingredients; self.serving = serving
        self.date = date; self.meal = meal; self.recipeId = recipeId; self.recipeName = recipeName; self.servings = servings; self.perServing = perServing
    }
}

extension MenuMeal {
    /// The meal as items: one of a single dish, for a meal from the app's choice or from before the items.
    public var picked: [PickedItem] {
        items.isEmpty ? [PickedItem(food: serving != nil, recipeId, measureId: serving?.measureId, quantity: serving?.quantity ?? 1, name: recipeName)]
            : items.map { PickedItem(food: $0.food, $0.itemId, measureId: $0.serving?.measureId, quantity: $0.quantity, name: $0.name) }
    }
}

/// % of the day's target a member's planned day covers; macros absent when the target has no grams for them.
public struct Coverage: Equatable, Sendable {
    public var memberId: String, date: MenuDay, kcal: Double, protein: Double?, carbs: Double?, fat: Double?
    public init(_ memberId: String, _ date: MenuDay, kcal: Double, protein: Double? = nil, carbs: Double? = nil, fat: Double? = nil) {
        self.memberId = memberId; self.date = date; self.kcal = kcal; self.protein = protein; self.carbs = carbs; self.fat = fat
    }

    /// Whether the target has calories: with only some of the macros there are none to cover (RN-ALI-MACRO-002) and the
    /// service sends 0, which is not "0% da meta" (DIV-1309).
    public var hasKcalTarget: Bool { kcal > 0 || [0, 3].contains([protein, carbs, fat].compactMap { $0 }.count) }

    /// The calories and every macro of the target are met (DEC-1954); a target without calories has none to meet.
    public var isTargetMet: Bool { [hasKcalTarget ? kcal : nil, protein, carbs, fat].compactMap { $0 }.allSatisfy(MenuRules.isMet) }
}

/// What a member eats in a day, the daily foods included (RN-ALI-CARDAPIO-016).
public struct DayTotal: Equatable, Sendable {
    public let memberId: String, date: MenuDay, values: Macros
    public init(_ memberId: String, _ date: MenuDay, _ values: Macros) { self.memberId = memberId; self.date = date; self.values = values }
}

/// The target of a member; a macro without target is nil.
public struct MacroTargets: Equatable, Sendable {
    public let kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?
    public init(kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?) {
        self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG
    }
}

public enum MenuStatus: String, Sendable { case draft, approved }

public struct WeeklyMenu: Equatable, Sendable {
    public var menuId: String, weekStart: MenuDay, status: MenuStatus, includeLateSnack: Bool
    public var meals: [MenuMeal], coverage: [Coverage], warnings: [String]
    /// Empty in a menu read from an older version of the service.
    public var dayTotals: [DayTotal]
    public init(menuId: String, weekStart: MenuDay, status: MenuStatus, includeLateSnack: Bool = false, meals: [MenuMeal] = [],
                coverage: [Coverage] = [], warnings: [String] = [], dayTotals: [DayTotal] = []) {
        self.dayTotals = dayTotals
        self.menuId = menuId; self.weekStart = weekStart; self.status = status; self.includeLateSnack = includeLateSnack
        self.meals = meals; self.coverage = coverage; self.warnings = warnings
    }
}

public struct Member: Equatable, Sendable {
    public let memberId: String, displayName: String, dependent: Bool
    public init(_ memberId: String, _ displayName: String, dependent: Bool) { self.memberId = memberId; self.displayName = displayName; self.dependent = dependent }
}

/// Adults generate, adjust and approve; dependents only view (RN-ALI-CARDAPIO-013). `members` in the family's order.
public struct MenuContext: Equatable, Sendable {
    public let familyId: String, memberId: String, canEdit: Bool, members: [Member]
    public init(familyId: String, memberId: String, canEdit: Bool, members: [Member]) {
        self.familyId = familyId; self.memberId = memberId; self.canEdit = canEdit; self.members = members
    }
    public func name(_ memberId: String) -> String { members.first { $0.memberId == memberId }?.displayName ?? memberId }
}

/// What the family can put in a meal: a recipe or a food marked for the menu.
public struct Dish: Equatable, Sendable {
    public let recipeId: String, food: Bool, name: String, meals: [Meal], perServing: Macros
    /// Restrictions of who eats: `allergen:<x>` or `diet:<y>` (RN-ALI-RESTRICAO-004).
    public let warnings: [String]
    public init(recipeId: String, food: Bool = false, name: String, meals: [Meal], perServing: Macros, warnings: [String] = []) {
        self.recipeId = recipeId; self.food = food; self.name = name; self.meals = meals; self.perServing = perServing; self.warnings = warnings
    }

    /// Whether the dish is for the meal; a snack also serves the late one (RN-ALI-CARDAPIO-006).
    public func serves(_ meal: Meal) -> Bool { meals.contains(meal) || (meal == .lateSnack && meals.contains(.afternoonSnack)) }
}

/// What was decided for a meal: a dish, the items picked in the search, or nil for "Não planejar".
public struct MealChoice: Equatable, Hashable, Sendable {
    public let date: MenuDay, meal: Meal, content: MealContent?
    public init(_ date: MenuDay, _ meal: Meal, content: MealContent?) { self.date = date; self.meal = meal; self.content = content }
    public init(_ date: MenuDay, _ meal: Meal, _ recipeId: String?) { self.init(date, meal, content: recipeId.map(MealContent.dish)) }
    public var recipeId: String? { content?.recipeId }
    public var items: [PickedItem] { content?.items ?? [] }
    /// The recipes and foods of the choice, by id.
    public var ids: [String] { recipeId.map { [$0] } ?? items.reduce(into: []) { if !$0.contains($1.itemId) { $0.append($1.itemId) } } }
    public var slot: Slot { Slot(date, meal) }
    func at(_ date: MenuDay, _ meal: Meal) -> MealChoice { MealChoice(date, meal, content: content) }
    var toSend: MealChoice { items.isEmpty ? self : MealChoice(date, meal, content: .items(items.toSend)) }
}

/// What was set by hand, as CMD-UpdateMenuMeal and the preview of the adjust take it.
public struct HandChanges: Equatable, Hashable, Sendable {
    public var servings: [ServingChange], itemAmounts: [ItemAmount], ingredientAmounts: [IngredientAmount]
    public init(servings: [ServingChange] = [], itemAmounts: [ItemAmount] = [], ingredientAmounts: [IngredientAmount] = []) {
        self.servings = servings; self.itemAmounts = itemAmounts; self.ingredientAmounts = ingredientAmounts
    }
}

/// QRY-PreviewMenuDay: what to calculate; nothing is saved.
public struct PreviewInput: Equatable, Hashable, Sendable {
    /// A change to a meal of the menu that exists.
    public struct Adjust: Equatable, Hashable, Sendable {
        public let meal: Meal, content: MealContent?, recalculate: [String], changes: HandChanges
        public init(_ meal: Meal, content: MealContent? = nil, recalculate: [String] = [], changes: HandChanges = HandChanges()) {
            self.meal = meal; self.content = content; self.recalculate = recalculate; self.changes = changes
        }
        public init(_ meal: Meal, recipeId: String?, recalculate: [String] = []) { self.init(meal, content: recipeId.map(MealContent.dish), recalculate: recalculate) }
        public var recipeId: String? { content?.recipeId }
    }
    public var date: MenuDay
    /// Everything chosen in the week, so the suggestions do not repeat it.
    public var choices: [MealChoice]
    public var includeLateSnack: Bool?
    public var suggestFor: Meal?
    /// Also everything the family can choose.
    public var listDishes: Bool
    /// Also the choices of the week from `date` on, with what was missing.
    public var complete: Bool
    public var adjust: Adjust?
    public init(date: MenuDay, choices: [MealChoice] = [], includeLateSnack: Bool? = nil, suggestFor: Meal? = nil, listDishes: Bool = false,
                complete: Bool = false, adjust: Adjust? = nil) {
        self.date = date; self.choices = choices; self.includeLateSnack = includeLateSnack; self.suggestFor = suggestFor
        self.listDishes = listDishes; self.complete = complete; self.adjust = adjust
    }
}

public struct Suggestion: Equatable, Sendable {
    public let recipeId: String, name: String, perServing: Macros
    public init(recipeId: String, name: String, perServing: Macros) { self.recipeId = recipeId; self.name = name; self.perServing = perServing }
}

/// A day of the menu being made or adjusted, before anything is saved.
public struct DayPreview: Equatable, Sendable {
    public struct Adjusted: Equatable, Sendable {
        public let meal: MenuMeal, dayTotals: [DayTotal]
        public init(meal: MenuMeal, dayTotals: [DayTotal]) { self.meal = meal; self.dayTotals = dayTotals }
    }
    public var date: MenuDay, meals: [MenuMeal], coverage: [Coverage], suggestions: [Suggestion]
    public var dishes: [Dish], completed: [MealChoice], adjusted: Adjusted?
    /// Choices whose dish left the family's catalog: they are open again.
    public var unavailable: [LostChoice]
    public init(date: MenuDay, meals: [MenuMeal] = [], coverage: [Coverage] = [], suggestions: [Suggestion] = [], dishes: [Dish] = [],
                completed: [MealChoice] = [], adjusted: Adjusted? = nil, unavailable: [LostChoice] = []) {
        self.date = date; self.meals = meals; self.coverage = coverage; self.suggestions = suggestions; self.dishes = dishes
        self.completed = completed; self.adjusted = adjusted; self.unavailable = unavailable
    }
}

/// A choice the family's catalog no longer has; with `itemIds`, only those items of it.
public struct LostChoice: Equatable, Sendable {
    public let slot: Slot, itemIds: [String]
    public init(_ slot: Slot, itemIds: [String] = []) { self.slot = slot; self.itemIds = itemIds }
}

/// What the adjust screen needs of the recipe in the meal (RN-ALI-RESTRICAO-006).
public struct RecipeInfo: Equatable, Sendable {
    public let recipeId: String, name: String, meals: [Meal], allergens: [String], notForDiets: [String]
    /// Ingredient names by allergen, for "Contém leite (creme de leite)".
    public let allergenSources: [String: [String]]
    public init(recipeId: String, name: String, meals: [Meal], allergens: [String], notForDiets: [String], allergenSources: [String: [String]] = [:]) {
        self.recipeId = recipeId; self.name = name; self.meals = meals; self.allergens = allergens; self.notForDiets = notForDiets
        self.allergenSources = allergenSources
    }
}

public struct MemberRestrictions: Equatable, Sendable {
    public let memberId: String, diet: String?, restrictions: [String], excludedAllergens: [String]
    public init(_ memberId: String, diet: String?, restrictions: [String], excludedAllergens: [String]) {
        self.memberId = memberId; self.diet = diet; self.restrictions = restrictions; self.excludedAllergens = excludedAllergens
    }
}

public struct Slot: Equatable, Hashable, Sendable {
    public let date: MenuDay, meal: Meal
    public init(_ date: MenuDay, _ meal: Meal) { self.date = date; self.meal = meal }
}

public struct ServingChange: Equatable, Hashable, Sendable {
    public let memberId: String, servings: Double
    public init(_ memberId: String, _ servings: Double) { self.memberId = memberId; self.servings = servings }
}

/// CMD-UpdateMenuMeal: only what changed. Without content, changes and members to recalculate the meal becomes empty.
public struct MealChange: Equatable, Sendable {
    public var slot: Slot, content: MealContent?, changes: HandChanges
    /// Members back to the calculated amounts (RN-ALI-CARDAPIO-020).
    public var recalculate: [String]
    public init(_ slot: Slot, content: MealContent? = nil, changes: HandChanges = HandChanges(), recalculate: [String] = []) {
        self.slot = slot; self.content = content; self.changes = changes; self.recalculate = recalculate
    }
    public init(_ slot: Slot, recipeId: String?, servings: [ServingChange] = [], amounts: [IngredientAmount] = [], recalculate: [String] = []) {
        self.init(slot, content: recipeId.map(MealContent.dish), changes: HandChanges(servings: servings, ingredientAmounts: amounts), recalculate: recalculate)
    }
    public var recipeId: String? { content?.recipeId }
    public var servings: [ServingChange] { changes.servings }
    public var amounts: [IngredientAmount] { changes.ingredientAmounts }
}

/// Where a week stands from today: past weeks are read-only (RN-ALI-CARDAPIO-011).
public enum WeekPosition: Sendable { case earlier, past, current, next, later }

/// Warning codes of the service (DEC-104), parsed.
public enum MenuWarning: Equatable, Sendable {
    case noTargets
    case targetsChanged(memberId: String)
    case noRecipes(Meal)
    case emptyMeal(MenuDay, Meal)
    case repeatedRecipes
    case restrictions([String])
    case low(memberId: String, date: MenuDay, macro: String, percent: Double)

    /// Whom the warning is about, when it is about one member.
    var memberId: String? {
        switch self {
        case let .targetsChanged(id), let .low(id, _, _, _): id
        default: nil
        }
    }
}

/// "Contém leite: atenção à intolerância à lactose de Guilherme" and the diet conflicts, per member (RN-ALI-RESTRICAO-006).
public enum Conflict: Equatable, Sendable {
    case allergen(allergen: String, sources: [String], restriction: String?, memberId: String)
    case diet(diet: String, memberId: String)
}

public enum MenuRules {
    /// Monday of the week of a date (RN-ALI-CARDAPIO-001: Monday to Sunday).
    public static func mondayOf(_ d: MenuDay) -> MenuDay { d.adding(days: 1 - d.isoWeekday) }

    public static func weekDays(_ weekStart: MenuDay) -> [MenuDay] { (0..<7).map { weekStart.adding(days: $0) } }

    public static func weekPosition(_ weekStart: MenuDay, today: MenuDay) -> WeekPosition {
        let diff = mondayOf(today).days(until: weekStart) / 7
        switch diff {
        case 0: return .current
        case 1: return .next
        case -1: return .past
        case let d where d > 1: return .later
        default: return .earlier
        }
    }

    public static func isPastWeek(_ weekStart: MenuDay, today: MenuDay) -> Bool { weekStart.adding(days: 6) < today }

    /// Meals of the menu's day plan (RN-ALI-CARDAPIO-003).
    public static func plannedMeals(_ menu: WeeklyMenu?) -> [Meal] {
        Meal.allCases.filter { $0 != .lateSnack || menu?.includeLateSnack == true || menu?.meals.contains { $0.meal == .lateSnack } == true }
    }

    public static func mealsOf(_ menu: WeeklyMenu?, _ date: MenuDay) -> [MenuMeal] {
        (menu?.meals ?? []).filter { $0.date == date }.sorted { $0.meal < $1.meal }
    }

    /// The meals of the day plan without a dish (RN-ALI-CARDAPIO-024).
    public static func emptyMeals(_ menu: WeeklyMenu?, _ date: MenuDay) -> [Meal] {
        let there = mealsOf(menu, date).map(\.meal)
        return plannedMeals(menu).filter { !there.contains($0) }
    }

    public static func servingOf(_ meal: MenuMeal, _ memberId: String) -> Double { meal.servings.first { $0.memberId == memberId }?.servings ?? 1 }

    public static func parseWarning(_ code: String) -> MenuWarning? {
        if code == "no-targets" { return .noTargets }
        if code == "repeated-recipes" { return .repeatedRecipes }
        if code.hasPrefix("targets-changed:") {
            let memberId = String(code.dropFirst("targets-changed:".count))
            return memberId.isEmpty ? nil : .targetsChanged(memberId: memberId)
        }
        if code.hasPrefix("no-recipes:") { return Meal(rawValue: String(code.dropFirst("no-recipes:".count))).map { .noRecipes($0) } }
        if code.hasPrefix("empty-meal:") {
            let parts = code.split(separator: ":", omittingEmptySubsequences: false).map(String.init)
            guard parts.count == 3, let date = MenuDay(iso: parts[1]), let meal = Meal(rawValue: parts[2]) else { return nil }
            return .emptyMeal(date, meal)
        }
        if code.hasPrefix("restrictions:") {
            return .restrictions(code.dropFirst("restrictions:".count).split(separator: ",").map(String.init).filter { !$0.isEmpty })
        }
        if code.hasPrefix("coverage:") {
            let parts = code.split(separator: ":", omittingEmptySubsequences: false).map(String.init)
            guard parts.count == 5, !parts[1].isEmpty, let date = MenuDay(iso: parts[2]), let percent = Double(parts[4]),
                  ["kcal", "protein", "carbs", "fat"].contains(parts[3]) else { return nil }
            return .low(memberId: parts[1], date: date, macro: parts[3], percent: percent)
        }
        return nil
    }

    /// RN-ALI-CARDAPIO-005: a macro is met between 90% and 110%.
    public static func isMet(_ percent: Double) -> Bool { (90...110).contains(percent) }

    /// Servings move in steps of 0.25 between 0.5 and 3 (RN-ALI-CARDAPIO-004).
    public static let servingMin = 0.5
    /// RN-ALI-CARDAPIO-026: items in a meal.
    public static let mealItemsMax = 10
    public static let servingMax = 3.0

    public static func parseServing(_ text: String) -> Double? {
        guard let n = Double(text.trimmingCharacters(in: .whitespaces).replacingOccurrences(of: ",", with: ".")) else { return nil }
        guard n >= servingMin, n <= servingMax, (n * 4).rounded() / 4 == n else { return nil }
        return n
    }

    /// An amount typed by hand has no limit of its own, only what the service stores (RN-ALI-CARDAPIO-018).
    public static let amountMax = 10_000.0
    /// The same for an item of a meal, in its measure (UpdateMenuMeal.v1).
    public static let itemQuantityMax = 9_999.0

    public static func parseAmount(_ text: String, portuguese: Bool = false) -> Double? {
        guard let n = Double(TypedNumber.normalized(text, portuguese: portuguese)), n >= 0, n <= amountMax else { return nil }
        return (n * 100).rounded() / 100
    }

    public static func conflicts(_ recipe: RecipeInfo?, _ restrictions: [MemberRestrictions],
                                 restrictionOf: (_ allergen: String, _ restrictions: [String]) -> String?) -> [Conflict] {
        guard let recipe else { return [] }
        return restrictions.flatMap { r -> [Conflict] in
            recipe.allergens.filter { r.excludedAllergens.contains($0) }.map {
                .allergen(allergen: $0, sources: recipe.allergenSources[$0] ?? [], restriction: restrictionOf($0, r.restrictions), memberId: r.memberId)
            } + (r.diet.flatMap { recipe.notForDiets.contains($0) ? [.diet(diet: $0, memberId: r.memberId)] : nil } ?? [])
        }
    }
}

/// A step of the menu's first-use guide (QRY-GetMenuSetupGuide, RN-ALI-CARDAPIO-014), in the guide's order.
public struct MenuGuideStep: Equatable, Sendable {
    public enum Kind: String, Sendable, CaseIterable { case targets, breakfast, lunchDinner = "lunch_dinner", snack }
    public let step: Kind
    public let done: Bool
    /// Adults with a target (targets) or eligible recipes of the meal.
    public let count: Int
    public let required: Int
    /// targets: the first adult without a target, which the action opens.
    public let memberId: String?
    public init(_ step: Kind, done: Bool, count: Int, required: Int, memberId: String? = nil) {
        self.step = step; self.done = done; self.count = count; self.required = required; self.memberId = memberId
    }
}

/// Shown to an adult while the family never generated nor duplicated a menu and the member did not dismiss it.
public struct MenuGuide: Equatable, Sendable {
    public let visible: Bool
    public let steps: [MenuGuideStep]
    public init(visible: Bool, steps: [MenuGuideStep]) { self.visible = visible; self.steps = steps }
}
