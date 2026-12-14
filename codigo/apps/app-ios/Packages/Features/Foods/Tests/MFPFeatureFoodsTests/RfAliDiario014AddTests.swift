import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario014AddTests {
    @Test("[RF-ALI-DIARIO-014] C05 Resumo compacto ao adicionar") func rfAliDiario014AddC05() async throws {
        let m = await FoodsWorld().add()
        let d = try #require(m.current?.diary)
        let n = DiaryFmt.summaryNumbers(d.targets, d.totals)
        #expect(DiaryFmt.kcal(n.remaining!) == "953")
        #expect("\(DiaryFmt.kcal(n.consumed)) de \(DiaryFmt.kcal(n.target!)) kcal" == "1.247 de 2.200 kcal")
    }
}
