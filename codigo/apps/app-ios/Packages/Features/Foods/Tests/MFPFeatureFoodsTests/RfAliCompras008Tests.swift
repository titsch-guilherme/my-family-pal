import Foundation
@testable import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RF-ALI-COMPRAS-008 (RN-ALI-COMPRAS-017): the shopping list opens from Diário and Alimentos. Mocked layer: the SwiftUI
/// screens over the in-memory service, read with ViewInspector.
@MainActor @Suite(.serialized) struct RfAliCompras008Tests {
    init() { T.portuguese = true }

    /// Stands for the list of the menu module: a screen that only goes back.
    private let list: ShoppingListScreen = { back in AnyView(Button("Voltar da lista", action: back)) }

    private func hasList(_ view: some View) -> Bool { (try? view.inspect().find(viewWithAccessibilityLabel: "Lista de compras")) != nil }

    private func tapList(_ view: some View) throws {
        try view.inspect().find(MfpIconButton.self, where: { (try? $0.find(viewWithAccessibilityLabel: "Lista de compras")) != nil }).find(ViewType.Button.self).tap()
    }

    private func diary(_ model: DiaryModel) -> DiaryDayView {
        DiaryDayView(model: model, sectionNav: nil, snackbar: MfpSnackbarCenter(), navigator: nil, onNavigate: { _ in }, onList: {})
    }

    @Test("[RF-ALI-COMPRAS-008] C01 Ícone nas quatro seções - Alimentos e Diário, também antes de carregar")
    func c01() async throws {
        let w = FoodsWorld()
        #expect(hasList(FoodsListView(model: await w.list(), sectionNav: nil, snackbar: MfpSnackbarCenter(), onOpen: { _ in }, onCreate: {}, onList: {})))
        #expect(hasList(diary(DiaryModel(useCases: w.useCases, changes: w.changes))))
    }

    @Test("[RF-ALI-COMPRAS-008] C02 Abrir a lista pelo Diário - o ícone abre a lista")
    func c02() throws {
        let w = FoodsWorld()
        let flow = FoodsFlow()
        let root = DiaryRootView(useCases: w.useCases, changes: w.changes, flow: flow, shoppingList: list)
        try tapList(root)
        #expect(flow.stack == [.shopping])
        #expect((try? root.inspect().find(button: "Voltar da lista")) != nil)
    }

    @Test("[RF-ALI-COMPRAS-008] C03 Voltar para a seção de origem - Diário e Alimentos")
    func c03() throws {
        let w = FoodsWorld()
        let day = FoodsFlow(stack: [.shopping]), foods = FoodsFlow()
        try DiaryRootView(useCases: w.useCases, changes: w.changes, flow: day, shoppingList: list).inspect().find(button: "Voltar da lista").tap()
        #expect(day.stack.isEmpty)
        let root = FoodsRootView(useCases: w.useCases, changes: w.changes, flow: foods, shoppingList: list)
        try tapList(root)
        #expect(foods.stack == [.shopping])
        try root.inspect().find(button: "Voltar da lista").tap()
        #expect(foods.stack.isEmpty)
    }

    @Test("[RF-ALI-COMPRAS-008] C04 Tela interna não mostra o ícone - o detalhe da refeição mostra Voltar, sem o ícone")
    func c04() {
        let w = FoodsWorld()
        let meal = DiaryRootView(useCases: w.useCases, changes: w.changes, flow: FoodsFlow(stack: [.meal(.lunch)]), shoppingList: list)
        #expect((try? meal.inspect().find(viewWithAccessibilityLabel: "Voltar")) != nil)
        #expect(!hasList(meal))
    }
}
