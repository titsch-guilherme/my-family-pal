import Foundation
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

// The example family of the prototypes (Guilherme, Marina and Lia) over the in-memory gateway, as the Android
// `RecipesWorld`. Tests drive the models and the text functions the screens use.

@MainActor
final class RecipesWorld {
    static let curry = "receita-frango-ao-curry-com-arroz"
    static let omelete = "receita-omelete-de-legumes"
    /// "Feijão caseiro", a recipe of the app.
    static let beans = "receita-feijao-caseiro"

    let gateway: FakeRecipesGateway
    let useCases: RecipesUseCases
    let changes = RecipesChanges()

    init(_ persona: FakeRecipesPersona = .adult, edit: (@Sendable (inout FakeRecipesState) -> Void)? = nil) {
        T.portuguese = true
        var state = FakeRecipesState(persona)
        edit?(&state)
        gateway = FakeRecipesGateway(state)
        useCases = RecipesUseCases(gateway: gateway)
    }

    func state() async -> FakeRecipesState { await gateway.state }
    func recipe(_ id: String) async -> RecipeDetail? { await gateway.state.recipes.first { $0.recipeId == id } }

    func list() async -> RecipesListModel {
        let m = RecipesListModel(useCases: useCases, changes: changes)
        m.debounce = .zero
        await m.load()
        return m
    }

    func detail(_ id: String = curry) async -> RecipeDetailModel {
        let m = RecipeDetailModel(recipeId: id, useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    func app(_ id: String) async -> AppRecipeModel {
        let m = AppRecipeModel(baseRecipeId: id, useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    func form(_ id: String? = nil) async -> RecipeFormModel {
        let m = RecipeFormModel(recipeId: id, useCases: useCases, changes: changes)
        m.debounce = .zero
        await m.load()
        return m
    }
}

extension RecipesListModel {
    func type(_ text: String) async {
        setText(text)
        await searchTask?.value
    }
    var names: [String] { state.value?.items.map(\.name) ?? [] }
    var appNames: [String] { state.value?.appItems.map(\.recipe.name) ?? [] }
    /// "Do app", and its list read.
    func openApp() async {
        toggleApp()
        await searchTask?.value
    }
}

extension RecipeFormModel {
    func search(_ text: String) async {
        setSearchText(text)
        await searchTask?.value
    }

    /// "Adicionar ingrediente", search, pick the food by name, type the quantity and add it.
    func addIngredient(_ search: String, _ name: String, _ quantity: String, measure: String? = nil) async {
        openSearch()
        await self.search(search)
        guard let f = foods?.value?.first(where: { $0.name == name }) else { return }
        await chooseFood(f.foodId)
        if let measure { self.quantity?.measureId = measure }
        self.quantity?.text = quantity
        doneIngredient()
    }
}
