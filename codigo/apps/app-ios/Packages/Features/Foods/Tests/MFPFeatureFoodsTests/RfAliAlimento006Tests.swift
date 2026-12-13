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
}
