import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario012Tests {
    @Test("[RF-ALI-DIARIO-012] C01 Nutrientes somados") func rfAliDiario012C01() async throws {
        let m = await FoodsWorld().diary()
        let sums = sumNutrients(m.d.entries)
        #expect(sums.contains { $0.id == "fiber" })
        #expect(T.diaryValuesFrozen == "Valores de cada registro guardados na hora de registrar.")
    }

    @Test("[RF-ALI-DIARIO-012] C02 Nutriente com dado parcial") func rfAliDiario012C02() async throws {
        let m = await FoodsWorld().diary()
        let missing = sumNutrients(m.d.entries).map(\.missing).max() ?? 0
        #expect(missing > 0)
        #expect(T.diaryPartialItems(String(missing)).hasPrefix("* Parcial:"))
    }
}
