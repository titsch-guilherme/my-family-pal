import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento005Tests {
    @Test("[RF-ALI-ALIMENTO-005] C01 Cadastro válido") func rfAliAlimento005C01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Pão integral da feira"; $0.carbsG = "43"; $0.proteinG = "12"; $0.fatG = "4" }
        #expect(await m.save() == nil && m.saved)
        // The new food goes back to the recipe that asked for it (DIV-1167).
        #expect(await w.state().family.contains { $0.foodId == m.savedId })
        // Blank calories come from the macros (4/4/9): 43·4 + 12·4 + 4·9 = 256.
        #expect(await w.state().family.first { $0.name == "Pão integral da feira" }?.per100.kcal == 256)
    }

    @Test("[RF-ALI-ALIMENTO-005] C02 Dados obrigatórios ausentes") func rfAliAlimento005C02() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        #expect(await m.save() == .name)
        let errors = m.content!.shownErrors
        #expect(errors[.name] == .name && errors[.carbsG] == .required)
        #expect(await w.state().family.count == 3)
    }

    @Test("[RF-ALI-ALIMENTO-005] C03 Valores impossíveis") func rfAliAlimento005C03() async throws {
        var f = FoodForm(name: "Teste")
        f.carbsG = "60"; f.proteinG = "30"; f.fatG = "20"
        #expect(f.validate().errors[.fatG] == .macrosOver100)
        #expect(T.foodsErrorMacrosOver100 == "Proteína, carboidrato e gordura somam no máximo 100 g a cada 100 g.")
    }
}
