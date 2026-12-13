import Testing
@testable import MFPFeatureRecipes
import MFPFeatureRecipesFakes

@Suite struct LoadRecipesOverviewTests {
    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadRecipesOverview(repository: FakeRecipesRepository())
        #expect(try await useCase() == RecipesOverview(title: "Receitas"))
    }
}
