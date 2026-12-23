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

    @Test("[RF-ALI-DIARIO-012] C02 Nutriente com dado parcial, uma nota por contagem") func rfAliDiario012C02Notes() {
        let same = [NutrientSum(id: "fiber", value: 10, missing: 2), NutrientSum(id: "sugars", value: 4, missing: 2)]
        #expect(partialNotes(same) == ["* Parcial: 2 itens sem este dado"])
        let mixed = [NutrientSum(id: "fiber", value: 10, missing: 1), NutrientSum(id: "sodium", value: 900, missing: 1),
                     NutrientSum(id: "sugars", value: 4, missing: 2)]
        let notes = partialNotes(mixed)
        #expect(notes.count == 2)
        #expect(notes[0].hasPrefix("* Parcial: 1 item sem fibras e sódio"))
        #expect(notes[1].hasPrefix("* Parcial: 2 itens sem açúcares"))
        #expect(partialNotes([NutrientSum(id: "fiber", value: 1, missing: 0)]).isEmpty)
    }
}
