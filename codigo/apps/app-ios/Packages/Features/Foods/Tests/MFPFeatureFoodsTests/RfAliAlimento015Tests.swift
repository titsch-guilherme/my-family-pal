import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento015Tests {
    @Test("[RF-ALI-ALIMENTO-015] C01 Item curado do catálogo base") func rfAliAlimento015C01() async throws {
        let c = try #require(await FoodsWorld().detail("alimento-iogurte-natural-integral").content)
        #expect(!c.family && c.food.verified)
        #expect(Fmt.categoryName(c.food.category) == "Leite e derivados")
        #expect(T.foodsSourceBaseVerified == "Fonte: catálogo base (USDA FoodData Central, domínio público), conferido pela equipe.")
    }

    @Test("[RF-ALI-ALIMENTO-015] C02 Alimento da família") func rfAliAlimento015C02() async throws {
        let c = try #require(await FoodsWorld().detail("alimento-pao-de-queijo-da-vo").content)
        #expect(c.family && !c.food.verified)
        #expect(c.food.createdBy != nil)
    }
}
