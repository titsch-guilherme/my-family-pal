import Foundation
import MFPFeatureMenu

// Fake MenuGateway (Mock variant, captures and tests), the web's `fake-menu-gateway.ts` and the Android `FakeMenuGateway`
// in Swift: the example family of the prototype Cardapio (Guilherme, Marina and Lia; "today" Saturday 12 December 2026),
// the approved week of 7 to 13 December, the past weeks and an empty next week. Generating plans the week from the
// family's recipes, as a draft, with the coverage warnings of the prototype's `avisos` state; the commands follow the
// service's rules (DEC-104).

/// `firstMenu`: the family that never planned a menu, with the guide's example (prototype Cardapio, `guia`).
/// `flexible`: the bread, the rice and the chicken are flexible, as in the prototype's `semanaFlexivel` (RF-ALI-CARDAPIO-014).
/// `several`: the same week with a lunch of four foods, as in `semanaVarios` (RF-ALI-CARDAPIO-021).
/// `planning`: the recipes of the prototype's step by step and the menu of the week before.
public enum FakeMenuPersona: Sendable { case adult, dependent, emptyFamily, firstMenu, flexible, several, planning, unreadMember }

// The guide's example (prototype Cardapio, `guia`): Guilherme has a target and Marina not; 1 breakfast recipe, 3 for
// lunch and dinner and none for a snack.
private let firstMenuRecipes: Set<String> = ["receita-pao-com-ovos-mexidos", "receita-frango-ao-curry-com-arroz", "receita-arroz-com-frango-grelhado", "receita-salada-de-grao-de-bico"]

public let fakeMenuToday = MenuDay(2026, 12, 12)
private let family = "familia-exemplo"

public let fakeMenuMembers = [
    Member("guilherme", "Guilherme", dependent: false),
    Member("marina", "Marina", dependent: false),
    Member("lia", "Lia", dependent: true),
]

/// A recipe, or with `serving` a food marked for the menu (RF-ALI-ALIMENTO-019).
public struct FakeMenuRecipe: Equatable, Sendable {
    public let recipeId: String, name: String, meals: [Meal], kcal: Double, protein: Double, carbs: Double, fat: Double
    public let allergens: [String], notForDiets: [String], allergenSources: [String: [String]], serving: FoodServing?
    var macros: Macros { Macros(kcal, protein, carbs, fat) }
    public init(_ recipeId: String, _ name: String, _ meals: [Meal], _ kcal: Double, _ protein: Double, _ carbs: Double, _ fat: Double,
         allergens: [String] = [], notForDiets: [String] = [], allergenSources: [String: [String]] = [:],
                serving: FoodServing? = nil) {
        self.serving = serving
        self.recipeId = recipeId; self.name = name; self.meals = meals; self.kcal = kcal; self.protein = protein; self.carbs = carbs; self.fat = fat
        self.allergens = allergens; self.notForDiets = notForDiets; self.allergenSources = allergenSources
    }
}

private let meat = ["vegetarian", "vegan"]

public let fakeMenuRecipes = [
    FakeMenuRecipe("receita-pao-com-ovos-mexidos", "Pão com ovos mexidos", [.breakfast], 380, 28, 43, 11, allergens: ["egg", "wheat", "gluten-cereals"]),
    FakeMenuRecipe("receita-frango-ao-curry-com-arroz", "Frango ao curry com arroz", [.lunch, .dinner], 620, 43, 65, 21, allergens: ["milk"], notForDiets: meat,
                   allergenSources: ["milk": ["creme de leite"]]),
    FakeMenuRecipe("receita-iogurte-com-granola", "Iogurte com granola", [.afternoonSnack], 234.3, 12, 32, 6, allergens: ["milk", "gluten-cereals"],
                   allergenSources: ["milk": ["iogurte natural"]]),
    FakeMenuRecipe("receita-omelete-de-legumes", "Omelete de legumes", [.breakfast, .dinner], 410, 36, 15, 23, allergens: ["egg"]),
    FakeMenuRecipe("receita-arroz-com-frango-grelhado", "Arroz com frango grelhado", [.lunch, .dinner], 620, 39, 62, 24, notForDiets: meat),
    FakeMenuRecipe("receita-sopa-de-legumes-com-frango", "Sopa de legumes com frango", [.dinner], 350, 28, 32, 11, notForDiets: meat),
    FakeMenuRecipe("receita-salada-de-grao-de-bico", "Salada de grão-de-bico", [.lunch, .dinner], 350, 16, 44, 12),
    FakeMenuRecipe("receita-mamao-com-aveia", "Mamão com aveia", [.breakfast, .afternoonSnack], 210, 7, 38, 4, allergens: ["gluten-cereals"]),
]

