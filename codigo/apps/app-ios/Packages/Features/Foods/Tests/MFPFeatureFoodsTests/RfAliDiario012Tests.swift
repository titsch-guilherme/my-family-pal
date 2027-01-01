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

    @Test("[RF-ALI-DIARIO-012] C01 Nutrientes somados - cada um sob o seu, com o nome curto (DIV-307)") func rfAliDiario012C01Rows() {
        let sums = ["sodium", "fiber", "saturated-fat", "unsaturated-fat"].map { NutrientSum(id: $0, value: 1, missing: 0) }
        #expect(nutrientRows(sums, Macros(100, 10, 5, 4)).map(\.label) == ["Calorias", "Carboidrato", "Fibras", "Proteína", "Gordura", "Saturada", "Insaturada", "Sódio"])
    }

    @Test("[RF-ALI-DIARIO-012] C02 Nutriente com dado parcial") func rfAliDiario012C02() async throws {
        let m = await FoodsWorld().diary()
        #expect(partialNotes(sumNutrients(m.d.entries)).allSatisfy { $0.hasPrefix("* Parcial:") })
        #expect(!partialNotes(sumNutrients(m.d.entries)).isEmpty)
    }

    @Test("[RF-ALI-DIARIO-012] C02 A nota conta os itens de cada nutriente, no singular ou no plural (DIV-1302)") func rfAliDiario012C02Counts() {
        func s(_ id: String, _ missing: Int) -> NutrientSum { NutrientSum(id: id, value: 0, missing: missing) }
        #expect(partialNotes([s("sodium", 1), s("fiber", 0)]) == ["* Parcial: 1 item sem este dado"])
        #expect(partialNotes([s("sodium", 2), s("fiber", 2)]) == ["* Parcial: 2 itens sem este dado"])
        #expect(partialNotes([s("sodium", 1), s("fiber", 2), s("sugars", 2)]) == ["* Parcial: 1 item sem sódio", "* Parcial: 2 itens sem fibras e açúcares"])
        #expect(partialNotes([s("sodium", 0)]).isEmpty)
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
