import MFPDesignSystem
import MFPNavigation
import SwiftUI

// The search of the diary opened for a meal of the menu (RF-ALI-CARDAPIO-021, RN-ALI-CARDAPIO-027): the same screen picks the
// foods and hands them back, without the day, "Refeição" and quick calories. Prototype AdicionarAlimento, `cardapioBusca` on.

/// The meal the search picks foods for.
public struct MenuMealSearch: Equatable, Sendable {
    public let date: DiaryDay, meal: Meal
    /// How many items can still be picked (RN-ALI-CARDAPIO-026).
    public let room: Int
    /// "Trocar": one item in the place of another.
    public let swap: Bool
    public init(date: DiaryDay, meal: Meal, room: Int, swap: Bool = false) { self.date = date; self.meal = meal; self.room = room; self.swap = swap }
}

/// What a member does not eat; `own` is nil while it is not read, which is not "no restriction" (RN-ALI-RESTRICAO-006).
public struct MemberRestrictions: Equatable, Sendable {
    public let name: String, own: DietaryRestrictions?
}

extension FoodsUseCases {
    public func familyRestrictions(_ c: FoodsContext) async -> [MemberRestrictions] {
        await withTaskGroup(of: (Int, MemberRestrictions).self) { group in
            for (i, m) in c.members.enumerated() {
                group.addTask { (i, MemberRestrictions(name: m.displayName, own: try? await self.restrictions(c, member: m.memberId))) }
            }
            return await group.reduce(into: []) { $0.append($1) }.sorted { $0.0 < $1.0 }.map(\.1)
        }
    }

    /// One question about everything that goes into the meal, for everyone who eats it (RF-ALI-CARDAPIO-021 C07); nil when there
    /// is nothing to ask. Without the details of an item it throws, and nothing is to be used.
    public func menuWarning(_ c: FoodsContext, meal: Meal, items: [ItemToLog]) async throws -> RestrictionWarning? {
        async let table = familyRestrictions(c)
        let marks = try await withThrowingTaskGroup(of: (Int, ItemMarks).self) { group in
            for (i, item) in items.enumerated() {
                group.addTask {
                    if item.kind == .food {
                        let f = try await self.food(c, item.id)
                        return (i, ItemMarks(allergens: f.allergens, notForDiets: f.notForDiets))
                    }
                    let r = try await self.recipe(c, item.id)
                    return (i, ItemMarks(allergens: r.allergens, notForDiets: r.notForDiets, meals: r.meals))
                }
            }
            return try await group.reduce(into: []) { $0.append($1) }.sorted { $0.0 < $1.0 }.map(\.1)
        }
        let members = await table
        let conflicts = zip(items, marks).map { item, marks in
            let found = RestrictionConflict(item.name, marks, everyone: members)
            // RN-ALI-CARDAPIO-009: a recipe of other meals is said too; a food serves any meal (RN-ALI-CARDAPIO-027).
            return marks.fits(meal) ? found : RestrictionConflict(name: item.name, allergens: found.allergens, reasons: [DiaryFmt.otherMeal(marks.meals, meal)] + found.reasons)
        }.filter { !$0.reasons.isEmpty }
        let missing = members.filter { $0.own == nil }.map(\.name)
        let unread: String? = if members.isEmpty || !c.membersKnown { T.menuRestrictionsUnreadAll } else {
            switch missing.count {
            case 0: nil
            case 1: T.menuRestrictionsUnread(missing[0])
            default: T.menuRestrictionsUnreadMany(Fmt.joinNames(missing))
            }
        }
        return conflicts.isEmpty && unread == nil ? nil : RestrictionWarning(conflicts: conflicts, total: items.count, unread: unread)
    }
}

/// What the details of an item say about who can eat it, and when.
struct ItemMarks: Sendable {
    var allergens: [String], notForDiets: [String]
    /// Only of a recipe; empty is any meal.
    var meals: [Meal] = []
    func fits(_ meal: Meal) -> Bool { meals.isEmpty || meals.contains(meal) || (meal == .lateSnack && meals.contains(.afternoonSnack)) }
}

extension RestrictionConflict {
    /// The reasons of each member who eats the meal, one after the other.
    init(_ name: String, _ marks: ItemMarks, everyone: [MemberRestrictions]) {
        let found = everyone.compactMap { m in
            m.own.map { RestrictionConflict(name, allergens: marks.allergens, notForDiets: marks.notForDiets, own: $0, member: m.name) }
        }
        self.init(name: name, allergens: marks.allergens.filter { a in found.contains { $0.allergens.contains(a) } }, reasons: found.flatMap(\.reasons))
    }
}

/// The search over the menu, with the reader and "Cadastrar alimento" stacked over it: what was chosen stays meanwhile.
struct MenuSearchView: View {
    let useCases: FoodsUseCases
    let changes: FoodsChanges
    let navigator: (any Navigator)?
    let onBack: () -> Void
    @State private var model: AddFoodModel
    @State private var flow = FoodsFlow()
    @State private var models = FoodsScreenModels()
    @State private var snackbar = MfpSnackbarCenter()

    init(useCases: FoodsUseCases, changes: FoodsChanges, search: MenuMealSearch, navigator: (any Navigator)?, onPicked: @escaping ([Chosen]) -> Void,
         onBack: @escaping () -> Void) {
        self.useCases = useCases; self.changes = changes; self.navigator = navigator; self.onBack = onBack
        _model = State(initialValue: AddFoodModel(useCases: useCases, changes: changes, menu: search, onPicked: onPicked))
    }

    var body: some View {
        ZStack {
            if let screen = flow.screen {
                FoodsCatalogScreen(screen: screen, models: models, snackbar: snackbar, flow: flow)
            } else {
                AddFoodView(model: model, snackbar: snackbar, navigator: navigator, onBack: onBack, onNavigate: { flow.push($0) })
            }
        }
        .onChange(of: flow.stack) { _, _ in
            models.prepare(flow.screen, useCases: useCases, changes: changes)
            if flow.screen == nil, changes.notice == .saved { _ = changes.take(); snackbar.show(MfpSnackbarMessage(noticeText(.saved))) }
        }
    }
}
