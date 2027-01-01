import MFPCommon
import MFPDesignSystem
@testable import MFPFeatureFoods
import MFPFeatureFoodsFakes
import SwiftUI
import Testing
import ViewInspector

/// What the comparison with the prototypes found in the rows of the food screens.
@MainActor @Suite struct PrototypeRowsTests {
    @Test("[RF-ALI-ALIMENTO-018] C01 Cadastrar alimento composto - a lixeira do ingrediente fica no fim da linha")
    func ingredientTrash() async throws {
        let m = await FoodsWorld().form()
        try await fillPot(m)
        try trashAtTheEnd(FoodFormView(model: m, onBack: {}), of: "Cebola")
    }

    @Test("[RF-ALI-MACRO-013] C01 Alimentos do dia a dia - a lixeira do alimento fica no fim da linha")
    func dailyFoodTrash() async throws {
        let m = await FoodsWorld().targets()
        try trashAtTheEnd(DailyFoodsView(model: m, onBack: {}), of: "Whey protein")
    }

    @Test("[RF-ALI-ALIMENTO-001] C01 a lista de alimentos mostra o selo Favorito só no que é favorito (DIV-304)")
    func favoriteBadge() async throws {
        let m = await FoodsWorld().list()
        let favorites = try #require(m.state.value?.favorites)
        let rows = try FoodsListView(model: m, sectionNav: nil, snackbar: MfpSnackbarCenter(), onOpen: { _ in }, onCreate: {}).inspect().findAll(FoodRow.self)
        let marked = try rows.filter { (try? $0.find(text: "Favorito")) != nil }.map { try $0.actualView().item.foodId }
        #expect(!marked.isEmpty && marked.count < rows.count)
        #expect(try Set(marked) == favorites.intersection(rows.map { try $0.actualView().item.foodId }))
    }

    /// In the innermost row with the name and its trash, the name comes first.
    private func trashAtTheEnd(_ screen: some View, of name: String) throws {
        let rows = try screen.inspect().findAll(ViewType.HStack.self).filter {
            (try? $0.find(text: name)) != nil && (try? $0.find(RemoveRowButton.self)) != nil
        }
        let row = try #require(rows.last)
        #expect(row.findAll(RemoveRowButton.self).count == 1)
        let first = try #require(row.findAll(where: { v in (try? v.text().string()) == name || (try? v.view(RemoveRowButton.self)) != nil }).first)
        #expect((try? first.text().string()) == name)
    }
}
