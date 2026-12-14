import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliRestricao005FoodTests {
    @Test("[RF-ALI-RESTRICAO-005] C01 Detalhe do alimento") func rfAliRestricao005FoodC01() async throws {
        // Guilherme is lactose intolerant (example data) and the yogurt is marked with milk.
        let c = try #require(await FoodsWorld().detail("alimento-iogurte-natural-integral").content)
        #expect(foodRestrictionWarnings(c) == ["Contém leite: atenção à intolerância à lactose de Guilherme"])
    }

    @Test("[RF-ALI-RESTRICAO-005] C03 Alimento sem informação") func rfAliRestricao005FoodC03() async throws {
        let w = FoodsWorld { state in
            var food = state.family[0]
            food.foodId = "alimento-bolo-de-fuba"; food.name = "Bolo de fubá"; food.allergens = []; food.notForDiets = []
            state.family.append(food)
        }
        let c = try #require(await w.detail("alimento-bolo-de-fuba").content)
        #expect(c.allergensMissing)
        #expect(foodRestrictionWarnings(c).isEmpty)
    }
}
