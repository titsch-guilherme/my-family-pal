import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario016Tests {
    @Test("[RF-ALI-DIARIO-016] C01 Refeição abaixo da faixa") func rfAliDiario016C01() async throws {
        let m = await FoodsWorld().diary()
        let s = try #require(m.d.meals.first { $0.meal == .afternoonSnack })
        #expect(s.status == .below)
        #expect(T.diaryRecommendedRange(DiaryFmt.kcal(s.range!.minKcal), DiaryFmt.kcal(s.range!.maxKcal)) == "Recomendado 110 a 330 kcal")
        #expect(FoodRules.calorieSplit(totalOf(m.d.entries(of: .afternoonSnack))).any)
        #expect(m.d.entries(of: .afternoonSnack).contains { $0.name.hasPrefix("Maçã") })
    }

    @Test("[RF-ALI-DIARIO-016] C02 Ajustar a refeição") func rfAliDiario016C02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        #expect(m.day!.canLog)
        let add = await w.add(meal: .breakfast)
        #expect(add.current?.meal == .breakfast && add.current?.memberId == "guilherme")
    }

    @Test("[RF-ALI-DIARIO-016] C03 Sem meta de calorias") func rfAliDiario016C03() async throws {
        let m = await FoodsWorld().diary(member: "lia")
        let s = m.d.meals.first { $0.meal == .breakfast }
        #expect(s?.range == nil && s?.status == nil)
        #expect(totalOf(m.d.entries(of: .breakfast)).kcal > 0)
    }
}