/// The swap of the prototype's `trocarNaoLida`, only for the persona whose restrictions of Lia cannot be read.
private let strogonoff = FakeMenuRecipe("receita-strogonoff-leve-de-frango", "Strogonoff leve de frango", [.lunch, .dinner], 520, 38, 48, 19, allergens: ["milk"],
                                        allergenSources: ["milk": ["creme de leite"]])

public let fakeMenuRestrictions: [String: MemberRestrictions] = [
    "guilherme": MemberRestrictions("guilherme", diet: nil, restrictions: ["lactose-intolerance", "allergy-peanut"], excludedAllergens: ["milk", "peanut"]),
    "marina": MemberRestrictions("marina", diet: "vegetarian", restrictions: [], excludedAllergens: []),
    "lia": MemberRestrictions("lia", diet: nil, restrictions: ["allergy-peanut"], excludedAllergens: ["peanut"]),
]

/// A food the family marked for a meal of the menu (RF-ALI-ALIMENTO-019).
public let fakeMenuFood = RecipeInfo(recipeId: "alimento-pao-de-queijo-da-vo", name: "Pão de queijo da vó", meals: [.breakfast], allergens: ["milk"],
                                     notForDiets: [], allergenSources: [:])

public func fakeMeal(_ date: MenuDay, _ meal: Meal, _ recipeId: String, _ servings: [Double]) -> MenuMeal {
    fakeMeal(date, meal, (fakeMenuRecipes + fakePlanRecipes).first { $0.recipeId == recipeId }!, servings)
}

func fakeMeal(_ date: MenuDay, _ meal: Meal, _ r: FakeMenuRecipe, _ servings: [Double]) -> MenuMeal {
    MenuMeal(date: date, meal: meal, recipeId: r.recipeId, recipeName: r.name,
             servings: zip(fakeMenuMembers, servings).map { MenuServing($0.memberId, $1) }, perServing: r.macros, serving: r.serving)
}

/// The family's usual day (prototype Cardapio, state `semana`).
private func usualDay(_ date: MenuDay) -> [MenuMeal] {
    [fakeMeal(date, .breakfast, "receita-pao-com-ovos-mexidos", [2, 1, 1]),
     fakeMeal(date, .lunch, "receita-frango-ao-curry-com-arroz", [1, 1, 1]),
     fakeMeal(date, .afternoonSnack, "receita-iogurte-com-granola", [1.5, 1.75, 1]),
     fakeMeal(date, .dinner, "receita-omelete-de-legumes", [1, 1, 1])]
}

private func coverageOf(_ weekStart: MenuDay) -> [Coverage] {
    MenuRules.weekDays(weekStart).flatMap { d in
        [Coverage("guilherme", d, kcal: 97, protein: 89, carbs: 79, fat: 127), Coverage("marina", d, kcal: 101, protein: 95, carbs: 82, fat: 127)]
    }
}

private func week(_ weekStart: MenuDay, _ menuId: String, mealCount: Int = 28) -> WeeklyMenu {
    let days = MenuRules.weekDays(weekStart)
    let meals = weekStart == MenuDay(2026, 12, 7)
        ? days.prefix(6).flatMap(usualDay) + [fakeMeal(days[6], .lunch, "receita-arroz-com-frango-grelhado", [1.5, 1, 1])]
        : days.flatMap(usualDay)
    return WeeklyMenu(menuId: menuId, weekStart: weekStart, status: .approved, meals: Array(meals.prefix(mealCount)), coverage: coverageOf(weekStart))
}

