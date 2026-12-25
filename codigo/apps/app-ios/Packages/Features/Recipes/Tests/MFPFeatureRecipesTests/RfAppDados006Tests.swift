import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-APP-DADOS-006 C05 on Receitas (RN-APP-DADOS-001): what was created outside this screen shows when the list opens.
/// Mocked layer: the model of the screen over the in-memory service.
@MainActor @Suite struct RfAppDados006Tests {
    @Test("[RF-APP-DADOS-006] C05 Criação feita por outro caminho: the recipe the assistant created shows when the list opens")
    func createdElsewhereShows() async throws {
        let w = RecipesWorld()
        #expect(await w.list().names.contains("Sopa de abóbora") == false)
        // The assistant (not this screen) creates the recipe through the same service: no change is announced to the list.
        let food = try #require(await w.recipe(RecipesWorld.curry)?.ingredients.first { $0.measureId != nil })
        let soup = RecipeInput(name: "Sopa de abóbora", servings: 4, meals: [.dinner],
                               ingredients: [IngredientInput(foodId: food.foodId, measureId: try #require(food.measureId), quantity: food.quantity)])
        _ = try await w.gateway.createRecipe(familyId: "f-1", input: soup)
        #expect(await w.list().names.contains("Sopa de abóbora"))
    }
}
