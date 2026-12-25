import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento001Tests {
    @Test("[RF-ALI-ALIMENTO-001] C01 Busca encontra itens do catálogo base e da família") func rfAliAlimento001C01() async throws {
        let m = await FoodsWorld().list()
        #expect(items(m)?.family.count == 3)
        m.setText("iogurte")
        await settle(m)
        let r = try #require(items(m))
        // The family's yogurt first, then the base ones, each with its meta line and macros.
        #expect(r.family.map(\.name) == ["Iogurte de morango da Lia"])
        #expect(r.base.map(\.name).contains("Iogurte natural integral") && r.base.map(\.name).contains("Iogurte grego natural"))
        #expect(!r.items.contains { $0.name == "Pão de queijo da vó" })
        #expect(r.items.map(foodMeta).contains("1 pote · 170 g · 104 kcal"))
        #expect(r.base.contains { $0.verified })
    }

    @Test("[RF-ALI-ALIMENTO-001] C02 Busca sem resultado") func rfAliAlimento001C02() async throws {
        let m = await FoodsWorld().list()
        m.setText("xyzw")
        await settle(m)
        #expect(items(m)?.items.isEmpty == true)
        #expect(T.addFoodNothingFound("xyzw") == "Nada encontrado para “xyzw”")
    }

    @Test("[RF-ALI-ALIMENTO-001] C03 Busca curta demais") func rfAliAlimento001C03() async throws {
        // One character does not search: the list stays as it was, and the use case sends no text.
        #expect(FoodsUseCases.searchText(" i ") == "")
        let m = await FoodsWorld().list()
        m.setText("i")
        #expect(items(m)?.family.count == 3)
    }

    @Test("[RF-ALI-ALIMENTO-001] C04 Favoritos primeiro no Adicionar alimento") func rfAliAlimento001C04() async throws {
        // In the fake, "Iogurte natural integral" is a favorite of Guilherme (the scenario's member is any one with it).
        let m = await FoodsWorld().add()
        let r = try #require(await search(m, "iogurte"))
        let s = try #require(m.current)
        let base = s.favoritesFirst(r.foods).filter { $0.source == .base }
        #expect(base.first?.name == "Iogurte natural integral")
    }

    @Test("[RF-ALI-ALIMENTO-001] C03 Busca curta demais: apagar o texto letra a letra volta à lista inteira (DIV-1174)") func rfAliAlimento001C03Erased() async throws {
        let m = await FoodsWorld().list()
        m.setText("iogurte")
        await settle(m)
        #expect(items(m)?.family.count == 1)
        m.debounce = .milliseconds(50)
        m.setText("i")
        let pending = m.searchTask
        try await Task.sleep(for: .milliseconds(10))
        // "i" and nothing are the same search, still on its way when the last letter goes.
        m.setText("")
        await pending?.value
        await settle(m)
        #expect(m.state.value?.text == "")
        #expect(items(m)?.family.count == 3)
    }

    @Test("[RF-ALI-ALIMENTO-001] Carregar mais traz o 26º em diante") func loadMore() async throws {
        let w = FoodsWorld(edit: { s in
            let first = s.family[0]
            s.family = (1...30).map { n in var f = first; f.foodId = "f-\(n)"; f.name = String(format: "Alimento %02d", n); return f }
        })
        let m = await w.list()
        #expect(items(m)?.family.count == 25)
        await m.loadMore()
        #expect(items(m)?.items.contains { $0.name == "Alimento 30" } == true)
    }
}
