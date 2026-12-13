import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento011Tests {
    @Test("[RF-ALI-ALIMENTO-011] C01 Cadastrar em mL") func rfAliAlimento011C01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Kefir caseiro"; $0.liquid = true; $0.carbsG = "4"; $0.proteinG = "3"; $0.fatG = "3" }
        #expect(await m.save() == nil)
        let food = try #require(await w.state().family.first { $0.name == "Kefir caseiro" })
        #expect(food.liquid && food.per100.kcal == 55)
        #expect(Fmt.unit(food.liquid) == "mL")
    }
}
