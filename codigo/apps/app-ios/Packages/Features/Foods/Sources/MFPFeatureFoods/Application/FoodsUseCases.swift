import Foundation
import MFPCommon

/// Intents of the food catalog (RF-ALI-ALIMENTO-*), the diary (RF-ALI-DIARIO-*), targets (RF-ALI-MACRO-*) and
/// restrictions (RF-ALI-RESTRICAO-*). The form is validated here before anything goes to the service. Whose diary the
/// user may open comes from the context (all members for an adult, only self for a dependent; DEC-101).
public final class FoodsUseCases: Sendable {
    public let gateway: any FoodsGateway
    private let clock: any MFPClock
    private let timeZone: TimeZone

    public init(gateway: any FoodsGateway, clock: any MFPClock = SystemClock(), timeZone: TimeZone = .autoupdatingCurrent) {
        self.gateway = gateway; self.clock = clock; self.timeZone = timeZone
    }

    public func now() -> DiaryNow { DiaryNow(clock.now, timeZone: timeZone) }
    public func today() -> DiaryDay { now().day }

    public func context() async throws -> FoodsContext {
        guard let c = try await gateway.context() else { throw FoodsError.noFamily }
        return c
    }

    // MARK: Catalog

    /// Text that goes to the search: trimmed, at least 2 characters (RF-ALI-ALIMENTO-001 C03), else empty.
    public static func searchText(_ text: String) -> String {
        let t = text.split(whereSeparator: \.isWhitespace).joined(separator: " ")
        return t.count >= 2 ? t : ""
    }

    /// RF-ALI-ALIMENTO-001, -012: family first, then the base; `text` shorter than 2 characters is ignored.
    public func search(_ c: FoodsContext, text: String, category: String?, cursor: String? = nil) async throws -> FoodPage {
        let clean = Self.searchText(text)
        return try await gateway.searchFoods(familyId: c.familyId, text: clean.isEmpty ? nil : clean, category: category, cursor: cursor)
    }

    public func food(_ c: FoodsContext, _ foodId: String) async throws -> FoodDetail { try await gateway.food(familyId: c.familyId, foodId: foodId) }

    public func lookup(_ c: FoodsContext, barcode: String) async throws -> BarcodeLookup { try await gateway.lookupFood(familyId: c.familyId, barcode: barcode) }

    /// RF-ALI-ALIMENTO-004: adds a base item; `measure` is the one picked on the detail when not its default.
    public func addToFamily(_ c: FoodsContext, _ food: FoodDetail, measure: NewMeasure?) async throws -> String {
        try await gateway.addFoodToFamily(familyId: c.familyId, baseFoodId: food.foodId, defaultMeasure: measure)
    }

    /// RF-ALI-ALIMENTO-005, -006: creates (returns the new id) or updates (returns `foodId`) from a valid form.
    public func save(_ c: FoodsContext, form: FoodForm, foodId: String?, portuguese: Bool = false, stored: @Sendable (Double) -> Double = { $0 }) async throws -> String {
        if form.composite { return try await saveComposite(c, form: form, foodId: foodId) }
        guard let input = form.validate(portuguese: portuguese, stored: stored).input else { throw FoodsError(.validation, "invalid-form") }
        guard let foodId else { return try await gateway.createFood(familyId: c.familyId, input: input) }
        try await gateway.updateFood(familyId: c.familyId, foodId: foodId,
                                     changes: FoodChanges(name: input.name, category: input.category, values: input.values, nutrients: input.nutrients))
        return foodId
    }

    /// RF-ALI-ALIMENTO-018: the values come from the ingredients; the menu meals only go when creating.
    private func saveComposite(_ c: FoodsContext, form: FoodForm, foodId: String?) async throws -> String {
        guard let input = form.compositeInput else { throw FoodsError(.validation, "invalid-form") }
        guard let foodId else { return try await gateway.createCompositeFood(familyId: c.familyId, input: input) }
        try await gateway.updateCompositeFood(familyId: c.familyId, foodId: foodId, input: input)
        return foodId
    }

    /// RF-ALI-ALIMENTO-019: the meals where the generated menu may use the food; no group takes it out.
    public func setMenuMeals(_ c: FoodsContext, foodId: String, groups: Set<MenuMealGroup>) async throws {
        try await gateway.setFoodMenuMeals(familyId: c.familyId, foodId: foodId, meals: MenuMealGroup.meals(groups))
    }

    /// RF-ALI-ALIMENTO-007
    public func delete(_ c: FoodsContext, _ foodId: String) async throws { try await gateway.deleteFood(familyId: c.familyId, foodId: foodId) }

