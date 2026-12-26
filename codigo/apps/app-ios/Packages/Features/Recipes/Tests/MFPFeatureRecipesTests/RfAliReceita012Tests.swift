import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-012: the ingredient whose quantity the menu may change (prototype Receitas, states `ingrediente`,
/// `ingredienteFlexivel` and `detalheFlexivel`).
@MainActor @Suite struct RfAliReceita012Tests {
    private let rice = "Arroz branco cru"

    private func open(_ m: RecipeFormModel, _ name: String) async throws {
        await m.editIngredient(try #require(m.current?.form.ingredients.first { $0.name == name }))
    }

    private func flexible(_ w: RecipesWorld) async -> [String] {
        await w.recipe(RecipesWorld.curry)?.ingredients.filter(\.flexible).map(\.name) ?? []
    }

    @Test("[RF-ALI-RECEITA-012] C01 Marcar como flexível - o arroz fica marcado e os valores por porção não mudam")
    func c01() async throws {
        let w = RecipesWorld()
        let m = await w.form(RecipesWorld.curry)
        // Confirming the ingredient reads its values from the catalog again: only the mark may differ after this.
        try await open(m, rice)
        #expect(m.doneIngredient())
        let before = m.current?.form.ingredients.map(\.values)
        try await open(m, rice)
        #expect(m.quantity?.canFlex == true && m.quantity?.flexible == false)
        m.quantity?.flexible = true
        #expect(m.doneIngredient())
        #expect(m.current?.form.ingredients.map(\.values) == before)
        #expect(await m.save() != nil)
        #expect(await flexible(w) == [rice])
        #expect(T.recipesFlexible == "Flexível")
        #expect(T.recipesFlexibleNote == "O cardápio ajusta os flexíveis à meta de cada pessoa. Aqui estão as quantidades da receita.")
    }

    @Test("[RF-ALI-RECEITA-012] C02 Ingrediente novo vem fixo")
    func c02() async throws {
        let w = RecipesWorld()
        let m = await w.form(RecipesWorld.curry)
        m.openSearch()
        await m.search("ovo")
        await m.chooseFood(try #require(m.foods?.value?.first { $0.name == "Ovo" }).foodId)
        #expect(m.quantity?.canFlex == true && m.quantity?.flexible == false)
        m.quantity?.text = "1"
        #expect(m.doneIngredient())
        #expect(m.current?.form.ingredients.contains { $0.flexible } == false)
    }

    @Test("[RF-ALI-RECEITA-012] C03 Desmarcar - o selo some, e o outro flexível continua")
    func c03() async throws {
        let w = RecipesWorld(.flexible)
        let m = await w.form(RecipesWorld.curry)
        try await open(m, rice)
        #expect(m.quantity?.flexible == true)
        m.quantity?.flexible = false
        #expect(m.doneIngredient())
        #expect(await m.save() != nil)
        #expect(await flexible(w) == ["Peito de frango"])
    }

    @Test("[RF-ALI-RECEITA-012] C04 Ingrediente sem calorias - Quantidade flexível não aparece")
    func c04() async throws {
        let w = RecipesWorld { s in
            s.foods.append(FoodDetail(foodId: "alimento-sal", family: false, name: "Sal", liquid: false, per100: .zero, measures: [], verified: true))
        }
        let m = await w.form()
        m.openSearch()
        await m.search("sal")
        await m.chooseFood("alimento-sal")
        #expect(m.quantity?.canFlex == false)
        m.quantity?.text = "5"
        m.quantity?.flexible = true
        #expect(m.quantity?.ingredient?.flexible == false)
    }

    @Test("[RF-ALI-RECEITA-012] C06 Receita trazida do app - nenhum ingrediente da cópia vem flexível")
    func c06() async throws {
        let w = RecipesWorld()
        let m = await w.app(RecipesWorld.beans)
        _ = await m.add()
        let id = try #require(m.content?.app.familyRecipeId)
        let copy = try #require(await w.recipe(id))
        #expect(!copy.ingredients.contains { $0.flexible })
    }

    @Test("[RF-ALI-RECEITA-012] C01 salvar outra mudança no iPhone mantém a marca, lida e enviada ao serviço")
    func keepsTheMark() async throws {
        let body = #"{"recipeId":"R1","name":"Curry","servings":4,"meals":["lunch"],"perServing":{"kcal":1,"proteinG":1,"carbsG":1,"fatG":1},"#
            + #""ingredients":[{"foodId":"a","measureId":"gram","name":"Arroz","quantity":185,"values":{"kcal":670,"proteinG":1,"carbsG":1,"fatG":1},"baseUnit":"g","flexible":true},"#
            + #"{"foodId":"b","measureId":"gram","name":"Sal","quantity":5,"values":{"kcal":0,"proteinG":0,"carbsG":0,"fatG":0},"baseUnit":"g"}]}"#
        let transport = StubTransport(body: Data(body.utf8))
        let gateway = HTTPRecipesGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport))
        let recipe = try await gateway.recipe(familyId: "F1", recipeId: "R1")
        #expect(recipe.ingredients.map(\.flexible) == [true, false])
        try await gateway.updateRecipe(familyId: "F1", recipeId: "R1", input: RecipeRules.input(RecipeRules.formOf(recipe)))
        let sent = try JSONDecoder().decode(UpdateRecipeBody.self, from: transport.requests.last?.httpBody ?? Data())
        #expect(sent.ingredients?.map(\.flexible) == [true, false])
    }
}
