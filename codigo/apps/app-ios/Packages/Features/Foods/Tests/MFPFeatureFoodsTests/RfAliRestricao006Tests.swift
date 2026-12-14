import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliRestricao006Tests {
    private let yogurt = "alimento-iogurte-de-morango-da-lia"

    @Test("[RF-ALI-RESTRICAO-006] C01 Marcar ao cadastrar") func rfAliRestricao006C01() async throws {
        let w = FoodsWorld()
        let m = await w.family(yogurt)
        m.allergens.insert("egg")
        #expect(FamilyFoodModel.conflictingAllergens("vegan", m.allergens) == ["milk", "egg"])
        await m.saveAllergens()
        let food = try #require(await family(w, yogurt))
        #expect(food.allergens == ["milk", "egg"])
        #expect(food.notForDiets == ["vegan"])
    }

    @Test("[RF-ALI-RESTRICAO-006] C02 Alimento do catálogo base") func rfAliRestricao006C02() async throws {
        let w = FoodsWorld()
        #expect(await w.detail("alimento-arroz-branco-cozido").content?.family == false)
        let m = await w.family("alimento-arroz-branco-cozido")
        #expect(m.content == nil)
    }
}
