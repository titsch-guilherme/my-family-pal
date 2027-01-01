import MFPFeatureMenu

// The step by step, "Ajustar refeição" with preview and the removals of the fake (RF-ALI-CARDAPIO-015 to -020), as the
// web's `fake-menu-gateway.ts`.

extension FakeMenuGateway {
    private var catalog: [FakeMenuRecipe] { state.recipes + state.foods }
    /// What the search finds: also what nobody marked for the menu.
    private var searchable: [FakeMenuRecipe] { catalog + fakePlateFoods }
    private func known(_ id: String) -> FakeMenuRecipe? { searchable.first { $0.recipeId == id } }
    func gone(_ choice: MealChoice) -> [String] { choice.ids.filter { known($0) == nil } }

    private func meal(_ slot: Slot, _ content: MealContent) -> MenuMeal? {
        switch content {
        case .dish(let id): known(id).map { fakeMeal(slot.date, slot.meal, $0, [1, 1, 1]) }
        case .items(let items): plateMeal(slot.date, slot.meal, items, searchable, [1, 1, 1])
        }
    }

    /// The meals of the menu after CMD-UpdateMenuMeal, or as its preview shows them.
    func changed(_ menu: WeeklyMenu, _ change: MealChange) throws -> [MenuMeal] {
        let slot = change.slot
        let current = menu.meals.first { $0.date == slot.date && $0.meal == slot.meal }
        let others = menu.meals.filter { $0.date != slot.date || $0.meal != slot.meal }
        if change.content == nil, change.changes.isEmpty, change.recalculate.isEmpty {
            if current == nil { throw refuse("meal-not-found") }
            return others
        }
        let items = change.content?.items ?? [], isDish = change.recipeId != nil
        if items.count > MenuRules.mealItemsMax { throw refuse("meal-full") }
        if let content = change.content, !gone(MealChoice(slot.date, slot.meal, content: content)).isEmpty { throw refuse("recipe-not-found") }
        guard var next = change.content.flatMap({ meal(slot, $0) }) ?? current else { throw refuse("recipe-required") }
        let back = { (id: String) in change.recalculate.contains(id) }
        next.servings = fakeMenuMembers.map { m in
            if let manual = change.servings.first(where: { $0.memberId == m.memberId }) { return MenuServing(m.memberId, manual.servings, manual: true) }
            let had = current?.servings.first { $0.memberId == m.memberId }
            if let had, had.manual, !back(m.memberId) { return had }
            return (isDish || back(m.memberId) ? nil : had) ?? MenuServing(m.memberId, 1)
        }
        // What an adult set of an item stays, unless its plate was set again.
        let quantities = change.changes.itemAmounts + setByHand(current).filter { a in !back(a.memberId) && !change.servings.contains { $0.memberId == a.memberId } }
        if let current, !items.isEmpty, current.reworks(items) { next.servings = makingUp(next, for: quantities) }
        next = served(next, byHand: quantities)
        guard [.flexible, .several, .planning].contains(state.persona) else { return others + [next] }
        func kept(manual: Bool) -> [IngredientAmount] {
            (isDish ? [] : current?.flexible ?? []).flatMap { i in
                i.members.filter { $0.adjusted && $0.manual == manual && !back($0.memberId) }.map { IngredientAmount($0.memberId, i.foodId, $0.amount) }
            }
        }
        return others + [withFlexible(next, adjusted: kept(manual: false) + saturdayAmounts.filter { back($0.memberId) }, byHand: change.amounts + kept(manual: true))]
    }

    /// The menu of the step by step: what was chosen, day by day, and a warning for each meal left open.
    func planned(_ weekStart: MenuDay, _ choices: [MealChoice], lateSnack: Bool) -> (meals: [MenuMeal], warnings: [String]) {
        let slots = Meal.allCases.filter { $0 != .lateSnack || lateSnack }
        let days = MenuRules.weekDays(weekStart).filter { $0 >= today }
        let chosen: @Sendable (MenuDay, Meal) -> MealChoice? = { date, meal in choices.first { $0.date == date && $0.meal == meal } }
        return (days.flatMap { date in
            fitDay(slots.compactMap { slot in chosen(date, slot)?.content.flatMap { meal(Slot(date, slot), $0) } }, decided: slots).meals
        }, days.flatMap { date in slots.filter { chosen(date, $0) == nil }.map { "empty-meal:\(date.iso):\($0.rawValue)" } })
    }

    public func clearDay(familyId: String, menuId: String, date: MenuDay) async throws {
        try check()
        try adult()
        var menu = try find(menuId)
        let meals = menu.meals.filter { $0.date != date }
        if meals.count == menu.meals.count { throw refuse("day-already-empty") }
        menu.warnings.removeAll { $0.contains(date.iso) }
        menu.coverage = menu.coverage.map { $0.date == date ? Coverage($0.memberId, date, kcal: 0, protein: 0, carbs: 0, fat: 0) : $0 }
        save(menu, meals: meals)
    }

    public func discardMenu(familyId: String, menuId: String) async throws {
        try check()
        try adult()
        let weekStart = try find(menuId).weekStart
        state.menus[weekStart] = nil
        state.hadMenu = true
    }

    public func targets(familyId: String, memberId: String) async throws -> MacroTargets? {
        try check()
        return state.withTargets.contains(memberId) ? fakeMenuTargets[memberId] : nil
    }

