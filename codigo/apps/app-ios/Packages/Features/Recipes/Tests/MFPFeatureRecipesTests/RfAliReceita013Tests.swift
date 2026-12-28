import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-013, the recipe's side: the reader is a screen of the foods, and the food comes back as the ingredient
/// (the reader's side is in MFPFeatureFoods; port of the Android RfAliReceita013Test).
@MainActor @Suite struct RfAliReceita013Tests {
    /// A recipe being written that left "Escolha o ingrediente" for the reader.
    private func reading(_ w: RecipesWorld, searched: String = "") async -> RecipeFormModel {
        let m = await w.form()
        m.change { $0.name = "Curry de grão-de-bico" }
        m.openSearch()
        if !searched.isEmpty { await m.search(searched) }
        m.readBarcode()
        return m
    }

    /// Back from the reader with the food it found or registered.
    private func back(_ w: RecipesWorld, _ foodId: String) async -> RecipeFormModel {
        w.changes.createdFood = foodId
        return await w.form()
    }

    private func coconutMilk(_ w: RecipesWorld) async throws -> String {
        try #require(await w.state().foods.first { $0.name == "Leite de coco" }).foodId
    }

    @Test("[RF-ALI-RECEITA-013] C01 Produto encontrado pela câmera - abre na quantidade e entra nos ingredientes")
    func rfAliReceita013C01() async throws {
        let w = RecipesWorld()
        let id = try await coconutMilk(w)
        _ = await reading(w)
        let m = await back(w, id)
        #expect(m.step == .quantity(foodId: id, editing: nil))
        #expect(m.quantity?.food.name == "Leite de coco")
        m.quantity?.text = "200"
        #expect(m.doneIngredient())
        #expect(m.step == .form)
        #expect(m.current?.form.name == "Curry de grão-de-bico")
        #expect(m.current?.form.ingredients.map(\.name) == ["Leite de coco"])
        #expect(w.changes.createdFood == nil)
    }

    @Test("[RF-ALI-RECEITA-013] C02 Código digitado - Voltar da quantidade fica em Escolha o ingrediente")
    func rfAliReceita013C02() async throws {
        let w = RecipesWorld()
        let id = try await coconutMilk(w)
        _ = await reading(w)
        let m = await back(w, id)
        #expect(m.quantity != nil)
        m.stepBack()
        #expect(m.step == .search)
    }

    @Test("[RF-ALI-RECEITA-013] C03 Código não encontrado - o produto cadastrado abre na quantidade, mesmo com a leitura atrasada")
    func rfAliReceita013C03() async throws {
        let w = RecipesWorld()
        let id = try await coconutMilk(w)
        _ = await reading(w)
        let made = try #require(await w.state().foods.first { $0.foodId == id })
        await w.gateway.edit { $0.foods.removeAll { $0.foodId == id } }
        w.changes.createdFood = id
        let m = RecipeFormModel(recipeId: nil, useCases: w.useCases, changes: w.changes)
        m.createdDelays = [.milliseconds(50), .milliseconds(50), .milliseconds(200)]
        let loading = Task { await m.load() }
        try await Task.sleep(for: .milliseconds(20))
        await w.gateway.edit { $0.foods.append(made) }
        await loading.value
        #expect(m.quantity?.food.foodId == id)
        #expect(m.current?.form.name == "Curry de grão-de-bico")
    }

    @Test("[RF-ALI-RECEITA-013] C04 Produto que já está na receita - avisa e não entra duas vezes")
    func rfAliReceita013C04() async throws {
        let w = RecipesWorld()
        let id = try await coconutMilk(w)
        _ = await reading(w)
        let first = await back(w, id)
        first.quantity?.text = "200"
        first.doneIngredient()
        first.openSearch()
        first.readBarcode()
        let m = await back(w, id)
        #expect(m.quantity?.duplicate == true)
        #expect(T.recipesDuplicateIngredient == "Este alimento já está na receita.")
        m.quantity?.text = "100"
        #expect(!m.doneIngredient())
        #expect(m.current?.form.ingredients.count == 1)
    }

    @Test("[RF-ALI-RECEITA-013] C05 Desistir do código - Escolha o ingrediente continua aberta e a receita como estava")
    func rfAliReceita013C05() async {
        let w = RecipesWorld()
        _ = await reading(w, searched: "coco")
        let m = await w.form()
        await m.searchTask?.value
        #expect(m.step == .search)
        #expect(m.searchText == "coco")
        #expect(m.foods?.value?.contains { $0.name == "Leite de coco" } == true)
        #expect(m.current?.form.name == "Curry de grão-de-bico")
        // Only on the way back from the reader: another form opens on the recipe.
        #expect(await w.form().step == .form)
    }

    @Test("[RF-ALI-RECEITA-013] C05 Desistir do código - outra receita aberta em vez da que pediu o leitor não abre em Escolha o ingrediente")
    func anotherRecipeOpensOnItsForm() async {
        let w = RecipesWorld()
        _ = await reading(w, searched: "coco")
        let other = await w.form(RecipesWorld.curry)
        #expect(other.step == .form)
        #expect(other.searchText.isEmpty)
    }
}
