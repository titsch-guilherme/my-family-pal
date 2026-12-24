import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-004: edit a recipe (prototype Receitas, state `editar`).
@MainActor @Suite struct RfAliReceita004Tests {
    @Test("[RF-ALI-RECEITA-004] C01 Alterar ingrediente - trocar a quantidade recalcula os valores por porção")
    func rfAliReceita004C01() async throws {
        let w = RecipesWorld()
        let m = await w.form(RecipesWorld.curry)
        let form = try #require(m.current?.form)
        #expect(RFmt.kcal(RecipeRules.perServing(form.ingredients, servings: 4).kcal) == "620")
        let chicken = try #require(form.ingredients.first { $0.name == "Peito de frango" })
        await m.editIngredient(chicken)
        m.quantity?.text = "250"
        #expect(m.doneIngredient())
        #expect(RFmt.kcal(RecipeRules.perServing(m.current!.form.ingredients, servings: 4).kcal) == "517")
        #expect(await m.save() == RecipesWorld.curry)
        #expect(await w.recipe(RecipesWorld.curry)?.perServing.kcal == 516.8)
    }

    @Test("[RF-ALI-RECEITA-004] C02 Cardápios existentes - ao editar, o app informa que o cardápio mantém os valores e pode ser gerado de novo")
    func rfAliReceita004C02() async throws {
        let m = await RecipesWorld().form(RecipesWorld.curry)
        let weeks = try #require(m.current?.menuWeeks)
        #expect(T.recipesInMenuEditNote(RFmt.weeksText(weeks))
            == "Esta receita está no cardápio de 7 a 13 de dezembro. Esse cardápio mantém os valores de quando ela entrou; gere de novo para usar a versão nova.")
    }

    @Test("[RF-ALI-RECEITA-004] C01 Alterar ingrediente - o detalhe relê sozinho quando a projeção atrasa (DIV-1171)")
    func rfAliReceita004C01ProjectionBehind() async throws {
        let w = RecipesWorld()
        let m = await w.detail()
        m.rereadDelay = .milliseconds(50)
        let c = try #require(m.content)
        w.changes.changed()
        await m.load()
        #expect(m.content?.favorite == c.favorite)
        try await w.useCases.setFavorite(c.context, c.recipe.recipeId, !c.favorite)
        await m.rereadTask?.value
        #expect(m.content?.favorite == !c.favorite)
    }
}
