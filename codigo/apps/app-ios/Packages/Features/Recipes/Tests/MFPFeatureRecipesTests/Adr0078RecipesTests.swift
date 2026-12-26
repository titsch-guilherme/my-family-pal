import MFPTesting
import Testing
@testable import MFPFeatureRecipes

/// ADR-0078, DEC-900 (DIV-1723): a read waits for the documents this run wrote, instead of showing the old answer.
@Suite struct Adr0078RecipesTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: a receita recém-excluída sai da lista")
    func waitsForWhatWasWritten() async throws {
        let service = NutritionBehindTransport(document: "recipe/r-1", reply: #""result":{}"#,
                                               old: #"{"items":[{"recipeId":"r-1","name":"Bolo","perServing":{"kcal":100,"proteinG":1,"carbsG":2,"fatG":3}}]}"#,
                                               new: #"{"items":[]}"#)
        let gateway = HTTPRecipesGateway(client: service.client())
        try await gateway.deleteRecipe(familyId: "f-1", recipeId: "r-1")
        #expect(try await gateway.searchRecipes(familyId: "f-1", text: nil).isEmpty)
        #expect(await service.asked == ["recipe/r-1:3", "recipe/r-1:3"])
    }
}
