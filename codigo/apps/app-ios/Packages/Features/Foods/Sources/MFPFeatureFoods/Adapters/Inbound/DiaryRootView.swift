import MFPDesignSystem
import MFPNavigation
import MFPNetworking
import SwiftUI

/// Root of Food → Diário: the day with the section selector, and the meal detail, nutrients, add food, targets,
/// restrictions and the food catalog screens stacked over it. `onDepthChange` tells the app when it leaves the root.
public struct DiaryRootView: View {
    let useCases: FoodsUseCases
    let changes: FoodsChanges
    let sectionNav: AnyView?
    /// The shopping list over this section, with how to come back (RF-ALI-COMPRAS-008); nil hides its icon.
    let shoppingList: ShoppingListScreen?
    let navigator: (any Navigator)?
    let onDepthChange: (Bool) -> Void
    /// Toque no destino atual (RF-APP-NAV-003 C03): numa tela interna, volta à raiz da seção.
    @Environment(\.mfpReselections) private var reselections
    @State private var flow: FoodsFlow
    @State private var model: DiaryModel
    @State private var models = FoodsScreenModels()
    @State private var add: AddFoodModel?
    @State private var targets: TargetsModel?
    @State private var targetsEdit: TargetsModel?
    @State private var targetsSuggest: TargetsSuggestModel?
    @State private var restrictions: RestrictionsModel?
    @State private var restrictionsEdit: RestrictionsModel?
    @State private var snackbar = MfpSnackbarCenter()

    public init(useCases: FoodsUseCases, changes: FoodsChanges, flow: FoodsFlow = FoodsFlow(), sectionNav: AnyView? = nil, shoppingList: ShoppingListScreen? = nil,
                navigator: (any Navigator)? = nil, connectivity: (any ConnectivityMonitor)? = nil, onDepthChange: @escaping (Bool) -> Void = { _ in }) {
        self.useCases = useCases; self.changes = changes; self.sectionNav = sectionNav; self.shoppingList = shoppingList; self.navigator = navigator
        self.onDepthChange = onDepthChange
        _flow = State(initialValue: flow)
        let model = DiaryModel(useCases: useCases, changes: changes)
        model.connectivity = connectivity
        _model = State(initialValue: model)
    }

