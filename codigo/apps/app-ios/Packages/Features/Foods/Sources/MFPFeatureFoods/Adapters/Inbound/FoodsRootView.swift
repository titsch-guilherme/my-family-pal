import MFPDesignSystem
import SwiftUI

/// The family's shopping list drawn over a section; it receives how to go back to it. The app gives it, from the menu module.
public typealias ShoppingListScreen = @MainActor (_ onBack: @escaping () -> Void) -> AnyView

/// Root of Food → Alimentos: the catalog with the section selector, and the detail, form, measures and allergens
/// stacked over it. `onDepthChange` tells the app when it leaves the root (the TabBar hides on detail screens,
/// RN-APP-NAV-006).
public struct FoodsRootView: View {
    let useCases: FoodsUseCases
    let changes: FoodsChanges
    let sectionNav: AnyView?
    /// The shopping list over this section, with how to come back (RF-ALI-COMPRAS-008); nil hides its icon.
    let shoppingList: ShoppingListScreen?
    let onDepthChange: (Bool) -> Void
    /// The form or the reader another section opened (Cadastrar alimento and Código de barras from a recipe) closed: the food
    /// registered or found, or nil when cancelled.
    let onCreateDone: ((String?) -> Void)?
    /// Toque no destino atual (RF-APP-NAV-003 C03): numa tela interna, volta à raiz da seção.
    @Environment(\.mfpReselections) private var reselections
    @State private var flow: FoodsFlow
    @State private var list: FoodsListModel
    @State private var models = FoodsScreenModels()
    @State private var snackbar = MfpSnackbarCenter()

    public init(useCases: FoodsUseCases, changes: FoodsChanges, flow: FoodsFlow = FoodsFlow(), sectionNav: AnyView? = nil, shoppingList: ShoppingListScreen? = nil,
                onDepthChange: @escaping (Bool) -> Void = { _ in }, onCreateDone: ((String?) -> Void)? = nil) {
        self.useCases = useCases; self.changes = changes; self.sectionNav = sectionNav; self.shoppingList = shoppingList; self.onDepthChange = onDepthChange
        self.onCreateDone = onCreateDone
        flow.asked = onCreateDone != nil
        _flow = State(initialValue: flow)
        _list = State(initialValue: FoodsListModel(useCases: useCases, changes: changes))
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
        models.prepare(flow.screen, asked: flow.answersRequest, useCases: useCases, changes: changes)
        if let notice = changes.take() { snackbar.show(MfpSnackbarMessage(noticeText(notice))) }
    }

    @ViewBuilder private var screen: some View {
        switch flow.screen {
        case nil:
            FoodsListView(model: list, sectionNav: sectionNav, snackbar: snackbar, onOpen: { flow.push(.detail($0)) }, onCreate: { flow.push(.create(barcode: nil)) },
                          onBarcode: { flow.push(.barcode) }, onList: shoppingList.map { _ in { flow.push(.shopping) } })
        case .shopping:
            shoppingList?({ flow.pop() })
        default:
            FoodsCatalogScreen(screen: flow.screen!, models: models, snackbar: snackbar, flow: flow, onCreateDone: onCreateDone.map { done in
                { id in
                    _ = changes.take() // the section that asked shows the food itself
                    done(id)
                }
            })
        }
    }
}

/// Models of the catalog screens stacked over a section (detail, form, measures, allergens), created on entering.
@MainActor @Observable
final class FoodsScreenModels {
    var detail: FoodDetailModel?
    var form: FoodFormModel?
    var family: FamilyFoodModel?
    var barcode: FoodBarcodeModel?

    /// `asked`: another section waits for the food of this screen.
    func prepare(_ screen: FoodsScreen?, asked: Bool = false, useCases: FoodsUseCases, changes: FoodsChanges) {
        switch screen {
        case .detail(let id): if detail?.foodId != id { detail = FoodDetailModel(foodId: id, useCases: useCases, changes: changes) }
        case .create(let code): if form == nil || form?.foodId != nil || form?.barcode != code { form = FoodFormModel(foodId: nil, barcode: code, byLabel: asked && code != nil, useCases: useCases, changes: changes) }
        case .edit(let id): if form?.foodId != id || form?.saved == true { form = FoodFormModel(foodId: id, useCases: useCases, changes: changes) }
        case .measures(let id), .allergens(let id): family = FamilyFoodModel(foodId: id, useCases: useCases, changes: changes)
        case .menuMeals(let id): family = FamilyFoodModel(foodId: id, baseAllowed: true, useCases: useCases, changes: changes)
        case .barcode: if barcode == nil { barcode = FoodBarcodeModel(useCases: useCases, changes: changes) }
        default: break
        }
        if case .create = screen {} else if case .edit = screen {} else { form = nil }
        if screen != .barcode { barcode = nil }
    }
}

/// One stacked catalog screen.
struct FoodsCatalogScreen: View {
    let screen: FoodsScreen
    let models: FoodsScreenModels
    let snackbar: MfpSnackbarCenter
    let flow: FoodsFlow
    var onCreateDone: ((String?) -> Void)?

    // The screen belongs to its model: `prepare` may change the model after the screen is already there, and only a new
    // screen loads again (DIV-1304).
    var body: some View {
        switch screen {
        case .detail:
            if let m = models.detail { FoodDetailView(model: m, snackbar: snackbar, onBack: { flow.pop() }, onNavigate: { flow.push($0) }).id(ObjectIdentifier(m)) }
        case .create, .edit:
            if let m = models.form { FoodFormView(model: m, onBack: { if let onCreateDone, flow.answersRequest { onCreateDone(m.savedId) } else { flow.pop() } }).id(ObjectIdentifier(m)) }
        case .measures:
            if let m = models.family { FoodMeasuresView(model: m, snackbar: snackbar, onBack: { flow.pop() }).id(ObjectIdentifier(m)) }
        case .allergens:
            if let m = models.family { FoodAllergensView(model: m, onBack: { flow.pop() }).id(ObjectIdentifier(m)) }
        case .menuMeals:
            if let m = models.family { FoodMenuMealsView(model: m, onBack: { flow.pop() }).id(ObjectIdentifier(m)) }
        case .barcode:
            if let m = models.barcode { FoodBarcodeView(model: m, snackbar: snackbar, onBack: closeReader, onReplace: replaceReader) }
        default:
            EmptyView()
        }
    }

    /// Without a food, who asked for it stays as it was (RF-ALI-RECEITA-013 C05).
    private func closeReader() {
        if let onCreateDone, flow.answersRequest { onCreateDone(nil) } else { flow.pop() }
    }

    /// The food found is the answer of who asked; the form with the code answers when it closes.
    private func replaceReader(_ next: FoodsScreen) {
        if case .detail(let foodId) = next, let onCreateDone, flow.answersRequest { onCreateDone(foodId) } else { flow.replace(next) }
    }
}