/// The service's rule in small (DEC-104 items 2 and 5): per day and meal, the least used recipe compatible with every
/// member's restrictions, then the name; none leaves the meal empty.
private func planWeek(_ recipes: [FakeMenuRecipe], _ days: [MenuDay], lateSnack: Bool) -> ([MenuMeal], [String]) {
    let excluded = Set(fakeMenuRestrictions.values.flatMap(\.excludedAllergens))
    let diets = Set(fakeMenuRestrictions.values.compactMap(\.diet))
    var limiting: [(key: String, count: Int)] = []
    func count(_ key: String) {
        if let i = limiting.firstIndex(where: { $0.key == key }) { limiting[i].count += 1 } else { limiting.append((key, 1)) }
    }
    let eligible = recipes.filter { r in
        let allergens = r.allergens.filter(excluded.contains)
        let notFor = r.notForDiets.filter(diets.contains)
        allergens.forEach { count("allergen:\($0)") }
        notFor.forEach { count("diet:\($0)") }
        return allergens.isEmpty && notFor.isEmpty
    }
    var uses: [String: Int] = [:]
    var meals: [MenuMeal] = []
    var warnings: [String] = []
    func warn(_ w: String) { if !warnings.contains(w) { warnings.append(w) } }
    let slots: [Meal] = [.breakfast, .lunch, .afternoonSnack, .dinner] + (lateSnack ? [.lateSnack] : [])
    for date in days {
        for meal in slots {
            let options = eligible.filter { $0.meals.contains(meal) || (meal == .lateSnack && $0.meals.contains(.afternoonSnack)) }
            guard let pick = options.sorted(by: { a, b in
                let ua = uses[a.recipeId] ?? 0, ub = uses[b.recipeId] ?? 0
                return ua != ub ? ua < ub : a.name < b.name
            }).first else {
                warn("no-recipes:\(meal.rawValue)")
                continue
            }
            let used = (uses[pick.recipeId] ?? 0) + 1
            uses[pick.recipeId] = used
            if used > 2 { warn("repeated-recipes") }
            meals.append(fakeMeal(date, meal, pick, [meal == .breakfast ? 2 : 1, meal == .afternoonSnack ? 1.75 : 1, 1]))
        }
    }
    if !warnings.isEmpty, !limiting.isEmpty {
        // A stable sort by count, keeping the order of discovery among ties (as Kotlin's sortedByDescending).
        let top = limiting.enumerated().sorted { $0.element.count != $1.element.count ? $0.element.count > $1.element.count : $0.offset < $1.offset }
        warn("restrictions:" + top.prefix(3).map(\.element.key).joined(separator: ","))
    }
    return (meals, warnings)
}

private func currentWeek(_ persona: FakeMenuPersona) -> WeeklyMenu {
    let usual = week(MenuDay(2026, 12, 7), "cardapio-2026-12-07")
    return switch persona {
    case .flexible: flexibleWeek(usual)
    case .several: severalWeek(usual)
    case .planning: planningWeek(usual)
    default: usual
    }
}

public struct FakeMenuState: Sendable {
    public let persona: FakeMenuPersona
    public var recipes: [FakeMenuRecipe]
    /// Foods marked for the menu, each with its default measure.
    public var foods: [FakeMenuRecipe] = []
    public var menus: [MenuDay: WeeklyMenu]
    public var seq = 0
    /// Adults with a macro target (the guide's first step).
    public var withTargets: Set<String>
    /// A menu was discarded: the guide does not come back (RN-ALI-CARDAPIO-025).
    public var hadMenu = false
    /// Members who dismissed the guide; the empty family's screens are the week without a menu (`vazio`).
    public var guideDismissed: Set<String>
    /// Warning codes each member closed, by menu; any change to the menu brings them back (RN-ALI-CARDAPIO-015).
    public var dismissedWarnings: [String: Set<String>] = [:]
    /// The family's shopping list, and as it was before the last removal or clearing, which "Desfazer" brings back.
    public var shopping: ShoppingList
    public var shoppingBefore: ShoppingList?
    /// When set, every call fails with it (load error states).
    public var failWith: MenuError?
    /// The weeks whose menu fails to load.
    public var failWeeks: Set<MenuDay> = []
    /// When set, only the calculation of a day fails (the step by step without a connection).
    public var failPreviewWith: MenuError?
    /// When set, only the details of a dish fail (its allergens by ingredient).
    public var failDetailsWith: MenuError?
    /// Only the reading of the members fails: the context comes without them, as from the real gateway (DIV-2583).
    public var failMembers = false
    /// What each member has in the other meals of a day, where the prototype has its own numbers.
    public var restOfDay: [String: Macros] = [:]
    /// Members whose restrictions fail to load.
    public var failRestrictionsOf: Set<String> = []
    /// While on, the restrictions are still loading.
    public var holdRestrictions = false
    /// The service is still calculating: the preview does not answer.
    public var holdPreview = false
    /// The list of dishes is from before the restrictions were set: it warns of nothing.
    public var staleDishes = false

