import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario013Tests {
    private func ranges(_ m: DiaryModel) -> [String] {
        m.d.meals.compactMap { $0.range.map { T.diaryRecommendedRange(DiaryFmt.kcal($0.minKcal), DiaryFmt.kcal($0.maxKcal)) } }
    }

    @Test("[RF-ALI-DIARIO-013] C01 Faixa no jantar") func rfAliDiario013C01() async throws {
        #expect(ranges(await FoodsWorld().diary(member: "marina")).contains("Recomendado 450 a 630 kcal"))
    }

    @Test("[RF-ALI-DIARIO-013] C02 Lanche da noite desligado") func rfAliDiario013C02() async throws {
        let r = ranges(await FoodsWorld().diary(member: "marina"))
        // Without the late snack, breakfast takes 25% and lunch 35% of 1.800 kcal (RN-ALI-DIARIO-004); 5 meals, 4 ranges.
        #expect(r.contains("Recomendado 540 a 720 kcal"))
        #expect(r.count == 4)
    }

    @Test("[RF-ALI-DIARIO-013] C03 Sem meta de calorias") func rfAliDiario013C03() async throws {
        #expect(ranges(await FoodsWorld().diary(member: "lia")).isEmpty)
    }
}