    public var body: some View {
        // The container is always there: on an empty view (the model of the screen comes in `prepare`) `onAppear` is lost when
        // the section opens straight on an inner screen, and the screen stays blank (DIV-1300).
        ZStack { screen }
            .onChange(of: flow.stack) { _, stack in onDepthChange(!stack.isEmpty); prepare() }
            // Logged after its screen was left: the day on screen shows it (RN-ALI-DIARIO-024).
            .onChange(of: changes.said) { _, said in if said?.logged == true { Task { await model.load() } } }
            // "Ver diário" of that notice: the day it was logged on, and not the screen open over the diary.
            .onChange(of: changes.dayAsks) { _, _ in
                flow.stack = []
                Task { await model.followAsked() }
            }
            // Who was on screen left the family (DIV-2148).
            .onChange(of: changes.departures) { _, _ in flow.popToMemberChoice() }
            .onChange(of: reselections) { _, _ in if !flow.stack.isEmpty { flow.stack = [] } }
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
        } else if case .logRecipe(let id) = flow.screen {
            if add == nil { add = AddFoodModel(useCases: useCases, changes: changes, recipeId: id) }
        } else if !flow.stack.contains(where: { switch $0 { case .add, .logRecipe: true; default: false } }) {
            add = nil
        }
        // Each settings screen keeps its model while it is on the stack; an edit screen starts fresh each time.
        let stack = flow.stack
        if stack.contains(.targets) || stack.contains(.targetsHistory) || stack.contains(.targetsDaily) { if targets == nil { targets = TargetsModel(useCases: useCases, changes: changes) } } else { targets = nil }
        if flow.screen == .targetsEdit { if targetsEdit == nil { targetsEdit = TargetsModel(useCases: useCases, changes: changes, choosesMember: false) } } else { targetsEdit = nil }
        if stack.contains(.targetsCalculate) { if targetsSuggest == nil { targetsSuggest = TargetsSuggestModel(useCases: useCases, changes: changes) } } else { targetsSuggest = nil }
        if stack.contains(.restrictions) { if restrictions == nil { restrictions = RestrictionsModel(useCases: useCases, changes: changes) } } else { restrictions = nil }
        if flow.screen == .restrictionsDiet || flow.screen == .restrictionsAllergies {
            if restrictionsEdit == nil { restrictionsEdit = RestrictionsModel(useCases: useCases, changes: changes, choosesMember: false) }
        } else {
            restrictionsEdit = nil
        }
        // "Alimento salvo." shows where the food was created from, not later in the diary (DIV-1311).
        if case .add = flow.screen, changes.notice == .saved { _ = changes.take(); snackbar.show(MfpSnackbarMessage(noticeText(.saved))) }
        if flow.screen == nil, let notice = changes.take() { snackbar.show(MfpSnackbarMessage(noticeText(notice))) }
    }

    @ViewBuilder private var screen: some View {
        switch flow.screen {
        case nil:
            DiaryDayView(model: model, sectionNav: sectionNav, snackbar: snackbar, navigator: navigator, onNavigate: { flow.push($0) },
                         onList: shoppingList.map { _ in { flow.push(.shopping) } })
        case .shopping:
            shoppingList?({ flow.pop() })
        case .meal(let meal):
            MealDetailView(model: model, meal: meal, onBack: { flow.pop() }, onNavigate: { flow.push($0) })
        case .add, .logRecipe:
            if let add {
                AddFoodView(model: add, snackbar: snackbar, navigator: navigator, onBack: { flow.pop() }, onNavigate: { flow.push($0) })
            }
        case .targets:
            if let targets { TargetsView(model: targets, snackbar: snackbar, onBack: { flow.pop() }, onNavigate: { flow.push($0) }) }
        case .targetsEdit:
            if let targetsEdit { TargetsEditView(model: targetsEdit, onBack: { flow.pop() }) }
        case .targetsCalculate:
            if let targetsSuggest { TargetsSuggestView(model: targetsSuggest, onBack: { flow.pop() }, onNavigate: { flow.push($0) }) }
        case .targetsHistory:
            if let targets { TargetsHistoryView(model: targets, onBack: { flow.pop() }) }
        case .targetsDaily:
            if let targets { DailyFoodsView(model: targets, onBack: { flow.pop() }) }
        case .restrictions:
            if let restrictions { RestrictionsView(model: restrictions, snackbar: snackbar, onBack: { flow.pop() }, onNavigate: { flow.push($0) }) }
        case .restrictionsDiet:
            if let restrictionsEdit { DietView(model: restrictionsEdit, onBack: { flow.pop() }) }
        case .restrictionsAllergies:
            if let restrictionsEdit { AllergiesView(model: restrictionsEdit, onBack: { flow.pop() }) }
        case .nutrients:
            NutrientsView(model: model, onBack: { flow.pop() })
        case .editEntry(let id):
            if let day = model.day, let entry = day.diary.value?.entries.first(where: { $0.entryId == id }) {
                EditEntryPage(model: model, entry: entry, who: DiaryFmt.who(day, entry), close: { flow.pop(.editEntry(id)); model.clearError() })
            } else if model.day?.diary.value != nil {
                // The entry left the day while "Alterar registro" was open (someone else removed it): back to the diary.
                Color.clear.onAppear { flow.pop(); model.clearError() }
            } else {
                FoodsPage(title: T.diaryEditEntry, onBack: { flow.pop() }) { FoodsLoading(shape: .item, what: T.diaryEditEntry) }
            }
        case .detail, .create, .edit, .measures, .allergens, .menuMeals:
            FoodsCatalogScreen(screen: flow.screen!, models: models, snackbar: snackbar, flow: flow)
        default:
            FoodsPage(title: T.navDiary, onBack: { flow.pop() }) { FoodsLoading(shape: .item, what: T.navDiary) }
        }
    }
}