    public init(_ persona: FakeMenuPersona = .adult) {
        self.persona = persona
        recipes = switch persona {
        case .emptyFamily: []
        case .planning: fakePlanRecipes
        case .firstMenu: fakeMenuRecipes.filter { firstMenuRecipes.contains($0.recipeId) }
        case .unreadMember: fakeMenuRecipes + [strogonoff] + fakePlanRecipes.filter { $0.recipeId == "receita-sopa-de-lentilha" }
        default: fakeMenuRecipes
        }
        shopping = persona == .emptyFamily || persona == .firstMenu ? ShoppingList() : fakeShoppingList
        withTargets = persona == .firstMenu ? ["guilherme"] : ["guilherme", "marina"]
        guideDismissed = persona == .emptyFamily ? ["guilherme"] : []
        failRestrictionsOf = persona == .unreadMember ? ["lia"] : []
        menus = persona == .emptyFamily || persona == .firstMenu ? [:] : Dictionary(uniqueKeysWithValues: [
            week(MenuDay(2026, 11, 16), "cardapio-2026-11-16", mealCount: 26),
            week(MenuDay(2026, 11, 23), "cardapio-2026-11-23"),
            week(MenuDay(2026, 11, 30), "cardapio-2026-11-30"),
            currentWeek(persona),
        ].map { ($0.weekStart, $0) })
    }
}