    /// RF-ALI-ALIMENTO-010 C03: equivalence rounded to 2 decimals; name trimmed, blank means the kind's name.
    public func addMeasure(_ c: FoodsContext, foodId: String, kind: String, amount: Double, name: String) async throws {
        let n = name.trimmingCharacters(in: .whitespaces)
        try await gateway.addFoodMeasure(familyId: c.familyId, foodId: foodId,
                                         measure: NewMeasure(kind: kind, baseAmount: FoodRules.round2(amount), name: n.isEmpty ? nil : n))
    }

    /// RF-ALI-RESTRICAO-006
    public func setAllergens(_ c: FoodsContext, foodId: String, allergens: [String], notForDiets: [String]) async throws {
        try await gateway.setFoodAllergens(familyId: c.familyId, foodId: foodId, allergens: allergens, notForDiets: notForDiets)
    }

    // MARK: Diary

    /// The member asked for when the user may open their diary, else the user (as the web's `?member=`).
    /// Without the member list it fails, and the screen offers to try again: the user's own data never shows, or changes,
    /// in place of that member's (DIV-2123).
    public func member(_ c: FoodsContext, asked: String?) throws -> String {
        guard let asked, asked != c.memberId else { return c.memberId }
        if c.members.contains(where: { $0.memberId == asked }) { return asked }
        guard c.membersKnown else { throw FoodsError(.network, "members-unavailable") }
        return c.memberId
    }

    /// An adult asked for someone who is not in the family anymore. A screen that does not say whose data it changes closes
    /// then, instead of going on with the user's own (DIV-2148). A dependent only ever opens their own.
    public func isGone(_ c: FoodsContext, asked: String?) -> Bool {
        guard let asked, asked != c.memberId, c.canEdit, c.membersKnown else { return false }
        return !c.members.contains { $0.memberId == asked }
    }

    /// Records go up to today (the service refuses later days, `future-date`).
    public func canLog(_ date: DiaryDay) -> Bool { date <= today() }

    public func day(_ c: FoodsContext, member: String, date: DiaryDay) async throws -> FoodDiary {
        try await gateway.diary(familyId: c.familyId, memberId: member, date: date)
    }
    public func favorites(_ c: FoodsContext, member: String) async throws -> RecentAndFavorites {
        try await gateway.recentAndFavorites(familyId: c.familyId, memberId: member)
    }
    @discardableResult
    public func log(_ c: FoodsContext, member: String, date: DiaryDay, meal: Meal, items: [LogItem]) async throws -> LogResult {
        try await gateway.logFood(familyId: c.familyId, memberId: member, date: date, meal: meal, items: items)
    }
    @discardableResult
    public func logPlanned(_ c: FoodsContext, member: String, date: DiaryDay, meal: Meal, servings: Double? = nil,
                           replacement: PlannedReplacement? = nil, ingredientAmounts: [IngredientAmount] = []) async throws -> LogResult {
        try await gateway.logPlannedMeal(familyId: c.familyId, memberId: member, date: date, meal: meal, servings: servings, replacement: replacement,
                                         ingredientAmounts: ingredientAmounts)
    }
    public func logPlannedItems(_ c: FoodsContext, member: String, date: DiaryDay, meal: Meal, items: [PlannedItemLog]) async throws -> LogResult {
        try await gateway.logPlannedItems(familyId: c.familyId, memberId: member, date: date, meal: meal, items: items)
    }
    public func update(_ c: FoodsContext, entryId: String, meal: Meal? = nil, measureId: String? = nil, quantity: Double? = nil,
                       ingredientAmounts: [IngredientAmount] = [], quick: QuickChanges? = nil) async throws {
        try await gateway.updateEntry(familyId: c.familyId, entryId: entryId, meal: meal, measureId: measureId, quantity: quantity, ingredientAmounts: ingredientAmounts, quick: quick)
    }
    public func remove(_ c: FoodsContext, entryId: String) async throws { try await gateway.deleteEntry(familyId: c.familyId, entryId: entryId) }
    @discardableResult
    public func copy(_ c: FoodsContext, member: String, from: DiaryDay, fromMeal: Meal, to: DiaryDay, toMeal: Meal) async throws -> LogResult {
        try await gateway.copyMeal(familyId: c.familyId, memberId: member, fromDate: from, fromMeal: fromMeal, toDate: to, toMeal: toMeal)
    }
    public func setFavorite(_ c: FoodsContext, member: String, entry: DiaryEntry, favorite: Bool) async throws {
        try await gateway.setFavorite(familyId: c.familyId, memberId: member, itemKind: entry.kind == .food ? .food : .recipe,
                                      itemId: entry.sourceId ?? "", favorite: favorite)
    }
    public func setFavorite(_ c: FoodsContext, member: String, kind: ItemKind, itemId: String, favorite: Bool) async throws {
        try await gateway.setFavorite(familyId: c.familyId, memberId: member, itemKind: kind, itemId: itemId, favorite: favorite)
    }
    public func recipe(_ c: FoodsContext, _ recipeId: String) async throws -> RecipeHit { try await gateway.recipe(familyId: c.familyId, recipeId: recipeId) }
    public func searchRecipes(_ c: FoodsContext, text: String) async throws -> [RecipeHit] {
        let clean = Self.searchText(text)
        return clean.isEmpty ? [] : try await gateway.searchRecipes(familyId: c.familyId, text: clean)
    }

