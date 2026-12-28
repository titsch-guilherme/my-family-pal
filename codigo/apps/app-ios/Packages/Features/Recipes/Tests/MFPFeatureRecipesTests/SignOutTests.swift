import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// Signing out (RF-IDF-AUTH-008): the module lives as long as the app, so what the person was writing leaves with them (DIV-1995).
@MainActor @Suite struct SignOutTests {
    @Test("[RF-IDF-AUTH-008][RF-ALI-RECEITA-003] C01 a receita que a pessoa escrevia não aparece para a próxima conta (DIV-1995)")
    func draftLeavesWithThePerson() async throws {
        T.portuguese = true
        let module = RecipesModule(gateway: FakeRecipesGateway(FakeRecipesState(.adult)))
        func open() async -> RecipeFormModel {
            let m = RecipeFormModel(recipeId: nil, useCases: module.useCases, changes: module.changes)
            await m.load()
            return m
        }
        let written = await open()
        written.change { $0.name = "Bolo da Marina" }
        module.flow.push(.create)
        module.useCreatedFood("food-1")
        module.changes.changed(.saved)
        // The same person who comes back to the form finds it (C05).
        module.changes.createdFood = nil
        #expect(await open().current?.form.name == "Bolo da Marina")
        module.useCreatedFood("food-1")
        // Reading a barcode when the session ended (RF-ALI-RECEITA-013).
        written.openSearch()
        written.setSearchText("coco")
        written.readBarcode()

        module.signedOut()
        let next = await open()
        #expect(next.current?.form == RecipeForm())
        #expect(next.step == .form && next.searchText.isEmpty)
        #expect(module.flow.stack.isEmpty && module.changes.take() == nil)
        // A form of the previous account still on its way out writes nothing back.
        written.change { $0.name = "Bolo da Marina" }
        written.readBarcode()
        let last = await open()
        #expect(last.current?.form == RecipeForm() && last.step == .form)
    }
}
