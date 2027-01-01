import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-009: content of one serving (prototype Receitas, state `detalhe`).
@MainActor @Suite struct RfAliReceita009Tests {
    @Test("[RF-ALI-RECEITA-009] C01 Conteúdo por porção - cada ingrediente mostra sua parte de uma porção, e a porção a distribuição das calorias")
    func rfAliReceita009C01() async throws {
        let r = try #require(await RecipesWorld().detail().content?.recipe)
        #expect(splitLabel(r.perServing) == "Carboidrato 43%, proteína 29%, gordura 28% das calorias")
        let chicken = try #require(r.ingredients.first { $0.name == "Peito de frango" })
        #expect(ingredientPerServingText(chicken, servings: r.servings) == "Por porção: 125 g · 206 kcal · C 0 g · P 38,8 g · G 4,5 g")
    }

    @Test("[RF-ALI-RECEITA-009] C02 Nutrientes por porção - soma dos ingredientes, marcada como parcial se falta em algum")
    func rfAliReceita009C02() async throws {
        let r = try #require(await RecipesWorld().detail().content?.recipe)
        let rows = factsRows(r)
        #expect(T.recipesNutrientsPerServing == "Nutrientes por porção")
        #expect(rows.contains { $0.label == "Fibras" && $0.value == "2,1 g" })
        #expect(rows.contains { $0.label == "Sódio *" })
        // Under Gordura, the short name (DIV-2771).
        #expect(rows.map(\.label) == ["Calorias", "Carboidrato", "Fibras", "Proteína", "Gordura", "Saturada", "Sódio *"])
        #expect(T.recipesPartialNote == "* Parcial: algum ingrediente não informa este dado.")
    }
}
