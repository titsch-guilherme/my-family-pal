import Foundation

/// Use cases of the menu screens (RF-ALI-CARDAPIO-001 to -012, RF-ALI-RESTRICAO-004) over the `MenuGateway` port.
public struct MenuUseCases: Sendable {
    let gateway: any MenuGateway
    let clock: any MenuClock

    public init(gateway: any MenuGateway, clock: any MenuClock = SystemMenuClock()) { self.gateway = gateway; self.clock = clock }

    public func today() -> MenuDay { clock.today() }

    /// The family context; an account without a family fails with `MenuError.noFamily`.
    public func context() async throws -> MenuContext {
        guard let ctx = try await gateway.context() else { throw MenuError.noFamily }
        return ctx
    }

    public func week(_ ctx: MenuContext, _ weekStart: MenuDay) async throws -> WeeklyMenu? {
        try await gateway.weeklyMenu(familyId: ctx.familyId, weekStart: MenuRules.mondayOf(weekStart))
    }

    public func generate(_ ctx: MenuContext, _ weekStart: MenuDay, replaceExisting: Bool, includeLateSnack: Bool) async throws -> [String] {
        try await gateway.generateMenu(familyId: ctx.familyId, weekStart: weekStart, replaceExisting: replaceExisting, includeLateSnack: includeLateSnack)
    }

    public func approve(_ ctx: MenuContext, menuId: String) async throws { try await gateway.approveMenu(familyId: ctx.familyId, menuId: menuId) }

    public func duplicateWeek(_ ctx: MenuContext, source: MenuDay, target: MenuDay, replaceExisting: Bool) async throws {
        try await gateway.duplicateWeek(familyId: ctx.familyId, sourceWeekStart: source, targetWeekStart: target, replaceExisting: replaceExisting)
    }

    public func recipes(_ ctx: MenuContext) async throws -> [RecipeOption] { try await gateway.listRecipes(familyId: ctx.familyId) }
    public func guide(_ ctx: MenuContext) async throws -> MenuGuide { try await gateway.setupGuide(familyId: ctx.familyId) }
    public func dismissGuide(_ ctx: MenuContext) async throws { try await gateway.dismissSetupGuide(familyId: ctx.familyId) }
    public func dismissWarnings(_ ctx: MenuContext, menuId: String, codes: [String]) async throws {
        try await gateway.dismissWarnings(familyId: ctx.familyId, menuId: menuId, codes: codes)
    }
    public func recipe(_ ctx: MenuContext, _ recipeId: String) async throws -> RecipeInfo { try await gateway.recipe(familyId: ctx.familyId, recipeId: recipeId) }
    /// What the meal has: the recipe, or the food the family marked for it (RF-ALI-ALIMENTO-019).
    public func dish(_ ctx: MenuContext, _ meal: MenuMeal) async throws -> RecipeInfo {
        meal.serving == nil ? try await recipe(ctx, meal.recipeId) : try await gateway.food(familyId: ctx.familyId, foodId: meal.recipeId)
    }

    /// Restrictions of every member; one that fails to load is left out (the warnings are a help, not a gate).
    public func restrictions(_ ctx: MenuContext) async -> [MemberRestrictions] {
        var out: [MemberRestrictions] = []
        for m in ctx.members {
            if let r = try? await gateway.restrictions(familyId: ctx.familyId, memberId: m.memberId) { out.append(r) }
        }
        return out
    }

    /// Saves the recipe swap, the servings and the amounts that changed; nothing to save is a success.
    public func saveMeal(_ ctx: MenuContext, menuId: String, meal: MenuMeal, recipeId: String, servings: [String: Double],
                         amounts: [IngredientAmount] = []) async throws {
        let changed = ctx.members.compactMap { m -> ServingChange? in
            guard let s = servings[m.memberId], s != MenuRules.servingOf(meal, m.memberId) else { return nil }
            return ServingChange(m.memberId, s)
        }
        let swap = recipeId != meal.recipeId ? recipeId : nil
        if swap == nil && changed.isEmpty && amounts.isEmpty { return }
        try await gateway.updateMeal(familyId: ctx.familyId, menuId: menuId, slot: Slot(meal.date, meal.meal), recipeId: swap, servings: changed, amounts: amounts)
    }

    public func clearMeal(_ ctx: MenuContext, menuId: String, meal: MenuMeal) async throws {
        try await gateway.updateMeal(familyId: ctx.familyId, menuId: menuId, slot: Slot(meal.date, meal.meal), recipeId: nil, servings: [], amounts: [])
    }

    public func repeatMeal(_ ctx: MenuContext, menuId: String, meal: MenuMeal, into: Meal, dates: [MenuDay]) async throws {
        try await gateway.duplicateMeal(familyId: ctx.familyId, menuId: menuId, from: Slot(meal.date, meal.meal), to: dates.map { Slot($0, into) })
    }
}
