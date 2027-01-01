import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RF-ALI-ALIMENTO-011 C02 (RN-ALI-ALIMENTO-011, DIV-336): the food amounts in the units of the account; the service keeps
/// g and mL and the nutrients keep their units, as the web's `rf-ali-alimento-011-unidades.test.tsx`.
@MainActor @Suite struct RfAliAlimento011UnidadesTests {
    private func imperial<R>(_ body: () async throws -> R) async rethrows -> R {
        try await UnitsInUse.$override.withValue(.imperial) { try await body() }
    }

    @Test("[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a porção de 200 mL aparece como 6,8 fl oz") func c02FlOz() async {
        await imperial {
            #expect(Fmt.amount(200, "mL") == "6,8 fl oz")
            // The values stay per 100 mL: the nutrients keep the unit of the label.
            #expect(T.nutritionFactsPer(Fmt.basis("mL")) == "Informação nutricional (por 100 mL)")
        }
    }

    @Test("[RF-ALI-ALIMENTO-011] C02 Unidade imperial - no sistema internacional a porção segue em mL") func c02Metric() async {
        await UnitsInUse.$override.withValue(.international) {
            #expect(Fmt.amount(200, "mL") == "200 mL")
        }
    }

    @Test("[RF-ALI-ALIMENTO-011] C02 Unidade imperial - o diário mostra os gramas em oz") func c02Diary() async throws {
        let m = await FoodsWorld().diary()
        let bread = try #require(m.d.entries(of: .breakfast).first { $0.name == "Pão italiano" })
        // 2 fatias de pão italiano são 100 g.
        let imperialMeta = await imperial { DiaryFmt.entryMeta(bread) }
        #expect(imperialMeta == "2 fatias · 3,5 oz")
        #expect(DiaryFmt.entryMeta(bread) == "2 fatias · 100 g")
    }

    @Test("[RF-ALI-ALIMENTO-011] C02 Unidade imperial - a medida nova é digitada em oz e guardada em gramas") func c02Measure() async {
        await imperial {
            #expect(FoodUnits.label("g") == "oz")
            #expect(FoodUnits.stored(1, "g") == 28.35)
        }
    }

    @Test("[RF-ALI-ALIMENTO-011] C02 Unidade imperial - em Quanto? os gramas viram onças e o registro sai em gramas") func c02HowMuch() async throws {
        let w = FoodsWorld()
        let ctx = try #require(await w.state().context)
        let rice = try await w.useCases.food(ctx, "alimento-arroz-branco-cozido")
        let (options, quantity) = await imperial {
            (DiaryFmt.recordableMeasures(rice).map { DiaryFmt.measureOption($0, liquid: false) },
             HowMuch(Chosen.per100(rice), food: rice, measureId: "gram", quantity: "5").quantity)
        }
        #expect(options.contains("onças"))
        #expect(options.contains("escumadeira (3,2 oz)"))
        #expect(quantity == 141.75)
    }

    @Test("[RF-ALI-ALIMENTO-011] C02 em onças, a quantidade acima do limite não é aceita: 9.999 g no diário, 10.000 g num ingrediente") func c02Limit() async {
        await imperial {
            #expect(FoodUnits.storedQuantity(352, "gram") != nil)
            #expect(FoodUnits.storedQuantity(400, "gram") == nil)
        }
        #expect(FoodUnits.storedQuantity(9999, "gram") == 9999)
        #expect(FoodUnits.storedQuantity(10_000, "gram") == nil)
        #expect(FoodUnits.storedQuantity(10_000, "gram", max: FoodUnits.maxQuantity) == 10_000)
    }
}
