import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-005: delete a recipe (prototype Receitas, states `acoes` and `excluir`).
@MainActor @Suite struct RfAliReceita005Tests {
    @Test("[RF-ALI-RECEITA-005] C01 Exclusão confirmada - a receita deixa o catálogo")
    func rfAliReceita005C01() async throws {
        let w = RecipesWorld()
        let m = await w.detail(RecipesWorld.omelete)
        let r = try #require(m.content?.recipe)
        #expect(T.nutritionDeleteNamed(r.name) == "Excluir “Omelete de legumes”?")
        #expect(deleteBody(r) == "Os cardápios já planejados não mudam, e os registros do diário guardam os valores.")
        m.confirmDelete = true
        #expect(await m.delete())
        #expect(await w.recipe(RecipesWorld.omelete) == nil)
        #expect(w.changes.take() == .deleted)
        #expect(noticeText(.deleted) == "Receita excluída.")
    }

    @Test("[RF-ALI-RECEITA-005] C02 Receita em cardápio vigente - o aviso de confirmação cita as semanas em que ela aparece")
    func rfAliReceita005C02() async throws {
        let m = await RecipesWorld().detail()
        let r = try #require(m.content?.recipe)
        #expect(deleteBody(r) == "Esta receita está no cardápio de 7 a 13 de dezembro. Os cardápios já planejados não mudam, e os registros do diário guardam os valores.")
    }
}
