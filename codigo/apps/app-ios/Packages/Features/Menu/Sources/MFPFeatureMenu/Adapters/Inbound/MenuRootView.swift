import MFPDesignSystem
import SwiftUI

/// Root of Food → Cardápio: the week with the section selector, and the meal adjust and today's menu stacked over it.
/// `onDepthChange` tells the app when it leaves the root (the TabBar hides on stacked screens, RN-APP-NAV-006).
public struct MenuRootView: View {
    let useCases: MenuUseCases
    let changes: MenuChanges
    let flow: MenuFlow
    let sectionNav: AnyView?
    let onLink: ((MenuLink) -> Void)?
    let onDepthChange: (Bool) -> Void
    /// Toque no destino atual (RF-APP-NAV-003 C03): numa tela interna, volta à raiz da seção.
    @Environment(\.mfpReselections) private var reselections
    @State private var week: MenuWeekModel
    @State private var models = MenuScreenModels()
    @State private var snackbar = MfpSnackbarCenter()

    /// - Parameter onLink: the recipes, a new recipe or a member's targets (nil hides the buttons that lead there).
    public init(useCases: MenuUseCases, changes: MenuChanges, flow: MenuFlow = MenuFlow(), sectionNav: AnyView? = nil,
                onLink: ((MenuLink) -> Void)? = nil, onDepthChange: @escaping (Bool) -> Void = { _ in }) {
        self.useCases = useCases; self.changes = changes; self.flow = flow; self.sectionNav = sectionNav
        self.onLink = onLink; self.onDepthChange = onDepthChange
        _week = State(initialValue: MenuWeekModel(useCases: useCases, changes: changes))
    }

    public var body: some View {
        // The container is always there: on an empty view (the model of the screen comes in `prepare`) `onAppear` is lost when
        // the section opens straight on an inner screen, and the screen stays blank (DIV-1300).
        ZStack { screen }
            .onChange(of: flow.stack) { _, stack in onDepthChange(!stack.isEmpty); prepare() }
            .onChange(of: reselections) { _, _ in if !flow.stack.isEmpty { flow.stack = [] } }
            .onAppear { prepare(); onDepthChange(!flow.stack.isEmpty) }
    }

    private func prepare() {
        models.prepare(flow.stack, useCases: useCases, changes: changes)
        if flow.stack.isEmpty, let notice = changes.take() { snackbar.show(MfpSnackbarMessage(noticeText(notice))) }
    }

    @ViewBuilder private var screen: some View {
        switch flow.screen {
        case nil:
            MenuWeekView(model: week, sectionNav: sectionNav, snackbar: snackbar, onAdjust: { flow.push(.meal($0.date, $0.meal)) }, onLink: onLink)
        case .meal:
            if let m = models.meal { MenuMealView(model: m, snackbar: snackbar, onBack: { flow.pop() }).id(ObjectIdentifier(m)) } // DIV-1304
        case .today:
            if let t = models.today { MenuTodayView(model: t, onBack: { flow.pop() }, onOpenWeek: { flow.stack = [] }, onAdjust: { flow.push(.meal($0.date, $0.meal)) }) }
        }
    }
}

/// Models of the stacked screens, created on entering and kept while their screen is on the stack.
@MainActor @Observable
final class MenuScreenModels {
    var meal: MenuMealModel?
    var today: MenuTodayModel?

    func prepare(_ stack: [MenuScreen], useCases: MenuUseCases, changes: MenuChanges) {
        if case .meal(let d, let m) = stack.last {
            if meal?.date != d || meal?.mealSlot != m { meal = MenuMealModel(date: d, meal: m, useCases: useCases, changes: changes) }
        } else {
            meal = nil
        }
        if stack.contains(.today) { if today == nil { today = MenuTodayModel(useCases: useCases) } } else { today = nil }
    }
}
