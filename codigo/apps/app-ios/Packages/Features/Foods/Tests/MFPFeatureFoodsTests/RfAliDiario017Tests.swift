import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario017Tests {
    @Test("[RF-ALI-DIARIO-017] C01 Juntar e registrar") func rfAliDiario017C01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .breakfast)
        let before = await w.state().entries.count
        let quick = m.current!.quick.recent + m.current!.quick.favorites
        let bread = try #require(quick.first { $0.name == "Pão italiano" })
        let banana = try #require(quick.first { $0.name == "Banana" })
        m.toggle(.of(bread))
        m.toggle(.of(banana))
        #expect(m.current!.chosen.count == 2)
        await m.log(m.current!.chosen)
        let added = await logged(w).suffix(2)
        #expect(await w.state().entries.count == before + 2)
        #expect(added.map(\.name) == ["Pão italiano", "Banana"])
        #expect(added.allSatisfy { $0.meal == .breakfast })
        #expect(m.done)
        // Back in the diary, the snackbar says what was logged.
        let notice = try #require(w.changes.notice)
        #expect(noticeText(notice) == "2 itens registrados no café da manhã.")
    }

    @Test("[RF-ALI-DIARIO-017] C02 Desistir") func rfAliDiario017C02() async throws {
        let w = FoodsWorld()
        let m = await w.add()
        let before = await w.state().entries.count
        let quick = m.current!.quick.recent
        for name in ["Pão italiano", "Banana"] { if let q = quick.first(where: { $0.name == name }) { m.toggle(.of(q)) } }
        #expect(T.addFoodDiscardTitle(String(m.current!.chosen.count)) == "Descartar 2 itens escolhidos?")
        #expect(await w.state().entries.count == before)
        #expect(!m.done)
    }
}
