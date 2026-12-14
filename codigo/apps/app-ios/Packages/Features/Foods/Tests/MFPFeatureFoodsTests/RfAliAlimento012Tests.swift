import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento012Tests {
    @Test("[RF-ALI-ALIMENTO-012] C01 Escolher a categoria") func rfAliAlimento012C01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Pão de forma integral"; $0.category = "bread-and-bakery"; $0.carbsG = "43"; $0.proteinG = "12"; $0.fatG = "4" }
        #expect(await m.save() == nil)
        #expect(await w.state().family.first { $0.name == "Pão de forma integral" }?.category == "bread-and-bakery")
        #expect(Fmt.categoryName("bread-and-bakery") == "Pães e panificados")
    }

    @Test("[RF-ALI-ALIMENTO-012] C02 Filtrar a busca") func rfAliAlimento012C02() async throws {
        let m = await FoodsWorld().list()
        await m.setCategory("dairy")
        let names = items(m)?.items.map(\.name) ?? []
        #expect(names.contains("Iogurte natural integral") && names.contains("Iogurte de morango da Lia"))
        #expect(!names.contains("Pão de queijo da vó") && !names.contains("Arroz branco cozido"))
        // Tapping the chosen chip again goes back to all.
        await m.setCategory("dairy")
        #expect(items(m)?.items.contains { $0.name == "Pão de queijo da vó" } == true)
    }
}
