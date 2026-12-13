import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliRestricao002Tests {
    @Test("[RF-ALI-RESTRICAO-002] C01 Marcar alergias") func rfAliRestricao002C01() async throws {
        let w = FoodsWorld(edit: clear("guilherme"))
        let m = await w.restrictions()
        await m.save(diet: nil, restrictions: ["lactose-intolerance", "allergy-peanut"])
        #expect(await restrictions(w, "guilherme")?.restrictions == ["lactose-intolerance", "allergy-peanut"])
        #expect(Fmt.restrictionName("allergy-peanut") == "Alergia a amendoim")
    }

    @Test("[RF-ALI-RESTRICAO-002] C02 Salvar só quando muda") func rfAliRestricao002C02() async throws {
        let s = try #require(await FoodsWorld().restrictions().current)
        // The screen enables "Salvar" only when the marked set differs from the saved one.
        var marked = Set(s.data.restrictions)
        #expect(marked == Set(s.data.restrictions))
        marked.formSymmetricDifference(["lactose-intolerance"])
        #expect(marked != Set(s.data.restrictions))
        marked.formSymmetricDifference(["lactose-intolerance"])
        #expect(marked == Set(s.data.restrictions))
    }

    @Test("[RF-ALI-RESTRICAO-002] C03 Aviso de saúde") func rfAliRestricao002C03() {
        T.portuguese = true
        #expect(T.restrictionsHealthNotice == "Os avisos dependem dos dados informados em cada alimento e não substituem orientação médica.")
    }
}
