import MFPFeatureMenu

// The step by step, "Ajustar refeição" with preview and the removals of the fake (RF-ALI-CARDAPIO-015 to -020), as the
// web's `fake-menu-gateway.ts`.

extension FakeMenuGateway {
    private var catalog: [FakeMenuRecipe] { state.recipes + state.foods }
    private func known(_ id: String?) -> FakeMenuRecipe? { catalog.first { $0.recipeId == id } }

    /// The meals of the menu after CMD-UpdateMenuMeal, or as its preview shows them.
    func changed(_ menu: WeeklyMenu, _ change: MealChange) throws -> [MenuMeal] {
        let slot = change.slot
        let current = menu.meals.first { $0.date == slot.date && $0.meal == slot.meal }
        let others = menu.meals.filter { $0.date != slot.date || $0.meal != slot.meal }
        if change.recipeId == nil, change.servings.isEmpty, change.amounts.isEmpty, change.recalculate.isEmpty {
            if current == nil { throw refuse("meal-not-found") }
            return others
        }
        let dish = known(change.recipeId)
        if change.recipeId != nil, dish == nil { throw refuse("recipe-not-found") }
        guard var next = dish.map({ fakeMeal(slot.date, slot.meal, $0, [1, 1, 1]) }) ?? current else { throw refuse("recipe-required") }
        let back = { (id: String) in change.recalculate.contains(id) }
        next.servings = fakeMenuMembers.map { m in
            if let manual = change.servings.first(where: { $0.memberId == m.memberId }) { return MenuServing(m.memberId, manual.servings, manual: true) }
            let had = current?.servings.first { $0.memberId == m.memberId }
            if let had, had.manual, !back(m.memberId) { return had }
            return (dish != nil || back(m.memberId) ? nil : had) ?? MenuServing(m.memberId, 1)
        }
        guard state.persona == .flexible || state.persona == .planning else { return others + [next] }
        func kept(manual: Bool) -> [IngredientAmount] {
            (change.recipeId == nil ? current?.flexible ?? [] : []).flatMap { i in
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
            fitDay(slots.compactMap { meal in known(chosen(date, meal)?.recipeId).map { fakeMeal(date, meal, $0, [1, 1, 1]) } }, decided: slots).meals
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
        if let e = state.failPreviewWith { throw e }
        try adult()
        let lateSnack = input.includeLateSnack ?? input.choices.contains { $0.meal == .lateSnack && $0.recipeId != nil }
        let slots = Meal.allCases.filter { $0 != .lateSnack || lateSnack }
        let usable = input.choices.filter { $0.recipeId == nil || known($0.recipeId) != nil }
        let ofDay = usable.filter { $0.date == input.date && slots.contains($0.meal) }.sorted { $0.meal < $1.meal }
        let day = fitDay(ofDay.compactMap { c in known(c.recipeId).map { fakeMeal(input.date, c.meal, $0, [1, 1, 1]) } }, decided: ofDay.map(\.meal))
        let used = Set(usable.compactMap(\.recipeId))
        func fits(_ meal: Meal) -> [FakeMenuRecipe] { catalog.filter { conflictsOf($0).isEmpty && dish($0).serves(meal) } }
        /// The first of the least used, as a stable sort by `uses` would put it.
        func least(_ list: [FakeMenuRecipe], _ uses: (FakeMenuRecipe) -> Int) -> [FakeMenuRecipe] {
            list.enumerated().sorted { (uses($0.element), $0.offset) < (uses($1.element), $1.offset) }.map(\.element)
        }
        var preview = DayPreview(date: input.date, meals: day.meals, coverage: day.coverage,
                                 unavailable: input.choices.filter { $0.recipeId != nil && known($0.recipeId) == nil }.map { Slot($0.date, $0.meal) })
        if let meal = input.suggestFor {
            preview.suggestions = least(fits(meal)) { used.contains($0.recipeId) ? 1 : 0 }.prefix(3).map { Suggestion(recipeId: $0.recipeId, name: $0.name, perServing: $0.macros) }
        }
        if input.listDishes { preview.dishes = catalog.map(dish) }
        if input.complete {
            var out = usable
            for date in MenuRules.weekDays(MenuRules.mondayOf(input.date)).filter({ $0 >= input.date }) {
                for meal in slots where !out.contains(where: { $0.date == date && $0.meal == meal }) {
                    let now = out
                    if let pick = least(fits(meal), { r in now.filter { $0.recipeId == r.recipeId }.count }).first { out.append(MealChoice(date, meal, pick.recipeId)) }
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
        var meals = try changed(menu, MealChange(Slot(date, adjust.meal), recipeId: adjust.recipeId, recalculate: adjust.recalculate))
        let i = meals.count - 1 // `changed` puts the meal last
        // RN-ALI-CARDAPIO-009: the new dish keeps the calories each member with a target had.
        if let before, let id = adjust.recipeId, id != before.recipeId, meals[i].flexible.isEmpty {
            let kcal = meals[i].perServing.kcal
            meals[i].servings = meals[i].servings.map { s in
                guard !s.manual, fakeMenuTargets[s.memberId] != nil else { return s }
                let had = before.values(before.portion(s.memberId)).kcal
                return MenuServing(s.memberId, min(3, max(0.5, (had / kcal * 4).rounded() / 4)))
            }
        }
        return .init(meal: meals[i], dayTotals: fakeTotals(meals.filter { $0.date == date }))
    }
}
