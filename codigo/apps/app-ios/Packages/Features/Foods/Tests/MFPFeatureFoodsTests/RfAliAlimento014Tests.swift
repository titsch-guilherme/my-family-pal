import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento014Tests {
    @Test("[RF-ALI-ALIMENTO-014] C01 Distribuição no detalhe") func rfAliAlimento014C01() async throws {
        let s = FoodRules.calorieSplit(Macros(300, 7.5, 35, 15))
        #expect(s.carbs == 46 && s.protein == 10 && s.fat == 44)
        let food = try #require(await FoodsWorld().detail("alimento-pao-de-queijo-da-vo").content?.food)
        let split = FoodRules.calorieSplit(food.per100)
        #expect([split.carbs, split.protein, split.fat].map(Fmt.percent) == ["46%", "10%", "44%"])
    }

    @Test("[RF-ALI-ALIMENTO-014] C02 Alimento sem calorias de macros") func rfAliAlimento014C02() async throws {
        let w = FoodsWorld(edit: { s in
            var water = s.family[0]
            water.foodId = "agua-com-gas"; water.name = "Água com gás"; water.liquid = true; water.per100 = Macros(0, 0, 0, 0)
            water.allergens = []; water.notForDiets = []
            s.family.append(water)
        })
        let food = try #require(await w.detail("agua-com-gas").content?.food)
        #expect(food.name == "Água com gás")
        // No calories from macros: the split is not shown.
        #expect(!FoodRules.calorieSplit(food.per100).any)
    }
}
