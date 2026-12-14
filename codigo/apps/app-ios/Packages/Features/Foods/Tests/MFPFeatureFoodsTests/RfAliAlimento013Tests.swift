import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento013Tests {
    @Test("[RF-ALI-ALIMENTO-013] C01 Detalhe com nutrientes") func rfAliAlimento013C01() async throws {
        let food = try #require(await FoodsWorld().detail("alimento-iogurte-natural-integral").content?.food)
        let rows = factsRows(food)
        #expect(rows.contains { $0.label == "Açúcares" && $0.value == "4,7 g" })
        #expect(rows.contains { $0.label == "Sódio" && $0.value == "50 mg" })
    }

    @Test("[RF-ALI-ALIMENTO-013] C02 Nutriente não informado") func rfAliAlimento013C02() async throws {
        let food = try #require(await FoodsWorld().detail("alimento-pao-de-queijo-da-vo").content?.food)
        #expect(!factsRows(food).contains { $0.label == "Sódio" })
        #expect(T.foodsOtherNutrientsMissing == "Outros nutrientes não informados.")
    }

    @Test("[RF-ALI-ALIMENTO-013] C03 Cadastrar nutrientes opcionais") func rfAliAlimento013C03() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Pão integral da feira"; $0.carbsG = "43"; $0.proteinG = "12"; $0.fatG = "4"; $0.nutrients["fiber"] = "6,9" }
        #expect(await m.save() == nil)
        #expect(await w.state().family.first { $0.name == "Pão integral da feira" }?.nutrientsPer100 == ["fiber": 6.9])
    }
}
