import Foundation
import MFPStorage
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

// The example family of the prototype Cardapio (Guilherme, Marina and Lia; today 12/12/2026) over the in-memory gateway,
// as the Android `MenuWorld`. Tests drive the models and the text functions the screens use.

let week = MenuDay(2026, 12, 7)
let nextWeek = MenuDay(2026, 12, 14)

@MainActor
final class MenuWorld {
    let gateway: FakeMenuGateway
    let useCases: MenuUseCases
    let changes = MenuChanges()
    let plans = MenuPlanStore(cache: InMemoryCacheStore())

    /// `days`: what answers the preview of a day in the place of the gateway (`PrototypeDays`, in the captures).
    init(_ persona: FakeMenuPersona = .adult, days: (FakeMenuGateway) -> any MenuGateway = { $0 }) {
        T.portuguese = true
        gateway = FakeMenuGateway(FakeMenuState(persona))
        useCases = MenuUseCases(gateway: days(gateway), plans: plans, clock: FixedMenuClock(fakeMenuToday))
    }

    /// The next week generated as a draft (the web's `stateWithDraft`).
    func withDraft() async -> MenuWorld {
        _ = try? await gateway.generateMenu(familyId: "familia-exemplo", weekStart: nextWeek, replaceExisting: false, includeLateSnack: false, choices: nil)
        return self
    }

    func edit(_ change: @Sendable (inout FakeMenuState) -> Void) async { await gateway.edit(change) }
    func menu(_ weekStart: MenuDay) async -> WeeklyMenu? { await gateway.state.menus[weekStart] }
    func meal(_ date: MenuDay, _ meal: Meal) async -> MenuMeal? {
        await gateway.state.menus[MenuRules.mondayOf(date)]?.meals.first { $0.date == date && $0.meal == meal }
    }

    func week(_ weekStart: MenuDay? = nil) async -> MenuWeekModel {
        let m = MenuWeekModel(useCases: useCases, changes: changes)
        await m.load()
        if let weekStart { await m.goWeek(weekStart) }
        return m
    }

    func adjust(_ date: MenuDay, _ slot: Meal) async -> MenuMealModel {
        let m = MenuMealModel(date: date, meal: slot, useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    /// A plan of `nextWeek` left on this device by Guilherme.
    func keep(_ choices: [MealChoice], meals: [Meal] = PlanDraft.firstMeals, accepted: [String] = [], savedOn: MenuDay = fakeMenuToday, week: MenuDay = nextWeek) async -> MenuWorld {
        await plans.write(familyId: "familia-exemplo", memberId: "guilherme", PlanDraft(weekStart: week, meals: meals, choices: choices, accepted: accepted, savedOn: savedOn))
        return self
    }

    /// What is on this device of the plan.
    func kept(_ week: MenuDay = nextWeek) async -> PlanDraft? { await plans.read(familyId: "familia-exemplo", memberId: "guilherme", weekStart: week) }

    /// The step by step of `nextWeek`, on a day as whoever taps it in the bar of the days.
    func plan(_ step: MenuPlanModel.Step? = nil, resume: Bool = false) async -> MenuPlanModel {
        let m = MenuPlanModel(weekStart: nextWeek, resume: resume, useCases: useCases, changes: changes)
        await m.load()
        if let step { m.go(step) }
        await m.loadPreviews()
        return m
    }

    func today() async -> MenuTodayModel {
        let m = MenuTodayModel(useCases: useCases)
        await m.load()
        return m
    }
}

extension MenuWeekModel {
    var s: State? { state.value }
    /// Recipe names of the meal cards of the day on screen.
    var mealNames: [String] { MenuRules.mealsOf(menu, s?.day ?? fakeMenuToday).map(\.recipeName) }
    var line: String { s.map { MFmt.weekLine($0.weekStart, menu: menu) } ?? "" }
    var title: String { s.map { MFmt.weekTitle($0.weekStart, today: $0.today) } ?? "" }
    var warnings: [WarningView] { s.map { warningViews(menu?.warnings ?? [], context: $0.context) } ?? [] }
    var coverage: [CoverageRow] { s.map { coverageRows($0.context, menu?.coverage ?? [], date: $0.day) } ?? [] }
}

extension MenuMealModel {
    /// Pick a dish by name in "Escolher a receita". True: it was saved, and the screen is over.
    @discardableResult
    func choose(_ name: String) async -> Bool {
        await openSwap()
        guard let d = dishOptions(dishes.value ?? [], for: mealSlot, search: "").first(where: { $0.name == name }) else { return false }
        return await pick(d)
    }

    /// The bar of the serving, for a member.
    func setServing(_ memberId: String, _ servings: Double) {
        select(memberId)
        if let p = content?.adjustment?.portion(memberId) { set(p.with(servings: servings)) }
    }

    /// The bar of a flexible ingredient, for a member.
    func setAmount(_ memberId: String, _ foodId: String, _ amount: Double) {
        select(memberId)
        if let p = content?.adjustment?.portion(memberId) { set(p.with(foodId, amount)) }
    }

    func amount(_ memberId: String, _ foodId: String) -> Double? { content?.adjustment?.portion(memberId).amounts[foodId] }

    /// The day of who is being adjusted, as the panel says it.
    var impact: DayImpactTexts? { content.flatMap { s in s.adjustment.map { DayImpactTexts(s, $0, date: date) } } }

    /// The bar of a flexible ingredient of who is being adjusted.
    func bar(_ foodId: String) -> AmountBarTexts? {
        guard let s = content, let a = s.adjustment, let i = a.shown.flexible.first(where: { $0.foodId == foodId }) else { return nil }
        return AmountBarTexts(i, s.context, a.shown, a.portion(s.memberId), portionFor: a.portion)
    }
}
