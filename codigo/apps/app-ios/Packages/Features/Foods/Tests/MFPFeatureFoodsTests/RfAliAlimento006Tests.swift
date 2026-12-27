import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento006Tests {
    @Test("[RF-ALI-ALIMENTO-006] C01 Edição propaga para receitas") func rfAliAlimento006C01() async throws {
        let w = FoodsWorld()
        let m = await w.form("alimento-pao-de-queijo-da-vo")
        #expect(m.content?.editing == true)
        m.edit { $0.kcal = "320" }
        #expect(await m.save() == nil && m.saved)
        #expect(await family(w, "alimento-pao-de-queijo-da-vo")?.per100.kcal == 320)
    }

    @Test("[RF-ALI-ALIMENTO-006] C02 Item do catálogo base") func rfAliAlimento006C02() async throws {
        let w = FoodsWorld()
        #expect(await w.detail("alimento-arroz-branco-cozido").content?.family == false)
        let form = await w.form("alimento-arroz-branco-cozido")
        #expect(form.state.value == nil)
        #expect(await w.detail("alimento-pao-de-queijo-da-vo").content?.family == true)
    }

    @Test("[RF-ALI-ALIMENTO-006] abrir e salvar mantém os valores com três casas, sem ler a vírgula como milhar (DEC-2011)", arguments: [true, false])
    func threeDecimalsAreKept(_ portuguese: Bool) throws {
        let food = FoodDetail(foodId: "f", source: .family, name: "Pão", liquid: false, category: "bread", per100: Macros(100, 1.125, 20, 1.5),
                              nutrientsPer100: ["fiber": 1.125], measures: [], split: Split(0, 0, 0), verified: false)
        let input = try #require(FoodForm.from(food).validate(portuguese: portuguese).input)
        #expect(input.values.proteinG == 1.1)
        #expect(input.nutrients["fiber"] == 1.13)
    }
}
