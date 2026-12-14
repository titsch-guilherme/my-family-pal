import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento007Tests {
    @Test("[RF-ALI-ALIMENTO-007] C01 Exclusão de alimento sem uso") func rfAliAlimento007C01() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-granola-caseira")
        #expect(await m.delete())
        #expect(await family(w, "alimento-granola-caseira") == nil)
        #expect(w.changes.notice == .deleted)
    }

    @Test("[RF-ALI-ALIMENTO-007] C02 Alimento em uso") func rfAliAlimento007C02() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-pao-de-queijo-da-vo")
        #expect(!(await m.delete()))
        #expect(commandErrorText(try #require(m.error)) == "Este alimento está nas receitas “Café colonial de domingo”. Tire-o delas antes de excluir.")
        #expect(await family(w, "alimento-pao-de-queijo-da-vo")?.name == "Pão de queijo da vó")
    }
}