public actor FakeMenuGateway: MenuGateway {
    public internal(set) var state: FakeMenuState
    let today = fakeMenuToday

    public init(_ state: FakeMenuState = FakeMenuState()) { self.state = state }

    /// Changes the state between steps of a test.
    public func edit(_ change: @Sendable (inout FakeMenuState) -> Void) { change(&state) }

    private func isPast(_ weekStart: MenuDay) -> Bool { weekStart.adding(days: 6) < today.adding(days: -1) }

    func refuse(_ code: String) -> MenuError {
        switch code {
        case "adult-required": MenuError(.forbidden, code)
        case "menu-not-found", "meal-not-found", "recipe-not-found", "shopping-item-not-found": MenuError(.notFound, code)
        case "menu-exists", "already-approved", "day-already-empty": MenuError(.conflict, code)
        default: MenuError(.validation, code)
        }
    }

    func check() throws { if let e = state.failWith { throw e } }
    func adult() throws { if state.persona == .dependent { throw refuse("adult-required") } }

    func find(_ menuId: String) throws -> WeeklyMenu {
        guard let menu = state.menus.values.first(where: { $0.menuId == menuId }) else { throw refuse("menu-not-found") }
        if isPast(menu.weekStart) { throw refuse("past-week") }
        return menu
    }

    func save(_ menu: WeeklyMenu, meals: [MenuMeal]? = nil) {
        var m = menu
        m.meals = (meals ?? menu.meals).sorted { $0.date != $1.date ? $0.date < $1.date : $0.meal < $1.meal }
        state.menus[m.weekStart] = m
        state.dismissedWarnings = state.dismissedWarnings.filter { !$0.key.hasPrefix("\(m.menuId):") }
    }

    private var me: String { state.persona == .dependent ? "lia" : "guilherme" }

    /// Of each day; with `restOfDay`, the lunch and that.
    func totals(_ meals: [MenuMeal]) -> [DayTotal] {
        state.restOfDay.isEmpty ? fakeTotals(meals) : meals.filter { $0.meal == .lunch }.flatMap { lunch in
            state.restOfDay.map { id, rest in DayTotal(id, lunch.date, sumOf([rest, lunch.values(lunch.portion(id))])) }
        }
    }

    private func same(_ a: MenuMeal, _ b: Slot) -> Bool { a.date == b.date && a.meal == b.meal }

    public func context() async throws -> MenuContext? {
        try check()
        let dependent = state.persona == .dependent
        return MenuContext(familyId: family, memberId: dependent ? "lia" : "guilherme", canEdit: !dependent, members: state.failMembers ? [] : fakeMenuMembers)
    }

    public func weeklyMenu(familyId: String, weekStart: MenuDay) async throws -> WeeklyMenu? {
        try check()
        if state.failWeeks.contains(MenuRules.mondayOf(weekStart)) { throw MenuError(.network) }
        guard var menu = state.menus[MenuRules.mondayOf(weekStart)] else { return nil }
        menu.dayTotals = totals(menu.meals)
        if state.persona == .dependent {
            menu.dayTotals.removeAll { $0.memberId != me }
            menu.coverage = []
            menu.warnings = menu.warnings.filter { !$0.hasPrefix("coverage:") }
        }
        let dismissed = state.dismissedWarnings["\(menu.menuId):\(me)"] ?? []
        menu.warnings = menu.warnings.filter { !dismissed.contains($0) }
        return menu
    }

    public func generateMenu(familyId: String, weekStart: MenuDay, replaceExisting: Bool, includeLateSnack: Bool, choices: [MealChoice]?) async throws -> [String] {
        try check()
        try adult()
        if isPast(weekStart) { throw refuse("past-week") }
        if state.recipes.isEmpty, state.foods.isEmpty { throw refuse("no-recipes") }
        if state.menus[weekStart] != nil && !replaceExisting { throw refuse("menu-exists") }
        if let choices, choices.contains(where: { !gone($0).isEmpty }) { throw refuse("recipe-not-found") }
        let (meals, warnings) = choices.map { planned(weekStart, $0, lateSnack: includeLateSnack) }
            ?? planWeek(state.recipes + state.foods, MenuRules.weekDays(weekStart), lateSnack: includeLateSnack)
        let low: [String] = choices != nil ? [] : [(1, 82), (3, 85), (5, 88)].map { "coverage:marina:\(weekStart.adding(days: $0.0).iso):protein:\($0.1)" }
        state.seq += 1
        let menu = WeeklyMenu(menuId: "cardapio-gerado-\(state.seq)", weekStart: weekStart, status: .draft, includeLateSnack: includeLateSnack,
                              meals: meals, coverage: coverageOf(weekStart), warnings: warnings + low)
        save(menu)
        return menu.warnings
    }

    public func updateMeal(familyId: String, menuId: String, change: MealChange) async throws {
        try check()
        try adult()
        let menu = try find(menuId)
        save(menu, meals: try changed(menu, change))
    }

    public func approveMenu(familyId: String, menuId: String) async throws {
        try check()
        try adult()
        var menu = try find(menuId)
        if menu.status == .approved { throw refuse("already-approved") }
        menu.status = .approved
        menu.warnings.removeAll { $0.hasPrefix("targets-changed:") }  // the approved menu keeps its targets (RN-ALI-MACRO-009)
        save(menu)
    }

    public func duplicateMeal(familyId: String, menuId: String, from: Slot, to: [Slot]) async throws {
        try check()
        try adult()
        let menu = try find(menuId)
        guard let source = menu.meals.first(where: { same($0, from) }) else { throw refuse("meal-not-found") }
        let copies = to.map { t -> MenuMeal in var c = source; c.date = t.date; c.meal = t.meal; return c }
        save(menu, meals: menu.meals.filter { m in !to.contains { same(m, $0) } } + copies)
    }

    public func duplicateWeek(familyId: String, sourceWeekStart: MenuDay, targetWeekStart: MenuDay, replaceExisting: Bool) async throws {
        try check()
        try adult()
        if isPast(targetWeekStart) { throw refuse("past-week") }
        guard let source = state.menus[sourceWeekStart] else { throw refuse("menu-not-found") }
        if state.menus[targetWeekStart] != nil && !replaceExisting { throw refuse("menu-exists") }
        let offset = sourceWeekStart.days(until: targetWeekStart)
        state.seq += 1
        save(WeeklyMenu(menuId: "cardapio-copia-\(state.seq)", weekStart: targetWeekStart, status: .draft, includeLateSnack: source.includeLateSnack,
                        meals: source.meals.map { var m = $0; m.date = m.date.adding(days: offset); return m }, coverage: coverageOf(targetWeekStart)))
    }

    public func recipe(familyId: String, recipeId: String) async throws -> RecipeInfo {
        try check()
        if let e = state.failDetailsWith { throw e }
        guard let r = state.recipes.first(where: { $0.recipeId == recipeId }) else { throw refuse("recipe-not-found") }
        return RecipeInfo(recipeId: r.recipeId, name: r.name, meals: r.meals, allergens: r.allergens, notForDiets: r.notForDiets, allergenSources: r.allergenSources)
    }

    public func food(familyId: String, foodId: String) async throws -> RecipeInfo {
        try check()
        if let e = state.failDetailsWith { throw e }
        if let f = (state.foods + fakePlateFoods).first(where: { $0.recipeId == foodId }) {
            return RecipeInfo(recipeId: f.recipeId, name: f.name, meals: f.meals, allergens: f.allergens, notForDiets: f.notForDiets, allergenSources: [:])
        }
        guard foodId == fakeMenuFood.recipeId else { throw refuse("food-not-found") }
        return fakeMenuFood
    }

    public func restrictions(familyId: String, memberId: String) async throws -> MemberRestrictions? {
        try check()
        while state.holdRestrictions { try await Task.sleep(for: .milliseconds(1)) }
        if state.failRestrictionsOf.contains(memberId) { throw MenuError(.network) }
        return fakeMenuRestrictions[memberId] ?? MemberRestrictions(memberId, diet: nil, restrictions: [], excludedAllergens: [])
    }

    /// RN-ALI-CARDAPIO-014, as the service reads it (servico-alimentacao, menu-queries.ts).
    public func setupGuide(familyId: String) async throws -> MenuGuide {
        try check()
        let me = state.persona == .dependent ? "lia" : "guilherme"
        let adults = fakeMenuMembers.filter { !$0.dependent }.map(\.memberId)
        let withTargets = adults.filter { state.withTargets.contains($0) }.count
        func recipeStep(_ kind: MenuGuideStep.Kind, _ meals: Set<Meal>, _ required: Int) -> MenuGuideStep {
            let count = state.recipes.filter { r in r.meals.contains { meals.contains($0) } }.count
            return MenuGuideStep(kind, done: count >= required, count: count, required: required)
        }
        let steps = [
            MenuGuideStep(.targets, done: withTargets == adults.count, count: withTargets, required: adults.count,
                          memberId: adults.first { !state.withTargets.contains($0) }),
            recipeStep(.breakfast, [.breakfast], 2),
            recipeStep(.lunchDinner, [.lunch, .dinner], 3),
            recipeStep(.snack, [.afternoonSnack, .lateSnack], 2),
        ]
        return MenuGuide(visible: me != "lia" && state.menus.isEmpty && !state.hadMenu && !state.guideDismissed.contains(me), steps: steps)
    }

    public func dismissSetupGuide(familyId: String) async throws {
        try check()
        try adult()
        state.guideDismissed.insert("guilherme")
    }

    /// Only for the member who closes them; a dependent closes the warnings they see (CMD-DismissMenuWarnings).
    public func dismissWarnings(familyId: String, menuId: String, codes: [String]) async throws {
        try check()
        _ = try find(menuId)
        state.dismissedWarnings["\(menuId):\(me)", default: []].formUnion(codes)
    }
}
