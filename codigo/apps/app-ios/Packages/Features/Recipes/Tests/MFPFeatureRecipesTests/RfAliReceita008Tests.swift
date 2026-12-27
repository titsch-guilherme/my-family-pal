import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-008: an ingredient in a measure of the food (prototype Receitas, state `ingrediente`).
@MainActor @Suite struct RfAliReceita008Tests {
    private func quantityOf(_ search: String, _ name: String) async throws -> RecipeFormModel {
        let m = await RecipesWorld().form()
        m.openSearch()
        await m.search(search)
        let f = try #require(m.foods?.value?.first { $0.name == name })
        await m.chooseFood(f.foodId)
        return m
    }

    @Test("[RF-ALI-RECEITA-008] C01 Ingrediente em colher de sopa - 0,5 colher de sopa de molho inglês usa 7,5 mL")
    func rfAliReceita008C01() async throws {
        let m = try await quantityOf("molho", "Molho inglês")
        let q = try #require(m.quantity)
        let spoon = try #require(q.measures.first { RFmt.measureOption($0, liquid: true) == "colher de sopa (15 mL)" })
        m.quantity?.measureId = spoon.measureId
        m.quantity?.text = "0,5"
        #expect(quantityValuesText(try #require(m.quantity))?.hasPrefix("7,5 mL = 6 kcal") == true)
    }

    @Test("[RF-ALI-RECEITA-008] C02 Medida que o alimento não tem - sólido sem densidade não oferece colher de sopa")
    func rfAliReceita008C02() async throws {
        let m = try await quantityOf("aveia", "Aveia em flocos")
        let q = try #require(m.quantity)
        #expect(!q.measures.contains { $0.measureId == "tablespoon" })
        let options = q.measures.map { RFmt.measureOption($0, liquid: false) }
        #expect(options.contains("onça (28,35 g)"))
        #expect(!options.contains { $0.contains("colher de sopa") })
    }

    @Test("[RF-ALI-RECEITA-008] abrir um ingrediente de 1.500 g e salvar mantém 1.500 g")
    func largeQuantityIsKept() async throws {
        var typed = try #require(try await quantityOf("aveia", "Aveia em flocos").quantity)
        typed.measureId = "gram"
        typed.text = "1.500"
        let ingredient = try #require(typed.ingredient)
        #expect(ingredient.quantity == 1500)
        let opened = IngredientQuantity(food: typed.food, editing: ingredient)
        #expect(opened.quantity == 1500)
        #expect(opened.ingredient == ingredient)
    }

    @Test("[RF-ALI-RECEITA-008] a medida do ingrediente vai para o plural, também a inventada pela família quando é uma palavra (DIV-2034, DIV-2035)")
    func measuresInThePlural() {
        T.portuguese = true
        let label = { (m: String) in RFmt.measureLabel(m, quantity: 2) }
        #expect(["cup", "tablespoon", "fluid-ounce", "serving", "un", "escumadeira"].map(label) == ["xícaras", "colheres de sopa", "onças fluidas", "porções", "un", "escumadeiras"])
        T.portuguese = false
        defer { T.portuguese = true }
        #expect(["tablespoon", "fluid-ounce", "large"].map(label) == ["tablespoons", "fluid ounces", "large"])
    }

    @Test("[RF-ALI-RECEITA-008] a medida sem nome é \"porção\", como em Alimentos (DIV-2224)")
    func measureWithoutAName() {
        T.portuguese = true
        #expect(RFmt.measureOption(Measure("medida-1", kind: "serving", name: nil, baseAmount: 50), liquid: false) == "porção (50 g)")
        #expect(RFmt.measureOption(Measure("medida-2", kind: "serving", name: "pote", baseAmount: 50), liquid: false) == "pote (50 g)")
        #expect(RFmt.measureLabel("serving", quantity: 1.5) == "porção")
        T.portuguese = false
        defer { T.portuguese = true }
        #expect(RFmt.measureOption(Measure("medida-1", kind: "serving", name: nil, baseAmount: 50), liquid: false) == "serving (50 g)")
    }
}