    /// The entry as RF-ALI-DIARIO-008 "Desfazer" logs it again (values recomputed from the source, DEC-102),
    /// with what was changed in its ingredients.
    public static func relogItem(_ e: DiaryEntry) -> LogItem? {
        if e.kind == .quick { return .quick(values: e.values, name: e.name) }
        guard let source = e.sourceId else { return nil }
        let changed = (e.ingredients ?? []).filter(\.isChanged).map { IngredientAmount(foodId: $0.foodId, amount: $0.amount) }
        return e.kind == .food ? .food(foodId: source, measureId: e.measureId, quantity: e.quantity, ingredientAmounts: changed)
            : .recipe(recipeId: source, quantity: e.quantity ?? 1, ingredientAmounts: changed)
    }

    // MARK: Targets and restrictions

    public func targets(_ c: FoodsContext, member: String, history: Bool = false) async throws -> MemberTargets {
        try await gateway.targets(familyId: c.familyId, memberId: member, includeHistory: history)
    }
    public func setTargets(_ c: FoodsContext, member: String, _ t: TargetsInput) async throws {
        try await gateway.setTargets(familyId: c.familyId, memberId: member, targets: t)
    }
    public func deleteTargets(_ c: FoodsContext, member: String) async throws { try await gateway.deleteTargets(familyId: c.familyId, memberId: member) }

    /// RF-ALI-MACRO-013: the same food again changes its amount.
    public func setDailyFood(_ c: FoodsContext, member: String, _ food: FoodIngredient) async throws {
        try await gateway.setDailyFood(familyId: c.familyId, memberId: member, foodId: food.foodId, measureId: food.measureId, quantity: food.quantity)
    }
    public func removeDailyFood(_ c: FoodsContext, member: String, _ food: FoodIngredient) async throws {
        try await gateway.setDailyFood(familyId: c.familyId, memberId: member, foodId: food.foodId, measureId: food.measureId, quantity: nil)
    }

    /// RF-ALI-MACRO-010: the suggested target for `params`; without goal and level, only what the health area knows.
    public func suggest(_ c: FoodsContext, member: String, _ params: SuggestionParams) async throws -> Suggestion {
        try await gateway.suggestTargets(familyId: c.familyId, memberId: member, params: params)
    }

    public func activeWeightGoalTitle(_ c: FoodsContext, member: String) async throws -> String? {
        try await gateway.activeWeightGoalTitle(familyId: c.familyId, memberId: member)
    }

    /// "Usar esta meta" (RN-ALI-MACRO-014, -015): what the health area lacked, then the target with origin `suggested`.
    public func useSuggestion(_ c: FoodsContext, member: String, writes: SuggestionHealthWrites, targets: Targets, today: String) async throws {
        try await gateway.writeSuggestionHealth(familyId: c.familyId, memberId: member, writes: writes, today: today)
        try await gateway.setTargets(familyId: c.familyId, memberId: member, targets: TargetsInput(
            percentMode: true, kcal: targets.kcal, proteinG: targets.proteinG, carbsG: targets.carbsG, fatG: targets.fatG, percent: targets.percent, origin: .suggested))
    }
    public func restrictions(_ c: FoodsContext, member: String) async throws -> DietaryRestrictions {
        try await gateway.restrictions(familyId: c.familyId, memberId: member)
    }
    public func setRestrictions(_ c: FoodsContext, member: String, diet: String?, restrictions: [String]) async throws {
        try await gateway.setRestrictions(familyId: c.familyId, memberId: member, diet: diet, restrictions: restrictions)
    }
}
