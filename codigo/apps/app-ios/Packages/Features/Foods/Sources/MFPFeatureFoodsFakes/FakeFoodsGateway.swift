import Foundation
import MFPCommon
import MFPFeatureFoods

/// Who uses the fake: the adult Guilherme, the dependent Lia, or an adult whose family has no foods yet.
/// `planning`: who is picking foods for the menu; `unreadMembers`: the list of members could not be read.
public enum FakePersona: Sendable { case adult, dependent, emptyFamily, planning, unreadMembers }

/// Mutable state of the fake (the same example family as the web-app and Android fakes: Guilherme, Marina and Lia).
/// Tests read and change it through `FakeFoodsGateway.update`.
public struct FakeFoodsState: Sendable {
    public static let family = "familia-guilherme"
    public static let memberNames = ["guilherme": "Guilherme", "marina": "Marina", "lia": "Lia"]
    public static let members = [FamilyMember("guilherme", "Guilherme", dependent: false), FamilyMember("marina", "Marina", dependent: false),
                                 FamilyMember("lia", "Lia", dependent: true)]

    public var context: FoodsContext?
    public var base: [FakeFood] = FakeFoodsData.baseFoods
    public var family: [FakeFood]
    /// Base foods of the diary's example data, found only by text.
    public var extra: [FakeFood] = FakeFoodsData.diaryFoods
    /// Family recipes that use a food, by food id: a food in use cannot be deleted (RF-ALI-ALIMENTO-007 C02).
    public var recipesUsing: [String: [String]] = ["alimento-pao-de-queijo-da-vo": ["Café colonial de domingo"]]
    /// Meals where the generated menu may use a food, by food id, base ones included (RF-ALI-ALIMENTO-019).
    public var menuMeals: [String: [Meal]] = ["alimento-pao-de-queijo-da-vo": [.breakfast, .afternoonSnack, .lateSnack]]
    public var nextId = 1
    /// How long the diary read waits, for the tests of what the screen does while the day is read again.
    public var diaryDelay: Duration = .zero
    /// No ingredient of the recipes was marked as flexible (prototype AdicionarAlimento `receita`).
    public var nothingFlexible = false
    /// Time the favorites take to answer.
    public var favoritesDelay: Duration = .zero

    // Diary, targets, restrictions and the approved menu of the example family.
    public var today: DiaryDay = FakeFoodsData.today
    public var entries: [FakeEntry] = FakeFoodsData.entries
    public var targets: [String: FakeTargets] = FakeFoodsData.targets
    /// RF-ALI-MACRO-013, as the prototype MetaNutricional `diaADia`.
    public var dailyFoods: [String: [DailyFood]] = ["guilherme": [
        DailyFood(food: FoodIngredient(foodId: "alimento-cafe-com-leite", measureId: "medida-xicara", name: "Café com leite", measureName: "xícara", quantity: 1,
                                       values: Macros(72.7, 1.8, 12.9, 1.7), baseAmount: 210), composite: true),
        DailyFood(food: FoodIngredient(foodId: "alimento-whey-protein", measureId: "gram", name: "Whey protein", measureName: "gram", quantity: 30,
                                       values: Macros(117.9, 24, 2.4, 1.2), baseAmount: 30), composite: false),
    ]]
    public var restrictions: [String: DietaryRestrictions] = FakeFoodsData.restrictions
    /// What the health area knows of each member (weights, weight goal, profile), for the suggested target.
    public var health: [String: FakeHealth] = FakeFoodsData.health
    public var favorites: [String: [QuickItem]] = FakeFoodsData.favorites
    /// Approved menu per member and date (future days show it as planned).
    public var planned: [String: [DiaryDay: [PlannedMeal]]] = [
        "guilherme": [FakeFoodsData.today: FakeFoodsData.plannedToday, FakeFoodsData.today.adding(days: 1): FakeFoodsData.plannedTomorrow],
        "lia": [FakeFoodsData.today: FakeFoodsData.plannedTodayLia],
    ]
    public var recipes: [FakeRecipe] = FakeFoodsData.recipes
    /// The family uses the late-night snack in the menu (RN-ALI-CARDAPIO-003).
    public var lateSnack = false

    public init(persona: FakePersona = .adult) {
        let dependent = persona == .dependent
        context = FoodsContext(familyId: Self.family, memberId: dependent ? "lia" : "guilherme", canEdit: !dependent, memberNames: Self.memberNames,
                               members: persona == .unreadMembers ? [] : dependent ? Self.members.filter { $0.memberId == "lia" } : Self.members,
                               membersKnown: persona != .unreadMembers)
        family = persona == .emptyFamily ? [] : FakeFoodsData.familyFoods
        if persona == .planning {
            base = FakeFoodsData.planning(base); extra = FakeFoodsData.planning(extra); entries = FakeFoodsData.planningRecents
        }
    }

    /// Marina past her target (prototype Diario, state `acima`): lunch out, pizza, juice and ice cream.
    public mutating func aboveTarget() { entries += FakeFoodsData.aboveTargetEntries }

    /// Only the breakfast is logged, and the menu has a lunch with flexible ingredients (RF-ALI-DIARIO-019 C01).
    public mutating func beforeLunch() {
        entries.removeAll { $0.memberId == "guilherme" && $0.date == FakeFoodsData.today && $0.entry.meal != .breakfast }
        planned["guilherme", default: [:]][FakeFoodsData.today, default: []].insert(FakeFoodsData.plannedLunch, at: 0)
    }
}

/// Page size of QRY-SearchFoods in the service (`queries.ts`).
public let searchPageSize = 25

private func normalize(_ text: String) -> String {
    text.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "pt_BR")).lowercased()
        .split(whereSeparator: \.isWhitespace).joined(separator: " ")
}
private func round1(_ n: Double) -> Double { (n * 10).rounded() / 10 }
private func round2(_ n: Double) -> Double { (n * 100).rounded() / 100 }
private func round10(_ n: Double) -> Double { (n / 10).rounded() * 10 }
private func scale(_ m: Macros, _ k: Double) -> Macros { Macros(round1(m.kcal * k), round1(m.proteinG * k), round1(m.carbsG * k), round1(m.fatG * k)) }
private func sum(_ items: [DiaryEntry]) -> Macros { scale(items.reduce(Macros.zero) { $0 + $1.values }, 1) }

private let sharesWithout: [Meal: Int] = [.breakfast: 25, .lunch: 35, .afternoonSnack: 10, .dinner: 30, .lateSnack: 0]
private let sharesWith: [Meal: Int] = [.breakfast: 25, .lunch: 30, .afternoonSnack: 10, .dinner: 25, .lateSnack: 10]

