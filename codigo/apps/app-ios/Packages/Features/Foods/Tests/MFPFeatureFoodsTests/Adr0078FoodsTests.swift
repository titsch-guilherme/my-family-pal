import MFPTesting
import Testing
@testable import MFPFeatureFoods

/// ADR-0078, DEC-900 (DIV-1723): a read waits for the documents this run wrote, instead of showing the old answer.
@Suite struct Adr0078FoodsTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: o alimento recém-criado aparece na lista")
    func waitsForWhatWasWritten() async throws {
        let service = NutritionBehindTransport(document: "food/a", reply: #""result":{"foodId":"a"}"#,
                                               old: #"{"items":[]}"#,
                                               new: #"{"items":[{"foodId":"a","source":"family","name":"Pão da casa","perDefault":{"kcal":100,"proteinG":1,"carbsG":2,"fatG":3}}]}"#)
        let gateway = HTTPFoodsGateway(client: service.client())
        _ = try await gateway.createFood(familyId: "f-1", input: FoodInput(name: "Pão da casa", liquid: false, values: Macros(100, 1, 2, 3)))
        #expect(try await gateway.searchFoods(familyId: "f-1", text: nil, category: nil, cursor: nil).items.map(\.name) == ["Pão da casa"])
        #expect(await service.asked == ["food/a:3", "food/a:3"])
    }
}
