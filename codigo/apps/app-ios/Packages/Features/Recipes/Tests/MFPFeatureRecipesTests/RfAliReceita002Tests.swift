import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-002: one recipe (prototype Receitas, states `detalhe` and `acoes`).
@MainActor @Suite struct RfAliReceita002Tests {
    @Test("[RF-ALI-RECEITA-002] C01 Detalhe - refeições, tempo, porções, ingredientes com quantidades, preparo e valores por porção")
    func rfAliReceita002C01() async throws {
        let m = await RecipesWorld().detail()
        let r = try #require(m.content?.recipe)
        #expect(RFmt.kcal(r.perServing.kcal) == "620")
        #expect(T.recipesYieldsShort(String(r.servings)) == "rende 4")
        #expect(detailFacts(r) == "4 porções · 40 min · Para Almoço e jantar")
        let metas = r.ingredients.map(RFmt.ingredientMeta)
        #expect(r.ingredients.first?.name == "Peito de frango")
        #expect(metas.contains("500 g"))
        #expect(metas.contains("1 xícara · 185 g"))
        #expect(T.recipesInstructions == "Modo de preparo")
        #expect(r.instructions?.contains("Doure a cebola no azeite") == true)
        #expect(T.recipesLogToDiary == "Registrar no diário")
    }

    @Test("[RF-ALI-RECEITA-002] C02 Dependente com conta vinculada - vê a receita sem editar e excluir")
    func rfAliReceita002C02() async throws {
        let m = await RecipesWorld(.dependent).detail()
        let c = try #require(m.content)
        #expect(c.recipe.ingredients.contains { $0.name == "Peito de frango" })
        // The sheet offers Editar and Excluir only to an adult; Marcar como favorita to everyone.
        #expect(!c.context.canEdit)
        #expect(await m.toggleFavorite() == .favorited)
        #expect(noticeText(.favorited) == "Marcar como favorita")
    }

    @Test("[RF-ALI-RECEITA-002] C01 Detalhe - o meio arredonda para cima, como na web (DIV-1166)")
    func rfAliReceita002C01Half() {
        T.portuguese = true
        #expect([102.5, 100.5].map(RFmt.kcal) == ["103", "101"])
        #expect(RFmt.num(0.65) == "0,7")
    }
}
