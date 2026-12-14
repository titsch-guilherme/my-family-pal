import Foundation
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

    init(_ persona: FakeMenuPersona = .adult) {
        T.portuguese = true
        gateway = FakeMenuGateway(FakeMenuState(persona))
        useCases = MenuUseCases(gateway: gateway, clock: FixedMenuClock(fakeMenuToday))
    }

    /// The next week generated as a draft (the web's `stateWithDraft`).
    func withDraft() async -> MenuWorld {
        _ = try? await gateway.generateMenu(familyId: "familia-exemplo", weekStart: nextWeek, replaceExisting: false, includeLateSnack: false)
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
    /// Pick a recipe by name in "Trocar a receita".
    func choose(_ name: String) async {
        await openSwap()
        guard let o = recipeOptions.first(where: { $0.name == name }) else { return }
        await pick(o)
    }
}
