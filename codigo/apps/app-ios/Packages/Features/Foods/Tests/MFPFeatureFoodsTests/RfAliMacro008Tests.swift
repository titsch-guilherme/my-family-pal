import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliMacro008Tests {
    @Test("[RF-ALI-MACRO-008] C01 Histórico") func rfAliMacro008C01() async throws {
        let w = FoodsWorld()
        let s = try #require(await w.targets().current)
        #expect(s.data.history.count >= 2)
        let lines = s.data.history.compactMap { h in h.targets.effectiveKcal.map { "\(DiaryFmt.kcal($0)) kcal · \(splitText(splitOf(h.targets)))" } }
        #expect(lines.contains("2.200 kcal · 45/25/30"))
    }
}
