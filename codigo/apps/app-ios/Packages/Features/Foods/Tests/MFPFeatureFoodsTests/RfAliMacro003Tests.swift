import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliMacro003Tests {
    @Test("[RF-ALI-MACRO-003] C01 Ver a própria meta") func rfAliMacro003C01() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        let t = try #require(s.data.targets)
        #expect(DiaryFmt.kcal(t.effectiveKcal!) == "2.200")
        #expect(t.carbsG == 248)
        #expect(!s.data.history.isEmpty)
    }

    @Test("[RF-ALI-MACRO-003] C02 Sem meta") func rfAliMacro003C02() async throws {
        let s = try #require(await FoodsWorld(edit: noTarget).targets().current)
        #expect(s.data.targets == nil)
        #expect(T.targetsEmptyTitle == "Você ainda não tem meta")
        #expect(T.targetsEmptyBody.contains("o cardápio calcula as suas porções"))
    }
}
