import MFPDesignSystem
import SwiftUI

/// The family's shopping list drawn over a section; it receives how to go back to it. The app gives it, from the menu module.
public typealias ShoppingListScreen = @MainActor (_ onBack: @escaping () -> Void) -> AnyView

/// Root of Food → Receitas: the list with the section selector, and the detail and the form stacked over it.
/// `onDepthChange` tells the app when it leaves the root (the TabBar hides on stacked screens, RN-APP-NAV-006).
public struct RecipesRootView: View {
    let useCases: RecipesUseCases
    let changes: RecipesChanges
    let flow: RecipesFlow
    let sectionNav: AnyView?
    /// The shopping list over this section, with how to come back (RF-ALI-COMPRAS-008); nil hides its icon.
    let shoppingList: ShoppingListScreen?
    let onLog: ((String) -> Void)?
    let onCreateFood: (() -> Void)?
    let onReadBarcode: (() -> Void)?
    let onDepthChange: (Bool) -> Void
    /// Toque no destino atual (RF-APP-NAV-003 C03): numa tela interna, volta à raiz da seção.
    @Environment(\.mfpReselections) private var reselections
    let initial: [RecipesScreen]
    @State private var list: RecipesListModel
    @State private var models = RecipesScreenModels()
    @State private var snackbar = MfpSnackbarCenter()

    /// - Parameters:
    ///   - onLog: "Registrar no diário" with the recipe (nil hides it).
    ///   - onCreateFood: "Cadastrar alimento" while choosing an ingredient (nil hides it).
    ///   - onReadBarcode: "Código de barras" while choosing an ingredient (nil hides it).
    ///   - meal: the meal group the list opens on (`breakfast`, `lunchAndDinner`, `snacks`; the menu guide).
    public init(useCases: RecipesUseCases, changes: RecipesChanges, flow: RecipesFlow = RecipesFlow(), sectionNav: AnyView? = nil, shoppingList: ShoppingListScreen? = nil,
                onLog: ((String) -> Void)? = nil, onCreateFood: (() -> Void)? = nil, onReadBarcode: (() -> Void)? = nil,
                initial: [RecipesScreen] = [], meal: String? = nil, onDepthChange: @escaping (Bool) -> Void = { _ in }) {
        self.useCases = useCases; self.changes = changes; self.flow = flow; self.sectionNav = sectionNav; self.shoppingList = shoppingList
        self.onLog = onLog; self.onCreateFood = onCreateFood; self.onReadBarcode = onReadBarcode; self.initial = initial; self.onDepthChange = onDepthChange
        _list = State(initialValue: RecipesListModel(useCases: useCases, changes: changes, meal: meal))
    }

    public var body: some View {
        // The container is always there: on an empty view (the model of the screen comes in `prepare`) `onAppear` is lost when
        // the section opens straight on an inner screen, and the screen stays blank (DIV-1300).
        ZStack { screen }
            .onChange(of: flow.stack) { _, stack in onDepthChange(!stack.isEmpty); prepare() }
            .onChange(of: reselections) { _, _ in if !flow.stack.isEmpty { flow.stack = [] } }
            .onAppear {
                // Opened by another section on a given screen (Nova receita from the menu).
                if !initial.isEmpty { flow.stack = initial }
                prepare()
                onDepthChange(!flow.stack.isEmpty)
            }
    }

    private func prepare() {
        models.prepare(flow.stack, useCases: useCases, changes: changes)
        if let notice = changes.take() { snackbar.show(MfpSnackbarMessage(noticeText(notice))) }
    }

    @ViewBuilder private var screen: some View {
        switch flow.screen {
        case nil:
            RecipesListView(model: list, sectionNav: sectionNav, snackbar: snackbar, onOpen: { flow.push(.detail($0)) },
                            onOpenApp: { flow.push(.app($0)) }, onCreate: { flow.push(.create) }, onList: shoppingList.map { _ in { flow.push(.shopping) } })
        case .shopping:
            shoppingList?({ flow.pop() })
        case .detail(let id):
            if let m = models.details[id] {
                RecipeDetailView(model: m, snackbar: snackbar, onBack: { flow.pop() }, onEdit: { flow.push(.edit(id)) },
                                 onLog: onLog.map { log in { log(id) } })
            }
        case .app(let id):
            if let m = models.apps[id] {
                AppRecipeView(model: m, snackbar: snackbar, onBack: { flow.pop() }, onOpenFamily: { flow.push(.detail($0)) })
            }
        case .create, .edit:
            if let m = models.form {
                RecipeFormView(model: m, snackbar: snackbar, onBack: { flow.pop() }, onCreated: { flow.replace(.detail($0)) }, onCreateFood: onCreateFood,
                               onReadBarcode: onReadBarcode)
                    .id(ObjectIdentifier(m)) // a new model is a new screen, which loads it (DIV-1304)
            }
        }
    }
}

/// Models of the stacked screens, created on entering and kept while their screen is on the stack.
@MainActor @Observable
final class RecipesScreenModels {
    var details: [String: RecipeDetailModel] = [:]
    var apps: [String: AppRecipeModel] = [:]
    var form: RecipeFormModel?

    func prepare(_ stack: [RecipesScreen], useCases: RecipesUseCases, changes: RecipesChanges) {
        var keep: Set<String> = []
        for screen in stack {
            if case .detail(let id) = screen {
                keep.insert(id)
                if details[id] == nil { details[id] = RecipeDetailModel(recipeId: id, useCases: useCases, changes: changes) }
            }
        }
        details = details.filter { keep.contains($0.key) }
        let appIds = stack.compactMap { if case .app(let id) = $0 { id } else { nil } }
        for id in appIds where apps[id] == nil { apps[id] = AppRecipeModel(baseRecipeId: id, useCases: useCases, changes: changes) }
        apps = apps.filter { appIds.contains($0.key) }
        switch stack.last {
        case .create: if form == nil || form?.recipeId != nil { form = RecipeFormModel(recipeId: nil, useCases: useCases, changes: changes) }
        case .edit(let id): if form?.recipeId != id { form = RecipeFormModel(recipeId: id, useCases: useCases, changes: changes) }
        default: form = nil
        }
    }
}
