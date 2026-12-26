import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RESTRICAO-005 C02: the recipe with an allergen the user avoids warns with the user's name.
@MainActor @Suite struct RfAliRestricao005Tests {
    @Test("[RF-ALI-RESTRICAO-005] C02 Receita - a lista marca o alérgeno que o usuário evita com o nome dele")
    func rfAliRestricao005C02List() async throws {
        let m = await RecipesWorld().list()
        let s = try #require(m.state.value)
        let texts = s.items.flatMap { allergenBadgeTexts($0.allergens, excluded: s.excluded, member: s.context.displayName).map(\.text) }
        #expect(texts.contains("Contém leite · Guilherme"))
        #expect(texts.contains("Contém ovo"))
    }

    @Test("[RF-ALI-RESTRICAO-005] C02 Receita - a lista volta a marcar o alérgeno depois de uma leitura interrompida")
    func rfAliRestricao005C02ListAfterCutRead() async throws {
        let m = await RecipesWorld { $0.restrictionsFailures = 1 }.list()
        #expect(m.state.value?.excluded == [])
        await m.load()  // back on the screen
        let s = try #require(m.state.value)
        let texts = s.items.flatMap { allergenBadgeTexts($0.allergens, excluded: s.excluded, member: s.context.displayName).map(\.text) }
        #expect(texts.contains("Contém leite · Guilherme"))
    }

    @Test("[RF-ALI-RESTRICAO-005] C02 Receita - no detalhe, o aviso cita o ingrediente e a restrição")
    func rfAliRestricao005C02Detail() async throws {
        let c = try #require(await RecipesWorld().detail().content)
        #expect(restrictionWarnings(c.recipe, restrictions: c.restrictions, member: c.context.displayName)
            == ["Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme."])
    }
}
