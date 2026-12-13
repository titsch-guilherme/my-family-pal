import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Root of Food → Diário: the day with the section selector, and the meal detail, nutrients, add food, targets,
/// restrictions and the food catalog screens stacked over it. `onDepthChange` tells the app when it leaves the root.
public struct DiaryRootView: View {
    let useCases: FoodsUseCases
    let changes: FoodsChanges
    let sectionNav: AnyView?
    let navigator: (any Navigator)?
    let onDepthChange: (Bool) -> Void
    @State private var flow: FoodsFlow
    @State private var model: DiaryModel
    @State private var models = FoodsScreenModels()
    @State private var add: AddFoodModel?
    @State private var snackbar = MfpSnackbarCenter()

    public init(useCases: FoodsUseCases, changes: FoodsChanges, flow: FoodsFlow = FoodsFlow(), sectionNav: AnyView? = nil,
                navigator: (any Navigator)? = nil, onDepthChange: @escaping (Bool) -> Void = { _ in }) {
        self.useCases = useCases; self.changes = changes; self.sectionNav = sectionNav; self.navigator = navigator
        self.onDepthChange = onDepthChange
        _flow = State(initialValue: flow)
        _model = State(initialValue: DiaryModel(useCases: useCases, changes: changes))
    }

    public var body: some View {
        screen
            .onChange(of: flow.stack) { _, stack in onDepthChange(!stack.isEmpty); prepare() }
            .onAppear {
                model.onNotice = { [snackbar] notice, undo in
                    if let undo { snackbar.show(MfpSnackbarMessage(noticeText(notice), actionLabel: T.nutritionUndo), action: undo) }
                    else { snackbar.show(MfpSnackbarMessage(noticeText(notice))) }
                }
                prepare()
                onDepthChange(!flow.stack.isEmpty)
            }
    }

    private func prepare() {
        models.prepare(flow.screen, useCases: useCases, changes: changes)
        if case .add(let meal) = flow.screen {
            if add == nil { add = AddFoodModel(useCases: useCases, changes: changes, meal: meal) }
        } else if !flow.stack.contains(where: { if case .add = $0 { true } else { false } }) {
            add = nil
        }
        if flow.screen == nil, let notice = changes.take() { snackbar.show(MfpSnackbarMessage(noticeText(notice))) }
    }

    @ViewBuilder private var screen: some View {
        switch flow.screen {
        case nil:
            DiaryDayView(model: model, sectionNav: sectionNav, snackbar: snackbar, navigator: navigator, onNavigate: { flow.push($0) })
        case .meal(let meal):
            MealDetailView(model: model, meal: meal, onBack: { flow.pop() }, onNavigate: { flow.push($0) })
        case .add:
            if let add {
                AddFoodView(model: add, snackbar: snackbar, navigator: navigator, onBack: { flow.pop() }, onNavigate: { flow.push($0) })
            }
        case .nutrients:
            NutrientsView(model: model, onBack: { flow.pop() })
        case .detail, .create, .edit, .measures, .allergens:
            FoodsCatalogScreen(screen: flow.screen!, models: models, snackbar: snackbar, flow: flow)
        default:
            FoodsPage(title: T.navDiary, onBack: { flow.pop() }) { FoodsLoading() }
        }
    }
}
