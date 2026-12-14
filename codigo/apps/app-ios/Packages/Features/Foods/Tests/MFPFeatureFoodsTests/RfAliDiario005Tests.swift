import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario005Tests {
    @Test("[RF-ALI-DIARIO-005] C01 Registrar porções de uma receita") func rfAliDiario005C01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .lunch)
        let recipe = try await open(m, "frango", "Frango ao curry com arroz")
        let h = HowMuch(recipe, food: nil, quantity: "1,5", excluded: m.current!.excluded)
        #expect(DiaryFmt.kcal(h.values.kcal) == "930")
        // Guilherme avoids lactose: the recipe asks for confirmation first (RF-ALI-RESTRICAO-005).
        #expect(!h.conflicts.isEmpty)
        await m.log([h.chosen])
        let entry = try #require(await logged(w).last)
        #expect(entry.kind == .recipe && entry.meal == .lunch && entry.quantity == 1.5)
    }

    @Test("[RF-ALI-DIARIO-005] C01 Registrar porções a partir do detalhe da receita") func rfAliDiario005C01FromRecipe() async throws {
        let w = FoodsWorld()
        let m = await w.add(recipe: "receita-frango-ao-curry-com-arroz")
        let recipe = try #require(m.opening)
        #expect(DiaryFmt.kcal(HowMuch(recipe, food: nil, quantity: "1").values.kcal) == "620")
        let h = HowMuch(recipe, food: nil, quantity: "2")
        #expect(DiaryFmt.kcal(h.values.kcal) == "1.240")
        await m.log([h.chosen])
        let entry = try #require(await logged(w).last)
        #expect(entry.kind == .recipe && entry.quantity == 2 && entry.meal == .afternoonSnack)
    }

    @Test("[RF-ALI-DIARIO-005] C02 Receita na lista de busca, com adição rápida") func rfAliDiario005C02() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .lunch)
        let r = try #require(await search(m, "frango"))
        let hit = try #require(r.recipes.first { $0.name == "Frango ao curry com arroz" })
        #expect("1 porção · \(DiaryFmt.kcal(hit.perServing.kcal)) kcal" == "1 porção · 620 kcal")
        m.toggle(.of(hit))
        await m.log(m.current!.chosen)
        let entry = try #require(await logged(w).last)
        #expect(entry.kind == .recipe && entry.quantity == 1)
    }
}