/// Units the diary records a food in: its own measures, then grams or milliliters (and the other universal ones).
public func recordableMeasures(_ food: FakeFood) -> [Measure] {
    food.measures + NutritionNames.universalMeasures.filter { $0.volume == food.liquid }.map { Measure($0.id, kind: "custom", name: $0.id, baseAmount: $0.baseAmount) }
}

extension FakeFood {
    func summary(_ source: FoodSource) -> FoodSummary {
        let m = measures.first
        let amount = m?.baseAmount ?? 100
        return FoodSummary(foodId: foodId, source: source, name: name, brand: brand, verified: verified, defaultMeasure: m.map { $0.name ?? $0.kind },
                           defaultQuantity: m != nil ? (defaultQuantity ?? 1) : nil, perDefault: FoodRules.scale(per100, amount), baseAmount: amount,
                           liquid: liquid, nutrients: nutrientsPer100.mapValues { ($0 * amount / 100).rounded() })
    }

    func detail(_ source: FoodSource) -> FoodDetail {
        FoodDetail(foodId: foodId, source: source, name: name, brand: brand, liquid: liquid, category: category, per100: per100,
                   nutrientsPer100: nutrientsPer100, measures: measures, defaultMeasureId: measures.first?.measureId, split: FoodRules.calorieSplit(per100),
                   allergens: allergens, notForDiets: notForDiets, verified: verified, barcode: barcode, createdBy: createdBy, createdAt: createdAt,
                   composition: composition, branded: branded)
    }
}

private func refused(_ code: String, _ details: [String] = []) -> FoodsError {
    switch code {
    case "food-not-found", "base-food-not-found", "entry-not-found", "recipe-not-found", "planned-meal-not-found", "targets-not-found":
        FoodsError(.notFound, code)
    case "adult-required", "dependent-own-data-only", "not-a-family-member": FoodsError(.forbidden, code)
    case "already-in-family", "barcode-in-family", "food-in-recipe", "food-in-composite", "composite-cycle": FoodsError(.conflict, code, details: details)
    default: FoodsError(.validation, code)
    }
}

