import Foundation
@testable import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-COMPRAS-008 (RN-ALI-COMPRAS-017): the shopping list opens from Receitas. Mocked layer: the SwiftUI
/// screens over the in-memory service, read with ViewInspector.
@MainActor @Suite(.serialized) struct RfAliCompras008Tests {
    init() { T.portuguese = true }

    /// Stands for the list of the menu module: a screen that only goes back.
    private let list: ShoppingListScreen = { back in AnyView(Button("Voltar da lista", action: back)) }

    private func hasList(_ view: some View) -> Bool { (try? view.inspect().find(viewWithAccessibilityLabel: "Lista de compras")) != nil }

    private func tapList(_ view: some View) throws {
        try view.inspect().find(MfpIconButton.self, where: { (try? $0.find(viewWithAccessibilityLabel: "Lista de compras")) != nil }).find(ViewType.Button.self).tap()
    }

    @Test("[RF-ALI-COMPRAS-008] C01 Ícone nas quatro seções - Receitas")
    func c01() async {
        #expect(hasList(RecipesListView(model: await RecipesWorld().list(), sectionNav: nil, snackbar: MfpSnackbarCenter(), onOpen: { _ in }, onOpenApp: { _ in },
                                        onCreate: {}, onList: {})))
    }

    @Test("[RF-ALI-COMPRAS-008] C03 Voltar para a seção de origem - Voltar da lista leva a Receitas")
    func c03() throws {
        let w = RecipesWorld()
        let flow = RecipesFlow()
        let root = RecipesRootView(useCases: w.useCases, changes: w.changes, flow: flow, shoppingList: list)
        try tapList(root)
        #expect(flow.stack == [.shopping])
        try root.inspect().find(button: "Voltar da lista").tap()
        #expect(flow.stack.isEmpty)
    }

    @Test("[RF-ALI-COMPRAS-008] C04 Tela interna não mostra o ícone - a receita aberta mostra Voltar e as ações, sem o ícone")
    func c04() async throws {
        let w = RecipesWorld()
        let m = RecipeDetailModel(recipeId: RecipesWorld.curry, useCases: w.useCases, changes: w.changes)
        await m.load()
        let view = RecipeDetailView(model: m, snackbar: MfpSnackbarCenter(), onBack: {}, onEdit: {}, onLog: nil)
        #expect((try? view.inspect().find(viewWithAccessibilityLabel: "Mais ações")) != nil)
        #expect(!hasList(view))
    }
}
