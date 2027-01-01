import MFPDesignSystem
import MFPNetworking
import SwiftUI

/// The search of foods and recipes opened for a meal (RN-ALI-CARDAPIO-027).
public struct MenuSearchRequest: Equatable, Sendable {
    public let date: MenuDay, meal: Meal
    /// How many items still fit in the meal.
    public let room: Int
    /// "Trocar": picks one item, in the place of another.
    public let swap: Bool
}

/// The Diary's search for a meal of the menu, with what to do with what was picked and how to go back. The app gives it, from
/// the foods module.
public typealias MenuSearchScreen = @MainActor (_ request: MenuSearchRequest, _ onPicked: @escaping ([PickedItem]) -> Void, _ onBack: @escaping () -> Void) -> AnyView

/// Root of Food → Cardápio: the week with the section selector, and the meal adjust, today's menu and the shopping list
/// stacked over it, with the step-by-step plan.
/// `onDepthChange` tells the app when it leaves the root (the TabBar hides on stacked screens, RN-APP-NAV-006).
public struct MenuRootView: View {
    let useCases: MenuUseCases
    let shopping: ShoppingUseCases
    let connectivity: any ConnectivityMonitor
    let changes: MenuChanges
    let flow: MenuFlow
    let searchScreen: MenuSearchScreen
    let sectionNav: AnyView?
    let onLink: ((MenuLink) -> Void)?
    let onDepthChange: (Bool) -> Void
    /// Toque no destino atual (RF-APP-NAV-003 C03): numa tela interna, volta à raiz da seção.
    @Environment(\.mfpReselections) private var reselections
    @State private var week: MenuWeekModel
    @State private var models = MenuScreenModels()
    @State private var snackbar = MfpSnackbarCenter()

    /// - Parameter onLink: the recipes, a new recipe or a member's targets (nil hides the buttons that lead there).
    public init(useCases: MenuUseCases, shopping: ShoppingUseCases, connectivity: any ConnectivityMonitor, changes: MenuChanges,
                flow: MenuFlow = MenuFlow(), search: @escaping MenuSearchScreen, sectionNav: AnyView? = nil,
                onLink: ((MenuLink) -> Void)? = nil, onDepthChange: @escaping (Bool) -> Void = { _ in }) {
        self.useCases = useCases; self.shopping = shopping; self.connectivity = connectivity; self.changes = changes; self.flow = flow; searchScreen = search; self.sectionNav = sectionNav
        self.onLink = onLink; self.onDepthChange = onDepthChange
        _week = State(initialValue: MenuWeekModel(useCases: useCases, changes: changes))
    }

    public var body: some View {
        // The container is always there: on an empty view (the model of the screen comes in `prepare`) `onAppear` is lost when
        // the section opens straight on an inner screen, and the screen stays blank (DIV-1300).
        ZStack {
            // The page stays under the search, where it was scrolled to.
            let searching = models.meal?.search ?? models.plan?.search
            screen.opacity(searching == nil ? 1 : 0).allowsHitTesting(searching == nil).accessibilityHidden(searching != nil)
            if let searching { searchScreen(searching, picked, { models.meal?.closeSearch(); models.plan?.closeSearch() }) }
        }
            .onChange(of: flow.stack) { _, stack in onDepthChange(!stack.isEmpty); prepare() }
            .onChange(of: reselections) { _, _ in if !flow.stack.isEmpty { flow.stack = [] } }
            .onAppear { prepare(); onDepthChange(!flow.stack.isEmpty) }
    }

    private func prepare() {
        models.prepare(flow.stack, useCases: useCases, changes: changes)
        models.prepareShopping(flow.stack) { ShoppingModel(useCases: shopping, connectivity: connectivity) }
        if flow.stack.isEmpty, let notice = changes.take() { showMenuNotice(notice, snackbar, onList: openList) }
    }

    private func picked(_ foods: [PickedItem]) {
        Task {
            if let meal = models.meal { if await meal.use(foods) { flow.pop() } } else { await models.plan?.use(foods) }
        }
    }

    private func openList() { if flow.screen != .shopping { flow.push(.shopping) } }

    @ViewBuilder private var screen: some View {
        switch flow.screen {
        case nil:
            MenuWeekView(model: week, sectionNav: sectionNav, snackbar: snackbar, onAdjust: { flow.push(.meal($0.date, $0.meal)) }, onLink: onLink,
                         onPlan: { flow.push(.plan($0, resume: $1)) }, onList: openList)
        case .meal:
            if let m = models.meal { MenuMealView(model: m, snackbar: snackbar, onBack: { flow.pop() }).id(ObjectIdentifier(m)) } // DIV-1304
        case .plan:
            if let p = models.plan {
                MenuPlanView(model: p) {
                    let planned = p.weekStart
                    flow.pop()
                    Task { await week.goWeek(planned) }
                }
                .id(ObjectIdentifier(p))
            }
        case .today:
            if let t = models.today { MenuTodayView(model: t, onBack: { flow.pop() }, onOpenWeek: { flow.stack = [] }, onAdjust: { flow.push(.meal($0.date, $0.meal)) }) }
        case .shopping:
            if let s = models.shopping { ShoppingView(model: s, snackbar: snackbar, onBack: { flow.pop() }, onViewMenu: { flow.stack = [] }) }
        }
    }
}

/// The shopping list over another section of Alimentação (RF-ALI-COMPRAS-008): "Voltar" goes back to that section.
struct ShoppingListRootView: View {
    let onBack: () -> Void
    let onViewMenu: () -> Void
    @State private var model: ShoppingModel
    @State private var snackbar = MfpSnackbarCenter()

    init(useCases: ShoppingUseCases, connectivity: any ConnectivityMonitor, onBack: @escaping () -> Void, onViewMenu: @escaping () -> Void) {
        self.onBack = onBack; self.onViewMenu = onViewMenu
        _model = State(initialValue: ShoppingModel(useCases: useCases, connectivity: connectivity))
    }

    var body: some View { ShoppingView(model: model, snackbar: snackbar, onBack: onBack, onViewMenu: onViewMenu) }
}

/// Models of the stacked screens, created on entering and kept while their screen is on the stack.
@MainActor @Observable
final class MenuScreenModels {
    var meal: MenuMealModel?
    var today: MenuTodayModel?
    var plan: MenuPlanModel?
    var shopping: ShoppingModel?

    func prepare(_ stack: [MenuScreen], useCases: MenuUseCases, changes: MenuChanges) {
        if case .meal(let d, let m) = stack.last {
            if meal?.date != d || meal?.mealSlot != m { meal = MenuMealModel(date: d, meal: m, useCases: useCases, changes: changes) }
        } else {
            meal = nil
        }
        if case .plan(let w, let resume) = stack.last {
            if plan == nil { plan = MenuPlanModel(weekStart: w, resume: resume, useCases: useCases, changes: changes) }
        } else {
            plan = nil
        }
        if stack.contains(.today) { if today == nil { today = MenuTodayModel(useCases: useCases) } } else { today = nil }
    }

    func prepareShopping(_ stack: [MenuScreen], _ make: () -> ShoppingModel) {
        if stack.contains(.shopping) { if shopping == nil { shopping = make() } } else { shopping = nil }
    }
}
