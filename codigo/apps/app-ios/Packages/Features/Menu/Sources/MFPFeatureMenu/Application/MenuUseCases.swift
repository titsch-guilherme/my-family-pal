import Foundation

/// Use cases of the menu screens (RF-ALI-CARDAPIO-001 to -020, RF-ALI-RESTRICAO-004) over the `MenuGateway` and `MenuPlans` ports.
public struct MenuUseCases: Sendable {
    let gateway: any MenuGateway
    let plans: any MenuPlans
    let clock: any MenuClock

    public init(gateway: any MenuGateway, plans: any MenuPlans, clock: any MenuClock = SystemMenuClock()) {
        self.gateway = gateway; self.plans = plans; self.clock = clock
    }

    public func today() -> MenuDay { clock.today() }

    /// The family context; an account without a family fails with `MenuError.noFamily`.
    public func context() async throws -> MenuContext {
        guard let ctx = try await gateway.context() else { throw MenuError.noFamily }
        return ctx
    }

    public func week(_ ctx: MenuContext, _ weekStart: MenuDay) async throws -> WeeklyMenu? {
        try await gateway.weeklyMenu(familyId: ctx.familyId, weekStart: MenuRules.mondayOf(weekStart))
    }

    public func generate(_ ctx: MenuContext, _ weekStart: MenuDay, replaceExisting: Bool, includeLateSnack: Bool, choices: [MealChoice]? = nil) async throws -> [String] {
        try await gateway.generateMenu(familyId: ctx.familyId, weekStart: weekStart, replaceExisting: replaceExisting, includeLateSnack: includeLateSnack, choices: choices)
    }

    public func approve(_ ctx: MenuContext, menuId: String) async throws { try await gateway.approveMenu(familyId: ctx.familyId, menuId: menuId) }

    public func duplicateWeek(_ ctx: MenuContext, source: MenuDay, target: MenuDay, replaceExisting: Bool) async throws {
        try await gateway.duplicateWeek(familyId: ctx.familyId, sourceWeekStart: source, targetWeekStart: target, replaceExisting: replaceExisting)
    }

    public func clearDay(_ ctx: MenuContext, menuId: String, date: MenuDay) async throws { try await gateway.clearDay(familyId: ctx.familyId, menuId: menuId, date: date) }
    public func discard(_ ctx: MenuContext, menuId: String) async throws { try await gateway.discardMenu(familyId: ctx.familyId, menuId: menuId) }

    /// Everything the family can put in a meal: the recipes and the foods marked for the menu.
    public func dishes(_ ctx: MenuContext) async throws -> [Dish] { try await preview(ctx, PreviewInput(date: today(), listDishes: true)).dishes }
    public func preview(_ ctx: MenuContext, _ input: PreviewInput) async throws -> DayPreview { try await gateway.previewDay(familyId: ctx.familyId, input) }

    /// The targets by member; one without a target, or that fails to load, is left out.
    public func targets(_ ctx: MenuContext) async -> [String: MacroTargets] {
        var out: [String: MacroTargets] = [:]
        for m in ctx.members { out[m.memberId] = (try? await gateway.targets(familyId: ctx.familyId, memberId: m.memberId)) ?? nil }
        return out
    }

    public func guide(_ ctx: MenuContext) async throws -> MenuGuide { try await gateway.setupGuide(familyId: ctx.familyId) }
    public func dismissGuide(_ ctx: MenuContext) async throws { try await gateway.dismissSetupGuide(familyId: ctx.familyId) }
    public func dismissWarnings(_ ctx: MenuContext, menuId: String, codes: [String]) async throws {
        try await gateway.dismissWarnings(familyId: ctx.familyId, menuId: menuId, codes: codes)
    }
    /// The restrictions data of what goes in a meal: a recipe, or a food the family marked for it (RF-ALI-ALIMENTO-019).
    public func info(_ ctx: MenuContext, _ recipeId: String, food: Bool) async throws -> RecipeInfo {
        food ? try await gateway.food(familyId: ctx.familyId, foodId: recipeId) : try await gateway.recipe(familyId: ctx.familyId, recipeId: recipeId)
    }

    /// Restrictions of every member; one that fails to load is left out (the warnings are a help, not a gate).
    public func restrictions(_ ctx: MenuContext) async -> [MemberRestrictions] {
        var out: [MemberRestrictions] = []
        for m in ctx.members {
            if let r = try? await gateway.restrictions(familyId: ctx.familyId, memberId: m.memberId) { out.append(r) }
        }
        return out
    }

    /// Restrictions of every member, or nil when one could not be read: a screen that says "no restrictions" has to know (DIV-2581).
    /// A context without members is a list of the family that failed (there is always who is asking): nobody was read.
    public func restrictionsOfEveryone(_ ctx: MenuContext) async -> [MemberRestrictions]? {
        guard !ctx.members.isEmpty else { return nil }
        let read = await restrictions(ctx)
        return read.count == ctx.members.count ? read : nil
    }

    public func update(_ ctx: MenuContext, menuId: String, _ change: MealChange) async throws {
        try await gateway.updateMeal(familyId: ctx.familyId, menuId: menuId, change: change)
    }

    // MARK: The step by step, kept on this device (RN-ALI-CARDAPIO-022)

    /// The plan in the middle; one too old, or of a week that is over, is forgotten.
    public func plan(_ ctx: MenuContext, _ weekStart: MenuDay) async -> PlanDraft? {
        guard let plan = await plans.read(familyId: ctx.familyId, memberId: ctx.memberId, weekStart: weekStart) else { return nil }
        if plan.isAlive(today()) { return plan }
        await forgetPlan(ctx, weekStart)
        return nil
    }

    public func keep(_ ctx: MenuContext, _ plan: PlanDraft) async { await plans.write(familyId: ctx.familyId, memberId: ctx.memberId, plan) }
    public func forgetPlan(_ ctx: MenuContext, _ weekStart: MenuDay) async { await plans.remove(familyId: ctx.familyId, memberId: ctx.memberId, weekStart: weekStart) }

    public func repeatMeal(_ ctx: MenuContext, menuId: String, meal: MenuMeal, into: Meal, dates: [MenuDay]) async throws {
        try await gateway.duplicateMeal(familyId: ctx.familyId, menuId: menuId, from: Slot(meal.date, meal.meal), to: dates.map { Slot($0, into) })
    }
}
