import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario011AddTests {
    @Test("[RF-ALI-DIARIO-011] C01 Responsável registra para o dependente") func rfAliDiario011AddC01() async throws {
        let w = FoodsWorld()
        let m = await w.add(member: "lia", meal: .lunch)
        var f = QuickCalories()
        f.kcal = "300"
        let q = try #require(f.input())
        await m.logQuick(q.values, name: q.name, defaultName: T.addFoodQuickCalories)
        let entry = try #require(await logged(w, "lia").last)
        #expect(entry.name == "Calorias rápidas" && entry.meal == .lunch && entry.recordedBy == "guilherme")
    }
}
