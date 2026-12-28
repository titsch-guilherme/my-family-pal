import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento016Tests {
    private func perServing(_ m: FoodFormModel) { m.edit { $0.perServing = true; $0.name = "Biscoito de polvilho" } }

    @Test("[RF-ALI-ALIMENTO-016] C01 Valores por porção") func rfAliAlimento016C01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        perServing(m)
        m.edit { $0.servingAmount = "30"; $0.servingName = "pacote"; $0.kcal = "130"; $0.carbsG = "24"; $0.proteinG = "0,3"; $0.fatG = "3,6" }
        let per100 = FoodRules.servingToPer100(Macros(130, 0.3, 24, 3.6), serving: 30)
        #expect(T.foodsStoredPer100(Fmt.num(per100.kcal, 0), T.foodsMeasureEquals("pacote", Fmt.amount(30, "g")))
                == "O app guarda por 100 g (433 kcal) e cria a medida “pacote = 30 g”.")
        #expect(await m.save() == nil)
        let food = try #require(await w.state().family.first { $0.name == "Biscoito de polvilho" })
        #expect(food.per100.kcal == 433.3)
        #expect(food.measures.first?.name == "pacote" && food.measures.first?.baseAmount == 30)
    }

    @Test("[RF-ALI-ALIMENTO-016] C02 Cadastro numa página") func rfAliAlimento016C02() async throws {
        let m = await FoodsWorld().form()
        perServing(m)
        // The serving comes first: without it the form does not validate the serving.
        m.edit { $0.carbsG = "24"; $0.proteinG = "0,3"; $0.fatG = "3,6" }
        #expect(m.content!.form.validate().errors[.servingAmount] == .positive)
        m.edit { $0.servingAmount = "30" }
        #expect(m.content!.form.validate().input != nil)
    }

    @Test("[RF-ALI-ALIMENTO-016] C03 Porção personalizada sem nome") func rfAliAlimento016C03() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        perServing(m)
        m.edit { $0.servingAmount = "30"; $0.kcal = "130"; $0.carbsG = "24"; $0.proteinG = "0,3"; $0.fatG = "3,6" }
        #expect(await m.save() == nil)
        let food = try #require(await w.state().family.first { $0.name == "Biscoito de polvilho" })
        let measure = try #require(food.measures.first)
        #expect(measure.name == nil && measure.kind == "serving" && measure.baseAmount == 30)
    }

    @Test("[RF-ALI-ALIMENTO-016] C02 Porção do rótulo sem quantidade é recusada") func servingWithoutAmount() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        perServing(m)
        m.edit { $0.carbsG = "24"; $0.proteinG = "0,3"; $0.fatG = "3,6" }
        #expect(await m.save() == .servingAmount)
        #expect(await w.state().family.count == 3)
    }
}