    public func previewDay(familyId: String, _ input: PreviewInput) async throws -> DayPreview {
        try check()
        while state.holdPreview { try await Task.sleep(for: .milliseconds(1)) }
        if let e = state.failPreviewWith { throw e }
        try adult()
        let lateSnack = input.includeLateSnack ?? input.choices.contains { $0.meal == .lateSnack && $0.content != nil }
        let slots = Meal.allCases.filter { $0 != .lateSnack || lateSnack }
        let usable = input.choices.compactMap { c -> MealChoice? in
            let lost = gone(c)
            if lost.isEmpty { return c }
            return lost.count < c.ids.count ? MealChoice(c.date, c.meal, content: .items(c.items.filter { !lost.contains($0.itemId) })) : nil
        }
        let ofDay = usable.filter { $0.date == input.date && slots.contains($0.meal) }.sorted { $0.meal < $1.meal }
        var day = fitDay(ofDay.compactMap { c in c.content.flatMap { meal(c.slot, $0) } }, decided: ofDay.map(\.meal))
        day.meals = day.meals.map { m in
            var m = m
            m.warnings = m.picked.flatMap { known($0.itemId).map(conflictsOf) ?? [] }.reduce(into: []) { if !$0.contains($1) { $0.append($1) } }
            return m
        }
        let used = Set(usable.flatMap(\.ids))
        func fits(_ meal: Meal) -> [FakeMenuRecipe] { catalog.filter { conflictsOf($0).isEmpty && dish($0).serves(meal) } }
        /// The first of the least used, as a stable sort by `uses` would put it.
        func least(_ list: [FakeMenuRecipe], _ uses: (FakeMenuRecipe) -> Int) -> [FakeMenuRecipe] {
            list.enumerated().sorted { (uses($0.element), $0.offset) < (uses($1.element), $1.offset) }.map(\.element)
        }
        var preview = DayPreview(date: input.date, meals: day.meals, coverage: day.coverage,
                                 unavailable: input.choices.filter { !gone($0).isEmpty }.map { LostChoice($0.slot, itemIds: $0.items.isEmpty ? [] : gone($0)) })
        if let meal = input.suggestFor {
            preview.suggestions = least(fits(meal)) { used.contains($0.recipeId) ? 1 : 0 }.prefix(3).map { Suggestion(recipeId: $0.recipeId, name: $0.name, perServing: $0.macros) }
        }
        if input.listDishes { preview.dishes = catalog.map(dish) }
        if input.complete {
            var out = usable
            for (weekday, date) in MenuRules.weekDays(MenuRules.mondayOf(input.date)).enumerated() where date >= input.date {
                for meal in slots where !out.contains(where: { $0.date == date && $0.meal == meal }) {
                    let now = out, options = fits(meal)
                    let inPrototype = state.persona == .planning ? fakePlanWeek[weekday][meal] : nil
                    if let pick = options.first(where: { $0.recipeId == inPrototype }) ?? least(options, { r in now.filter { $0.ids.contains(r.recipeId) }.count }).first { out.append(MealChoice(date, meal, pick.recipeId)) }
                }
            }
            preview.completed = out
        }
        if let adjust = input.adjust { preview.adjusted = try adjusted(input.date, adjust) }
        return preview
    }

    private func dish(_ r: FakeMenuRecipe) -> Dish {
        Dish(recipeId: r.recipeId, food: r.serving != nil, name: r.name, meals: r.meals, perServing: r.macros, warnings: state.staleDishes ? [] : conflictsOf(r))
    }

    private func adjusted(_ date: MenuDay, _ adjust: PreviewInput.Adjust) throws -> DayPreview.Adjusted {
        guard let menu = state.menus[MenuRules.mondayOf(date)] else { throw refuse("menu-not-found") }
        let before = menu.meals.first { $0.date == date && $0.meal == adjust.meal }
        var meals = try changed(menu, MealChange(Slot(date, adjust.meal), content: adjust.content, changes: adjust.changes, recalculate: adjust.recalculate))
        let i = meals.count - 1 // `changed` puts the meal last
        let isSwap = switch adjust.content {
        case .dish(let id): before.map { !$0.picked.contains { $0.itemId == id } } ?? false
        case .items(let items): before.map { !$0.reworks(items) } ?? false
        case nil: false
        }
        if let before, isSwap { meals[i] = keepingKcal(before, meals[i]) }
        return .init(meal: meals[i], dayTotals: totals(meals.filter { $0.date == date }))
    }
}

/// What "Completar com o app" chooses in the prototype, from Monday on.
private let fakePlanWeek: [[Meal: String]] = [
    ["pao-com-ovos-mexidos", "tofu-xadrez", "vitamina-de-morango", "omelete-de-legumes"],
    ["mingau-de-aveia", "arroz-feijao-e-ovo", "sanduiche-de-homus", "omelete-de-legumes"],
    ["panqueca-de-banana", "macarrao-com-lentilha", "vitamina-de-morango", "sopa-de-lentilha"],
    ["pao-com-ovos-mexidos", "arroz-feijao-e-ovo", "fruta-com-castanhas", "escondidinho-de-legumes"],
    ["mingau-de-aveia", "tofu-xadrez", "vitamina-de-morango", "escondidinho-de-legumes"],
    ["panqueca-de-banana", "salada-de-grao-de-bico", "sanduiche-de-homus", "sopa-de-lentilha"],
    ["pao-com-ovos-mexidos", "macarrao-com-lentilha", "fruta-com-castanhas", "omelete-de-legumes"],
].map { day in Dictionary(uniqueKeysWithValues: zip([.breakfast, .lunch, .afternoonSnack, .dinner], day.map { "receita-\($0)" })) }
