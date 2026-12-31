import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-001: the family's recipes, by meal and name (prototype Receitas, states `lista` and `vazio`).
@MainActor @Suite struct RfAliReceita001Tests {
    @Test("[RF-ALI-RECEITA-001] C01 Lista com filtro - o chip mostra só as receitas da refeição, com refeições, tempo, porções e macros por porção")
    func rfAliReceita001C01() async throws {
        let m = await RecipesWorld().list()
        let curry = try #require(m.state.value?.items.first { $0.recipeId == RecipesWorld.curry })
        #expect(summaryNote(curry) == "4 porções · 40 min · 620 kcal por porção")
        #expect([1, 2].map(RFmt.servingsText) == ["1 porção", "2 porções"])
        #expect(mealsAndMacros(curry) == "Para Almoço e jantar · P 43 g · C 65 g · G 19 g")
        m.setFilter(.group(.breakfast))
        #expect(m.names == ["Omelete de legumes"])
        m.setFilter(.group(.lunchAndDinner))
        #expect(m.names.contains("Feijoada"))
        #expect(!m.names.contains("Omelete de legumes"))
        #expect(recipeChips.map(RFmt.groupName) == ["Almoço e jantar", "Café da manhã", "Lanches"])
    }

    @Test("[RF-ALI-RECEITA-001] C02 Busca por nome - sem diferenciar acentos e maiúsculas")
    func rfAliReceita001C02() async {
        let m = await RecipesWorld().list()
        await m.type("GRAO")
        #expect(m.names == ["Salada de grão-de-bico"])
        await m.type("pizza")
        #expect(m.names.isEmpty)
        #expect(m.state.value?.searching == true)
        #expect(T.addFoodNothingFound("pizza") == "Nada encontrado para “pizza”")
    }

    @Test("[RF-ALI-RECEITA-001] C03 Catálogo vazio - o app convida a criar a primeira receita")
    func rfAliReceita001C03() async {
        let m = await RecipesWorld(.emptyFamily).list()
        #expect(m.state.value?.emptyFamily == true)
        #expect(m.state.value?.context.canEdit == true)
        #expect(T.recipesEmpty == "Nenhuma receita ainda")
        #expect(T.addFoodCreateRecipe == "Criar receita")
    }
}
