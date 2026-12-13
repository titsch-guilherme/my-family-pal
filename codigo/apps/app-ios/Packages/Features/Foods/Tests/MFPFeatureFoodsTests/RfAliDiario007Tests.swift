import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario007Tests {
    @Test("[RF-ALI-DIARIO-007] C01 Calorias rápidas") func rfAliDiario007C01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .afternoonSnack)
        var f = QuickCalories()
        f.name = "Café na padaria"; f.kcal = "250"
        let q = try #require(f.input())
        await m.logQuick(q.values, name: q.name, defaultName: T.addFoodQuickCalories)
        let entry = try #require(await logged(w).last)
        #expect(entry.name == "Café na padaria" && entry.kind == .quick && entry.meal == .afternoonSnack)
        #expect(entry.values.kcal == 250 && entry.values.proteinG == 0)
    }

    @Test("[RF-ALI-DIARIO-007] C02 Com macros") func rfAliDiario007C02() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .afternoonSnack)
        var f = QuickCalories()
        f.kcal = "250"; f.protein = "8"
        let q = try #require(f.input())
        await m.logQuick(q.values, name: q.name, defaultName: T.addFoodQuickCalories)
        let values = try #require(await logged(w).last?.values)
        #expect(values.kcal == 250 && values.proteinG == 8 && values.carbsG == 0)
    }

    @Test("[RF-ALI-DIARIO-007] C03 Valor fora do limite") func rfAliDiario007C03() {
        T.portuguese = true
        for value in ["0", "5001"] {
            var f = QuickCalories()
            f.kcal = value
            #expect(!f.kcalOk && f.input() == nil)
        }
        #expect(T.addFoodQuickLimit == "Informe de 1 a 5.000 kcal.")
    }
}
