import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento010Tests {
    @Test("[RF-ALI-ALIMENTO-010] C01 Escolher a medida") func rfAliAlimento010C01() async throws {
        let m = await FoodsWorld().add()
        let bread = try await open(m, "pão it", "Pão italiano")
        let food = try #require(m.detailFood)
        let h = HowMuch(bread, food: food, quantity: "2")
        // The food's own measure comes first and is the one marked; grams is always there.
        #expect(h.measureId == "medida-fatia")
        #expect(h.measures.map(\.measureId).contains("gram"))
        let slice = try #require(h.measures.first { $0.measureId == "medida-fatia" })
        // Two slices: the app computes the grams from the measure (2 × the slice's grams).
        #expect(h.quantity == 2)
        #expect(abs(h.values.kcal - food.per100.kcal * slice.baseAmount * 2 / 100) < 0.001)
    }

    @Test("[RF-ALI-ALIMENTO-010] C02 Medida de volume do catálogo") func rfAliAlimento010C02() async throws {
        let m = await FoodsWorld().add()
        let juice = try await open(m, "suco", "Suco de laranja")
        let food = try #require(m.detailFood)
        #expect(food.liquid)
        let spoon = try #require(HowMuch(juice, food: food, quantity: "1").measures.first { $0.measureId == "tablespoon" })
        #expect(DiaryFmt.measureOption(spoon, liquid: true) == "colher de sopa (15 mL)")
        let h = HowMuch(juice, food: food, measureId: spoon.measureId, quantity: "2")
        #expect(spoon.baseAmount * (h.quantity ?? 0) == 30)
        #expect(abs(h.values.kcal - food.per100.kcal * 0.3) < 0.001)
    }

    @Test("[RF-ALI-ALIMENTO-010] C03 Adicionar uma medida a um alimento da família") func rfAliAlimento010C03() async throws {
        let w = FoodsWorld()
        let m = await w.family("alimento-granola-caseira")
        #expect(T.foodsMeasuresOf(m.content!.food.name) == "Medidas do Granola caseira. Gramas sempre existem.")
        #expect(await m.addMeasure() == .amount)
        m.kind = "custom"; m.equals = "45"; m.name = "pote pequeno"
        #expect(await m.addMeasure() == nil)
        let added = try #require(await family(w, "alimento-granola-caseira")?.measures.last)
        #expect(added.name == "pote pequeno" && added.baseAmount == 45)
    }

    @Test("[RF-ALI-ALIMENTO-010] a medida sem nome é \"porção\" no alimento e em \"Quanto?\" (DIV-2224)") func measureWithoutAName() {
        let portion = Measure("medida-1", kind: "serving", name: nil, baseAmount: 50)
        #expect(Fmt.measureName(portion) == "porção")
        #expect(Fmt.defaultMeasureName("serving") == "porção")
        #expect(DiaryFmt.measureOption(portion, liquid: false) == "porção (50 g)")
    }
}