/// In-memory `FoodsGateway` of the Mock variant, the tests and the captures (ADR-0051). It follows servico-alimentacao's
/// rules (search with family first, split, per-100 storage, values frozen at record time, meal ranges, partial
/// nutrients, recents of 30 days) over the prototypes' example data.
public actor FakeFoodsGateway: FoodsGateway {
    public private(set) var state: FakeFoodsState
    /// A failure every call throws while set (network or service down).
    public var failure: FoodsError?
    /// How long logging takes to answer, to see the screen while it sends.
    private let answersAfter: Duration
    private let restrictionsAfter: Duration

    public init(state: FakeFoodsState = FakeFoodsState(), answersAfter: Duration = .zero, restrictionsAfter: Duration = .zero) {
        self.state = state; self.answersAfter = answersAfter; self.restrictionsAfter = restrictionsAfter
    }
    public init(persona: FakePersona) { self.init(state: FakeFoodsState(persona: persona)) }

    /// "Now" of the example data: 12 Dec 2026, 16:10 in São Paulo (the web-app's FAKE_NOW; the meal of the hour is the
    /// afternoon snack).
    public static let now: Date = ISO8601DateFormatter().date(from: "2026-12-12T16:10:00-03:00")!
    public static let timeZone = TimeZone(identifier: "America/Sao_Paulo")!

    public func update(_ change: @Sendable (inout FakeFoodsState) -> Void) { change(&state) }
    public func fail(with error: FoodsError?) { failure = error }
    /// The searches never answer, until the task that asked is cancelled.
    /// Reads of the diary that reached the service, answered or not.
    public private(set) var diaryReads = 0
    /// Searches by barcode that reached the service, answered or not.
    public private(set) var lookups = 0
    private var lookupsHeld = false
    private var heldLookups: [CheckedContinuation<Void, Never>] = []
    /// The searches by barcode wait for `answerLookups`.
    public func holdLookups() { lookupsHeld = true }
    public func answerLookups() {
        lookupsHeld = false
        let waiting = heldLookups
        heldLookups = []
        waiting.forEach { $0.resume() }
    }
    /// The next reads of the restrictions, of a recipe or of a food that fail, by the id asked.
    public private(set) var failing: [String: Int] = [:]
    public func failReads(of id: String, times: Int = .max) { failing[id] = times }
    /// The reads of these ids wait for `answerReads`.
    private var heldIds: Set<String> = []
    private var heldReads: [String: [CheckedContinuation<Void, Never>]] = [:]
    public func holdReads(of id: String) { heldIds.insert(id) }
    /// The next ones go through; those waiting stay.
    public func letReadsPass(of id: String) { heldIds.remove(id) }
    /// How many reads of it are waiting.
    public func waitingReads(of id: String) -> Int { heldReads[id]?.count ?? 0 }
    public func answerReads(of id: String) {
        heldIds.remove(id)
        heldReads.removeValue(forKey: id)?.forEach { $0.resume() }
    }
    private func read(_ id: String) async throws {
        if heldIds.contains(id) { await withCheckedContinuation { heldReads[id, default: []].append($0) } }
        if let left = failing[id], left > 0 {
            failing[id] = left - 1
            throw FoodsError(.network, "offline")
        }
    }
    private var searchHangs = false
    public func setSearchHangs(_ value: Bool) { searchHangs = value; searchWaiting = false }
    /// A search is waiting for the answer that does not come.
    public private(set) var searchWaiting = false

    private func check() throws { if let failure { throw failure } }
    private func newId(_ prefix: String) -> String { defer { state.nextId += 1 }; return "fake-\(prefix)-\(state.nextId)" }
    private func familyFood(_ id: String) -> FakeFood? { state.family.first { $0.foodId == id } }
    private var foods: [FakeFood] { state.family + state.base + state.extra }

    private func edit(_ foodId: String, _ change: (inout FakeFood) -> Void) throws {
        try check()
        guard let i = state.family.firstIndex(where: { $0.foodId == foodId }) else { throw refused("food-not-found") }
        guard state.context?.canEdit == true else { throw refused("adult-required") }
        change(&state.family[i])
        state.family[i].verified = false
    }

    // MARK: Catalog

    public func context() async throws -> FoodsContext? { try check(); return state.context }

    public func searchFoods(familyId: String, text: String?, category: String?, cursor: String?) async throws -> FoodPage {
        if searchHangs { searchWaiting = true; try await Task.sleep(for: .seconds(3600)) }
        try check()
        let needle = text.map(normalize) ?? ""
        if let text, !text.isEmpty, needle.count < 2 { throw refused("search-too-short") }
        func ok(_ f: FakeFood) -> Bool {
            (category == nil || f.category == category) && (needle.isEmpty || normalize(f.name).contains(needle) || (f.brand.map { normalize($0).contains(needle) } ?? false))
        }
        let copied = Set(state.family.compactMap(\.fromBaseFoodId))
        // Same order as the service: family first, then base, each by name without accents.
        let base = needle.isEmpty ? state.base : state.base + state.extra
        let items = state.family.filter(ok).sorted { normalize($0.name) < normalize($1.name) }.map { $0.summary(.family) }
            + base.filter { $0.active && !copied.contains($0.foodId) && ok($0) }.sorted { normalize($0.name) < normalize($1.name) }.map { $0.summary(.base) }
        let offset = cursor.flatMap(Int.init) ?? 0
        let next = offset + searchPageSize
        return FoodPage(items: Array(items.dropFirst(offset).prefix(searchPageSize)), nextCursor: next < items.count ? String(next) : nil)
    }

    public func food(familyId: String, foodId: String) async throws -> FoodDetail {
        try await read(foodId)
        try check()
        let marked = state.menuMeals[foodId] ?? []
        if let f = familyFood(foodId) { var d = f.detail(.family); d.menuMeals = marked; return d }
        guard let b = (state.base + state.extra).first(where: { $0.foodId == foodId }) else { throw refused("food-not-found") }
        var d = b.detail(.base)
        d.menuMeals = marked
        d.inFamily = state.family.contains { $0.fromBaseFoodId == foodId }
        return d
    }

    public func lookupFood(familyId: String, barcode: String) async throws -> BarcodeLookup {
        lookups += 1
        if lookupsHeld { await withCheckedContinuation { heldLookups.append($0) } }
        try check()
        if let f = state.family.first(where: { $0.barcode == barcode }) { return BarcodeLookup(foodId: f.foodId, canCreate: false) }
        if let b = state.base.first(where: { $0.active && $0.barcode == barcode }) { return BarcodeLookup(foodId: b.foodId, canCreate: false) }
        // RF-ALI-ALIMENTO-008: an unknown code leads adults to the form; dependents cannot create (as the service).
        return BarcodeLookup(foodId: nil, canCreate: state.context?.canEdit == true)
    }

    public func createFood(familyId: String, input: FoodInput) async throws -> String {
        try check()
        guard state.context?.canEdit == true else { throw refused("adult-required") }
        if let code = input.barcode, state.family.contains(where: { $0.barcode == code }) { throw refused("barcode-in-family") }
        let serving = input.servingAmount
        let per100 = serving.map { FoodRules.servingToPer100(input.values, serving: $0) } ?? input.values
        let id = newId("food")
        let measures = input.measures.map { Measure(newId("food"), kind: $0.kind, name: $0.name, baseAmount: $0.baseAmount) }
        state.family.append(FakeFood(
            foodId: id, name: input.name, brand: input.brand, barcode: input.barcode, liquid: input.liquid, category: input.category, per100: per100,
            nutrientsPer100: input.nutrients.mapValues { v in serving.map { FoodRules.round2(v * 100 / $0) } ?? v }, measures: measures,
            allergens: input.allergens, notForDiets: input.notForDiets, verified: false, createdBy: state.context?.memberId ?? "guilherme",
            createdAt: "2026-12-08T12:00:00.000Z", fromBaseFoodId: nil, defaultQuantity: nil, active: true))
        return id
    }

    public func addFoodToFamily(familyId: String, baseFoodId: String, defaultMeasure: NewMeasure?) async throws -> String {
        try check()
        guard state.context?.canEdit == true else { throw refused("adult-required") }
        guard var b = (state.base + state.extra).first(where: { $0.foodId == baseFoodId }) else { throw refused("base-food-not-found") }
        if state.family.contains(where: { $0.fromBaseFoodId == baseFoodId }) { throw refused("already-in-family") }
        let picked = defaultMeasure?.measureId.flatMap { mid in b.measures.first { $0.measureId == mid } }
        if let picked {
            b.measures = [picked] + b.measures.filter { $0 != picked }
        } else if let m = defaultMeasure {
            b.measures = [Measure(newId("food"), kind: m.kind, name: m.name, baseAmount: m.baseAmount)] + b.measures
        }
        b.foodId = newId("food")
        b.fromBaseFoodId = baseFoodId
        b.createdBy = state.context?.memberId ?? "guilherme"
        b.createdAt = "2026-12-08T12:00:00.000Z"
        state.family.append(b)
        return b.foodId
    }

    public func updateFood(familyId: String, foodId: String, changes: FoodChanges) async throws {
        try edit(foodId) { f in
            f.name = changes.name ?? f.name
            f.category = changes.category ?? f.category
            f.per100 = changes.values ?? f.per100
            f.nutrientsPer100 = changes.nutrients ?? f.nutrientsPer100
        }
    }

    public func deleteFood(familyId: String, foodId: String) async throws {
        try check()
        guard familyFood(foodId) != nil else { throw refused("food-not-found") }
        guard state.context?.canEdit == true else { throw refused("adult-required") }
        let using = state.recipesUsing[foodId] ?? []
        if !using.isEmpty { throw refused("food-in-recipe", using) }
        let composites = state.family.filter { $0.composition?.ingredients.contains { $0.foodId == foodId } == true }.map(\.name)
        if !composites.isEmpty { throw refused("food-in-composite", composites) }
        state.family.removeAll { $0.foodId == foodId }
    }

    public func addFoodMeasure(familyId: String, foodId: String, measure: NewMeasure) async throws {
        guard measure.baseAmount > 0 else { throw refused("invalid-measure") }
        let id = newId("food")
        try edit(foodId) { $0.measures.append(Measure(id, kind: measure.kind, name: measure.name, baseAmount: measure.baseAmount)) }
    }

    public func setFoodAllergens(familyId: String, foodId: String, allergens: [String], notForDiets: [String]) async throws {
        try edit(foodId) { $0.allergens = allergens; $0.notForDiets = notForDiets }
    }

    /// What a composite food takes from its ingredients (RN-ALI-ALIMENTO-020), per 100 g the same for any number of servings; `servingId` is its default measure's id.
    private func composed(_ food: FakeFood, _ input: CompositeFoodInput, servingId: String) throws -> FakeFood {
        let used = try input.ingredients.map { i in
            guard let f = foods.first(where: { $0.foodId == i.foodId }), let m = recordableMeasures(f).first(where: { $0.measureId == i.measureId }) else { throw refused("food-not-found") }
            return (food: f, ingredient: CompositeRules.ingredient(f.detail(.base), m, i.quantity))
        }
        let ingredients = used.map(\.ingredient)
        guard (1...50).contains(input.servings) else { throw refused("invalid-servings") }
        let serving = CompositeRules.serving(ingredients, servings: input.servings), whole = CompositeRules.serving(ingredients)
        func per100(_ value: Double) -> Double { round2(value * 100 / whole.amount) }
        func united(_ lists: [[String]]) -> [String] { lists.joined().reduce(into: []) { if !$0.contains($1) { $0.append($1) } } }
        var f = food
        f.name = input.name
        f.category = input.category ?? food.category
        f.per100 = Macros(per100(whole.values.kcal), per100(whole.values.proteinG), per100(whole.values.carbsG), per100(whole.values.fatG))
        f.measures = [Measure(servingId, kind: "serving", name: input.servingName.replacing(/^1\s+/, with: ""), baseAmount: serving.amount)] + food.measures.dropFirst()
        f.allergens = united(used.map(\.food.allergens))
        f.notForDiets = united(used.map(\.food.notForDiets))
        f.composition = Composition(servingName: input.servingName, servingAmount: serving.amount, servings: input.servings, ingredients: ingredients)
        return f
    }

    public func createCompositeFood(familyId: String, input: CompositeFoodInput) async throws -> String {
        try check()
        guard state.context?.canEdit == true else { throw refused("adult-required") }
        let empty = FakeFood(foodId: newId("food"), name: input.name, brand: nil, barcode: nil, liquid: false, category: input.category, per100: .zero, nutrientsPer100: [:],
                             measures: [], allergens: [], notForDiets: [], verified: false, createdBy: state.context?.memberId ?? "guilherme",
                             createdAt: "2026-12-08T12:00:00.000Z", fromBaseFoodId: nil, defaultQuantity: nil, active: true)
        let food = try composed(empty, input, servingId: newId("food"))
        state.family.append(food)
        if !input.menuMeals.isEmpty { state.menuMeals[food.foodId] = input.menuMeals }
        return food.foodId
    }

    public func updateCompositeFood(familyId: String, foodId: String, input: CompositeFoodInput) async throws {
        if input.ingredients.contains(where: { $0.foodId == foodId }) { throw refused("composite-cycle") }
        guard let current = familyFood(foodId), let serving = current.measures.first else { throw refused("food-not-found") }
        let changed = try composed(current, input, servingId: serving.measureId)
        try edit(foodId) { $0 = changed }
    }

    /// As the service: a base item already copied to the family answers 409 `already-in-family`.
    public func setFoodMenuMeals(familyId: String, foodId: String, meals: [Meal]) async throws {
        try check()
        guard state.context?.canEdit == true else { throw refused("adult-required") }
        if familyFood(foodId) == nil {
            guard (state.base + state.extra).contains(where: { $0.foodId == foodId }) else { throw refused("food-not-found") }
            if state.family.contains(where: { $0.fromBaseFoodId == foodId }) { throw refused("already-in-family") }
        }
        state.menuMeals[foodId] = Meal.allCases.filter(meals.contains)
    }

    // MARK: Diary

    @discardableResult
    private func access(_ memberId: String, adultOnly: Bool = false) throws -> FoodsContext {
        try check()
        guard let me = state.context else { throw refused("not-a-family-member") }
        if !me.canEdit && adultOnly { throw refused("adult-required") }
        if !me.canEdit && me.memberId != memberId { throw refused("dependent-own-data-only") }
        return me
    }

    private func restrictionsOf(_ memberId: String) -> DietaryRestrictions { state.restrictions[memberId] ?? .none }

    private func warnings(_ e: DiaryEntry, _ memberId: String) -> [String] {
        let r = restrictionsOf(memberId)
        let food = e.kind == .food ? foods.first { $0.foodId == e.sourceId } : nil
        let allergens = food?.allergens ?? state.recipes.first { $0.recipeId == e.sourceId }?.allergens ?? []
        let notFor = food?.notForDiets ?? []
        return allergens.filter(r.excludedAllergens.contains).map { "allergen:\($0)" } + (r.diet.flatMap { notFor.contains($0) ? "diet:\($0)" : nil }.map { [$0] } ?? [])
    }

    private func view(_ e: FakeEntry) -> DiaryEntry { var v = e.entry; v.warnings = warnings(e.entry, e.memberId); return v }
    private func findEntry(_ id: String) throws -> FakeEntry {
        guard let e = state.entries.first(where: { $0.entry.entryId == id }) else { throw refused("entry-not-found") }
        return e
    }
    private func assertNotFuture(_ date: DiaryDay) throws { if date > state.today.adding(days: 1) { throw refused("future-date") } }
    private var recordedAt: String { "\(state.today.iso)T16:10:00-03:00" }

    private func mealSummaries(_ totals: [Meal: Double], target: Double?, estimated: Bool) -> [MealSummary] {
        let shares = state.lateSnack ? sharesWith : sharesWithout
        return Meal.allCases.map { meal in
            let total = round1(totals[meal] ?? 0)
            let share = shares[meal]!
            guard let target, share > 0 else { return MealSummary(meal: meal, totalKcal: total, range: nil, status: nil) }
            let range = KcalRange(round10(target * Double(max(0, share - 5)) / 100), round10(target * Double(share + 5) / 100))
            let status: MealStatus? = estimated ? nil : total < range.minKcal ? .below : total > range.maxKcal ? .above : .within
            return MealSummary(meal: meal, totalKcal: total, range: range, status: status)
        }
    }

    private func entry(_ item: LogItem, member: String, date: DiaryDay, meal: Meal, by: String) throws -> FakeEntry {
        let e: DiaryEntry
        var composite: FoodDetail?, amounts: [IngredientAmount] = []
        switch item {
        case .quick(let values, let name):
            guard values.kcal >= 1, values.kcal <= 5000 else { throw refused("invalid-quick-calories") }
            let n = name?.trimmingCharacters(in: .whitespaces)
            e = DiaryEntry(entryId: newId("entry"), meal: meal, kind: .quick, name: n?.isEmpty == false ? n! : "Calorias rápidas", values: values,
                           recordedBy: by, recordedAt: recordedAt)
        case .recipe(let recipeId, let quantity, let changed):
            amounts = changed
            guard let r = state.recipes.first(where: { $0.recipeId == recipeId }) else { throw refused("recipe-not-found") }
            guard quantity > 0 else { throw refused("invalid-quantity") }
            e = DiaryEntry(entryId: newId("entry"), meal: meal, kind: .recipe, name: r.name, values: scale(r.perServing, quantity), recordedBy: by,
                           recordedAt: recordedAt, sourceId: r.recipeId, quantity: quantity, measureName: "serving")
        case .food(let foodId, let measureId, let quantity, let changed):
            guard let food = foods.first(where: { $0.foodId == foodId }) else { throw refused("food-not-found") }
            composite = food.detail(.family)
            amounts = changed
            let measures = recordableMeasures(food)
            let measure = measureId != nil ? measures.first { $0.measureId == measureId } : (food.measures.first ?? measures.first)
            guard let measure else { throw refused("invalid-measure") }
            let q = quantity ?? (measureId != nil || !food.measures.isEmpty ? 1 : 100)
            guard q > 0, q <= 9999 else { throw refused("invalid-quantity") }
            let amount = measure.baseAmount * q
            e = DiaryEntry(entryId: newId("entry"), meal: meal, kind: .food, name: food.name, values: scale(food.per100, amount / 100), recordedBy: by,
                           recordedAt: recordedAt, sourceId: food.foodId, quantity: q, measureName: measure.name ?? measure.kind, measureId: measure.measureId,
                           nutrients: food.nutrientsPer100.mapValues { round2($0 * amount / 100) }, baseAmount: round2(amount), liquid: food.liquid)
        }
        return FakeEntry(memberId: member, date: date, entry: try FakeDishes.fill(e, food: composite, amounts))
    }

    /// Planned totals of 13 December (`PLANNED_TOMORROW_TOTALS` of the web fake).
    static let plannedTomorrowTotals = Macros(2165, 136, 244, 68)

    public func diary(familyId: String, memberId: String, date: DiaryDay) async throws -> FoodDiary {
        try access(memberId)
        let state = self.state   // a slow answer brings the day as it was when it was read
        diaryReads += 1
        try await read(Self.days)
        if state.diaryDelay > .zero { try await Task.sleep(for: state.diaryDelay) }
        let targets = state.targets[memberId]?.targets
        let target = targets?.effectiveKcal
        let planned = state.planned[memberId]?[date] ?? []
        if date > state.today {
            let kcal = planned.reduce(0) { $0 + $1.kcal }
            var byMeal: [Meal: Double] = [:]
            for p in planned { byMeal[p.meal, default: 0] += p.kcal }
            // The estimate's macros, as the web fake: those of the planned 13 December, scaled to the day's calories.
            let k = Self.plannedTomorrowTotals.kcal > 0 ? kcal / Self.plannedTomorrowTotals.kcal : 0
            let estimate = Macros(kcal, round1(Self.plannedTomorrowTotals.proteinG * k), round1(Self.plannedTomorrowTotals.carbsG * k),
                                  round1(Self.plannedTomorrowTotals.fatG * k))
            return FoodDiary(date: date, entries: [], totals: kcal > 0 ? estimate : Macros(kcal, 0, 0, 0), targets: targets, remainingKcal: target.map { ($0 - kcal).rounded() },
                             meals: mealSummaries(byMeal, target: target, estimated: true), estimated: true, plannedMeals: planned)
        }
        let day = state.entries.filter { $0.memberId == memberId && $0.date == date }
            .sorted { ($0.entry.recordedAt, $0.entry.entryId) < ($1.entry.recordedAt, $1.entry.entryId) }
        let plain = day.map(\.entry)
        let totals = sum(plain)
        let ids = Set(plain.flatMap(\.nutrients.keys)).sorted()
        var byMeal: [Meal: Double] = [:]
        for m in Meal.allCases { byMeal[m] = sum(plain.filter { $0.meal == m }).kcal }
        var nutrients: [String: Double] = [:]
        for n in ids { nutrients[n] = round2(plain.reduce(0) { $0 + ($1.nutrients[n] ?? 0) }) }
        return FoodDiary(date: date, entries: day.map(view), totals: totals, targets: targets, remainingKcal: target.map { ($0 - totals.kcal).rounded() },
                         meals: mealSummaries(byMeal, target: target, estimated: false), nutrients: nutrients,
                         partialNutrients: ids.filter { n in plain.contains { $0.nutrients[n] == nil } },
                         // Any day the menu covers comes with its plan, so today offers "Comi o planejado" (DEC-105 item 10).
                         plannedMeals: planned)
    }

    /// Favorites belong to the family (RN-ALI-DIARIO-009, DEC-1563); the data keeps who marked each one.
    private func familyFavorites() -> [QuickItem] {
        var seen = Set<String>()
        return state.favorites.sorted { $0.key < $1.key }.flatMap(\.value).filter { seen.insert("\($0.itemKind.rawValue)#\($0.itemId)").inserted }
    }

    public func recentAndFavorites(familyId: String, memberId: String) async throws -> RecentAndFavorites {
        try access(memberId)
        if state.favoritesDelay > .zero { try await Task.sleep(for: state.favoritesDelay) }
        let since = state.today.adding(days: -31)
        var seen = Set<String>()
        var recent: [QuickItem] = []
        for fe in state.entries.filter({ $0.memberId == memberId && $0.date >= since && $0.entry.kind != .quick && $0.entry.sourceId != nil })
            .sorted(by: { $0.entry.recordedAt > $1.entry.recordedAt }) {
            let e = fe.entry
            let kind: ItemKind = e.kind == .food ? .food : .recipe
            let key = "\(kind.rawValue)#\(e.sourceId!)"
            guard !seen.contains(key), recent.count < 20 else { continue }
            seen.insert(key)
            let food = kind == .food ? foods.first { $0.foodId == e.sourceId } : nil
            // Logging it again takes the item as it is, without the ingredients changed that time (RN-ALI-DIARIO-009).
            let changed = e.ingredients?.contains(where: \.isChanged) == true
            let values = changed ? (e.ingredients ?? []).reduce(Macros.zero) { $0 + $1.recipeValues } : e.values
            recent.append(QuickItem(itemKind: kind, itemId: e.sourceId!, name: e.name, values: values, verified: food?.verified == true,
                                    lastQuantity: e.quantity, lastMeasureId: e.measureId, measureName: e.measureName, baseAmount: e.baseAmount,
                                    liquid: e.liquid, nutrients: e.nutrients))
        }
        return RecentAndFavorites(recent: recent, favorites: familyFavorites())
    }

    /// The logs wait and fail as the reads do, by this id.
    public static let logs = "logFood"
    /// For `holdReads` and `failReads`: the day of the diary.
    public static let days = "diary"
    public func logFood(familyId: String, memberId: String, date: DiaryDay, meal: Meal, items: [LogItem]) async throws -> LogResult {
        try await read(Self.logs)
        let me = try access(memberId)
        try assertNotFuture(date)
        guard !items.isEmpty, items.count <= 20 else { throw refused("invalid-items") }
        if answersAfter > .zero { try await Task.sleep(for: answersAfter) }
        // All or nothing, as the service's transaction.
        let created = try items.map { try entry($0, member: memberId, date: date, meal: meal, by: me.memberId) }
        state.entries += created
        var w: [String] = []
        for c in created { for x in warnings(c.entry, memberId) where !w.contains(x) { w.append(x) } }
        return LogResult(entryIds: created.map(\.entry.entryId), warnings: w)
    }

    public func logPlannedMeal(familyId: String, memberId: String, date: DiaryDay, meal: Meal, servings: Double?, replacement: PlannedReplacement?,
                               ingredientAmounts: [IngredientAmount]) async throws -> LogResult {
        try await read(Self.logs)
        let me = try access(memberId)
        try assertNotFuture(date)
        guard let plan = state.planned[memberId]?[date]?.first(where: { $0.meal == meal }) else { throw refused("planned-meal-not-found") }
        if answersAfter > .zero { try await Task.sleep(for: answersAfter) }
        // "Trocar" (RN-ALI-DIARIO-020): the food or recipe eaten in its place, still from the menu.
        if let replacement {
            let swapped = try menuEntry(eaten(replacement, ingredientAmounts), member: memberId, date: date, meal: meal, by: me.memberId)
            state.entries.append(swapped)
            return LogResult(entryIds: [swapped.entry.entryId])
        }
        if let servings, !PlannedSwap.validServings(servings) { throw refused("invalid-servings") }
        let quantity = servings ?? plan.portion
        let per = state.recipes.first { $0.recipeId == plan.recipeId }?.perServing ?? Macros(plan.kcal / plan.portion, 0, 0, 0)
        let e = DiaryEntry(entryId: newId("entry"), meal: meal, kind: .planned, name: plan.recipeName, values: scale(per, quantity), recordedBy: me.memberId,
                           recordedAt: recordedAt, sourceId: plan.recipeId, quantity: quantity, measureName: "serving")
        // The menu's own amounts, in the quantity eaten, and then what the member changed (RN-ALI-DIARIO-022).
        let made = try FakeDishes.fill(e, planned: plan.ingredients.map { Dish(portion: plan.portion, ingredients: $0) }, ingredientAmounts)
        state.entries.append(FakeEntry(memberId: memberId, date: date, entry: made))
        return LogResult(entryIds: [e.entryId])
    }

    private func eaten(_ r: PlannedReplacement, _ amounts: [IngredientAmount]) -> LogItem {
        switch r {
        case .food(let foodId, let measureId, let quantity): .food(foodId: foodId, measureId: measureId, quantity: quantity, ingredientAmounts: amounts)
        case .recipe(let recipeId, let servings): .recipe(recipeId: recipeId, quantity: servings, ingredientAmounts: amounts)
        }
    }

    private func menuEntry(_ item: LogItem, member: String, date: DiaryDay, meal: Meal, by: String) throws -> FakeEntry {
        var made = try entry(item, member: member, date: date, meal: meal, by: by)
        if made.entry.kind == .recipe { made.entry.kind = .planned }
        made.entry.fromMenu = true
        return made
    }

    /// What each command with the items of a planned meal took.
    public private(set) var plannedItemLogs: [[PlannedItemLog]] = []

    public func logPlannedItems(familyId: String, memberId: String, date: DiaryDay, meal: Meal, items: [PlannedItemLog]) async throws -> LogResult {
        try await read(Self.logs)
        let me = try access(memberId)
        try assertNotFuture(date)
        guard let planned = state.planned[memberId]?[date]?.first(where: { $0.meal == meal })?.items else { throw refused("planned-meal-not-found") }
        let made = try items.map { i in
            guard let plan = planned.first(where: { $0.itemId == i.itemId }) else { throw refused("item-not-found") }
            let asPlanned: PlannedReplacement = if let serving = plan.serving {
                .food(foodId: plan.itemId, measureId: measureId(serving.measureName, of: plan.itemId), quantity: i.quantity ?? plan.quantity)
            } else { .recipe(recipeId: plan.itemId, servings: i.quantity ?? plan.quantity) }
            return try menuEntry(eaten(i.replacement ?? asPlanned, i.ingredientAmounts), member: memberId, date: date, meal: meal, by: me.memberId)
        }
        plannedItemLogs.append(items)
        state.entries += made
        return LogResult(entryIds: made.map(\.entry.entryId))
    }

    private func measureId(_ name: String, of foodId: String) -> String {
        foods.first { $0.foodId == foodId }?.measures.first { $0.name == name || $0.kind == name }?.measureId ?? name
    }

    public func updateEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?,
                            ingredientAmounts: [IngredientAmount], quick: QuickChanges?) async throws {
        let fe = try findEntry(entryId)
        try access(fe.memberId)
        let e = fe.entry
        var next = e
        next.meal = meal ?? e.meal
        if quantity != nil || measureId != nil {
            let q = quantity ?? e.quantity ?? 1
            guard q > 0, q <= 9999 else { throw refused("invalid-quantity") }
            let food = e.kind == .food ? foods.first { $0.foodId == e.sourceId } : nil
            if let food, let mid = measureId ?? e.measureId {
                var fresh = try entry(.food(foodId: food.foodId, measureId: mid, quantity: q), member: fe.memberId, date: fe.date, meal: next.meal, by: e.recordedBy).entry
                fresh.entryId = e.entryId
                fresh.recordedAt = e.recordedAt
                next = fresh
            } else {
                // Frozen basis: the values scale with the quantity (RN-ALI-DIARIO-001).
                let k = q / (e.quantity ?? 1)
                next.quantity = q
                next.values = scale(e.values, k)
                next.baseAmount = e.baseAmount.map { round2($0 * k) }
                next.nutrients = e.nutrients.mapValues { round2($0 * k) }
            }
            next = try FakeDishes.rescaled(next, from: e)
        }
        next = try FakeDishes.change(next, ingredientAmounts)
        if let quick, !quick.isEmpty {
            guard e.kind == .quick else { throw refused("not-quick-calories") }
            let v = e.values
            next.values = Macros(quick.kcal ?? v.kcal, quick.proteinG ?? v.proteinG, quick.carbsG ?? v.carbsG, quick.fatG ?? v.fatG)
            if let name = quick.name { next.name = name.isEmpty ? "Calorias rápidas" : name }
        }
        if let i = state.entries.firstIndex(where: { $0.entry.entryId == entryId }) { state.entries[i].entry = next }
    }

    public func deleteEntry(familyId: String, entryId: String) async throws {
        let fe = try findEntry(entryId)
        try access(fe.memberId)
        state.entries.removeAll { $0.entry.entryId == entryId }
    }

    public func copyMeal(familyId: String, memberId: String, fromDate: DiaryDay, fromMeal: Meal, toDate: DiaryDay, toMeal: Meal) async throws -> LogResult {
        let me = try access(memberId)
        try assertNotFuture(toDate)
        let from = state.entries.filter { $0.memberId == memberId && $0.date == fromDate && $0.entry.meal == fromMeal }
        guard !from.isEmpty else { throw refused("nothing-to-copy") }
        let copies = from.map { f -> FakeEntry in
            var c = f
            c.date = toDate
            c.entry.entryId = newId("entry")
            c.entry.meal = toMeal
            c.entry.recordedBy = me.memberId
            c.entry.recordedAt = recordedAt
            return c
        }
        state.entries += copies
        return LogResult(entryIds: copies.map(\.entry.entryId))
    }

    public func setFavorite(familyId: String, memberId: String, itemKind: ItemKind, itemId: String, favorite: Bool) async throws {
        try access(memberId)
        if !favorite {
            state.favorites = state.favorites.mapValues { items in items.filter { !($0.itemKind == itemKind && $0.itemId == itemId) } }
            return
        }
        guard !familyFavorites().contains(where: { $0.itemKind == itemKind && $0.itemId == itemId }) else { return }
        let item: QuickItem
        if itemKind == .food {
            guard let f = foods.first(where: { $0.foodId == itemId }) else { throw refused("food-not-found") }
            let m = f.measures.first
            let amount = m?.baseAmount ?? 100
            item = QuickItem(itemKind: .food, itemId: itemId, name: f.name, values: scale(f.per100, amount / 100), verified: f.verified,
                             lastQuantity: m != nil ? 1 : nil, measureName: m.map { $0.name ?? $0.kind }, baseAmount: amount, liquid: f.liquid)
        } else {
            guard let r = state.recipes.first(where: { $0.recipeId == itemId }) else { throw refused("recipe-not-found") }
            item = QuickItem(itemKind: .recipe, itemId: itemId, name: r.name, values: r.perServing, lastQuantity: 1, measureName: "serving")
        }
        state.favorites[memberId] = [item] + (state.favorites[memberId] ?? [])
    }

    public func targets(familyId: String, memberId: String, includeHistory: Bool) async throws -> MemberTargets {
        try access(memberId)
        let t = state.targets[memberId] ?? FakeTargets(targets: nil, history: [])
        // RN-ALI-MACRO-016: the weight in force when the suggested target was saved against the latest record.
        let h = state.health[memberId]
        let savedAt = t.history.first?.changedAt
        let suggested = t.targets?.origin == .suggested && savedAt != nil
        var before = h; before?.weights = h?.weights.filter { $0.createdAt <= savedAt ?? "" } ?? []
        let used = suggested ? before?.latest?.kg : nil
        let now = suggested ? h?.latest?.kg : nil
        let stale = used.flatMap { u in now.map { abs($0 - u) >= 2 } } ?? false
        return MemberTargets(targets: t.targets, staleSuggestion: stale, history: includeHistory ? t.history : [], suggestionWeightKg: used,
                             currentWeightKg: now, weightGoalTargetKg: suggested ? h?.goalTargetKg : nil,
                             dailyFoods: t.targets == nil ? [] : state.dailyFoods[memberId] ?? [])
    }

    public func suggestTargets(familyId: String, memberId: String, params: SuggestionParams) async throws -> Suggestion {
        let me = try access(memberId, adultOnly: true)
        if me.members.first(where: { $0.memberId == memberId })?.dependent == true { throw refused("no-suggestion-for-dependents") }
        let h = state.health[memberId]
        let current = h?.latest?.kg
        let weight = params.weightKg ?? current
        let target = h?.goalTargetKg ?? params.targetWeightKg
        let prefill = SuggestionPrefill(
            goal: h?.goalTargetKg.flatMap { g in weight.map { g < $0 ? .lose : g > $0 ? .gain : .maintain } },
            currentWeightKg: current, targetWeightKg: h?.goalTargetKg, hasWeightGoal: h?.goalTargetKg != nil,
            activityLevel: h?.profile.activityLevel.flatMap { ActivityLevel(rawValue: $0.replacingOccurrences(of: "-", with: "_")) },
            restingKcal: h?.profile.restingKcal)
        func only(_ problem: Suggestion.Problem?) -> Suggestion { Suggestion(suggested: nil, explanation: nil, missingProfile: [], prefill: prefill, problem: problem) }
        guard let goal = params.goal, let level = params.activityLevel else { return only(nil) }
        if let weight, let target, goal == .lose, !(target < weight) { return only(.targetNotBelow) }
        if let weight, let target, goal == .gain, !(target > weight) { return only(.targetNotAbove) }
        return Self.suggestion(params, goal: goal, level: level, weight: weight, health: h, today: state.today.iso, prefill: prefill)
    }

    /// The account of RN-ALI-MACRO-013, as the service and the web fake do it, over the catalog's factors and splits.
    private static func suggestion(_ p: SuggestionParams, goal: WeightGoal, level: ActivityLevel, weight: Double?, health h: FakeHealth?,
                                   today: String, prefill: SuggestionPrefill) -> Suggestion {
        let factor = NutritionNames.activityLevels.first { $0.id == level.catalogId }?.factor ?? 1
        let sex = p.sex ?? h?.profile.sex, birth = p.birthDate ?? h?.profile.birthDate, height = p.heightCm ?? h?.profile.heightCm
        var missing: [ProfileField] = []
        if weight == nil && (p.restingKcal == nil || goal != .maintain) { missing.append(.weight) }
        if p.restingKcal == nil {
            if height == nil { missing.append(.height) }
            if sex == nil { missing.append(.sex) }
            if birth == nil { missing.append(.birthDate) }
        }
        if !missing.isEmpty { return Suggestion(suggested: nil, explanation: nil, missingProfile: missing, prefill: prefill, problem: nil) }
        var age = 0
        if let birth, let y = Int(today.prefix(4)), let by = Int(birth.prefix(4)) { age = y - by - (today.dropFirst(5) < birth.dropFirst(5) ? 1 : 0) }
        let bmr = p.restingKcal ?? (10 * (weight ?? 0) + 6.25 * (height ?? 0) - 5 * Double(age) + (sex == "male" ? 5 : -161))
        func round10(_ n: Double) -> Double { (n / 10).rounded() * 10 }
        let direction: Double = goal == .lose ? -1 : goal == .gain ? 1 : 0
        let adjustment = direction == 0 ? 0 : (direction * ((p.pacePercentPerWeek ?? 0) / 100) * (weight ?? 0) * 7700 / 7).rounded()
        let floor: Double = sex == "female" ? 1200 : 1500
        let raw = round10(bmr * factor + adjustment)
        let kcal = max(raw, floor)
        let s = NutritionNames.goals.first { $0.id == goal.catalogId }?.split ?? [50, 20, 30]
        let split = PercentSplit(carbs: s[0], protein: s[1], fat: s[2])
        let targets = Targets(kcal: kcal, proteinG: (kcal * Double(split.protein) / 400).rounded(), carbsG: (kcal * Double(split.carbs) / 400).rounded(),
                              fatG: (kcal * Double(split.fat) / 900).rounded(), percentMode: true, percent: split, origin: .suggested)
        return Suggestion(suggested: targets, explanation: SuggestionExplanation(bmrKcal: bmr.rounded(), factor: factor, adjustmentKcal: adjustment,
                                                                                 floorApplied: raw < floor, maintenanceKcal: round10(bmr * factor)),
                          missingProfile: [], prefill: prefill, problem: nil)
    }

    public func activeWeightGoalTitle(familyId: String, memberId: String) async throws -> String? {
        try access(memberId, adultOnly: true)
        let h = state.health[memberId]
        return h?.goalTargetKg != nil ? h?.goalTitle : nil
    }

    public func writeSuggestionHealth(familyId: String, memberId: String, writes w: SuggestionHealthWrites, today: String) async throws {
        try access(memberId, adultOnly: true)
        var h = state.health[memberId] ?? FakeHealth(profile: .init(), weights: [], goalTargetKg: nil, goalTitle: nil)
        if let p = w.profile {
            if let v = p.sex { h.profile.sex = v }
            if let v = p.birthDate { h.profile.birthDate = v }
            if let v = p.heightCm { h.profile.heightCm = v }
            if let v = p.activityLevel { h.profile.activityLevel = v.catalogId }
            if let v = p.restingEnergyKcal { h.profile.restingKcal = v }
        }
        if let kg = w.weightGoal?.initialKg ?? w.weightKg { h.weights.append(.init(date: today, createdAt: "\(today)T16:09:00-03:00", kg: kg)) }
        if let g = w.weightGoal { h.goalTargetKg = g.targetKg; h.goalTitle = g.title }
        state.health[memberId] = h
    }

    public func setTargets(familyId: String, memberId: String, targets t: TargetsInput) async throws {
        let me = try access(memberId)
        if t.proteinG == nil && t.carbsG == nil && t.fatG == nil { throw refused("macro-required") }
        if t.percentMode, let p = t.percent, p.carbs + p.protein + p.fat != 100 { throw refused("percent-not-100") }
        let stored = Targets(kcal: t.kcal, proteinG: t.proteinG, carbsG: t.carbsG, fatG: t.fatG, percentMode: t.percentMode,
                             percent: t.percentMode ? t.percent : nil, origin: t.origin ?? .manual)
        let current = state.targets[memberId] ?? FakeTargets(targets: nil, history: [])
        state.targets[memberId] = FakeTargets(targets: stored, history: [TargetsHistoryItem(targets: stored, changedBy: me.memberId, changedAt: recordedAt)] + current.history)
    }

    public func deleteTargets(familyId: String, memberId: String) async throws {
        try access(memberId)
        guard let current = state.targets[memberId], current.targets != nil else { throw refused("targets-not-found") }
        state.targets[memberId] = FakeTargets(targets: nil, history: current.history)
    }

    public func setDailyFood(familyId: String, memberId: String, foodId: String, measureId: String, quantity: Double?) async throws {
        try access(memberId)
        var list = state.dailyFoods[memberId] ?? []
        guard let quantity else { state.dailyFoods[memberId] = list.filter { $0.id != foodId }; return }
        guard state.targets[memberId]?.targets != nil else { throw refused("targets-required") }
        guard let f = foods.first(where: { $0.foodId == foodId }) else { throw refused("food-not-found") }
        guard let measure = recordableMeasures(f).first(where: { $0.measureId == measureId }) else { throw refused("invalid-measure") }
        let item = DailyFood(food: CompositeRules.ingredient(f.detail(.base), measure, quantity), composite: f.composition != nil)
        if let i = list.firstIndex(where: { $0.id == foodId }) { list[i] = item } else {
            if list.count >= 20 { throw refused("too-many-daily-foods") }
            list.append(item)
        }
        state.dailyFoods[memberId] = list
    }

    public func searchRecipes(familyId: String, text: String) async throws -> [RecipeHit] {
        try check()
        let needle = normalize(text)
        return state.recipes.filter { normalize($0.name).contains(needle) }
            .map { RecipeHit(recipeId: $0.recipeId, name: $0.name, perServing: $0.perServing, servings: $0.servings, allergens: $0.allergens) }
    }

    public func recipe(familyId: String, recipeId: String) async throws -> RecipeHit {
        try await read(recipeId)
        try check()
        guard let r = state.recipes.first(where: { $0.recipeId == recipeId }) else { throw refused("recipe-not-found") }
        return RecipeHit(recipeId: r.recipeId, name: r.name, perServing: r.perServing, servings: r.servings, allergens: r.allergens,
                         notForDiets: r.notForDiets, ingredients: FakeDishes.ingredients(of: r.recipeId, servings: r.servings, flexible: !state.nothingFlexible), meals: r.meals)
    }

    public func restrictions(familyId: String, memberId: String) async throws -> DietaryRestrictions {
        if restrictionsAfter > .zero { try await Task.sleep(for: restrictionsAfter) }
        try await read(memberId)
        try access(memberId)
        return restrictionsOf(memberId)
    }

    public func setRestrictions(familyId: String, memberId: String, diet: String?, restrictions: [String]) async throws {
        try access(memberId)
        let excluded = Set(restrictions.flatMap { r in NutritionNames.restrictions.first { $0.id == r }?.allergens ?? [] }).sorted()
        state.restrictions[memberId] = DietaryRestrictions(diet: diet, restrictions: restrictions, excludedAllergens: excluded)
    }
}
