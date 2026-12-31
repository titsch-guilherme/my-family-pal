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
        #expect(DiaryFmt.discardTitle(m.current!.chosen.count) == "Descartar 2 itens escolhidos?")
        #expect(await w.state().entries.count == before)
        #expect(!m.done)
    }

    @Test("[RF-ALI-DIARIO-017] Com um item escolhido, os textos ficam no singular (DIV-2475)") func singular() {
        #expect(DiaryFmt.logChosen(1) == "Registrar 1 item")
        #expect(DiaryFmt.logChosen(2) == "Registrar 2 itens")
        #expect(DiaryFmt.chosenSummary(1, kcal: 227) == "Escolhido: 1 item · 227 kcal. A quantidade e a medida podem ser ajustadas antes de registrar.")
        #expect(DiaryFmt.chosenSummary(2, kcal: 227) == "Escolhidos: 2 itens · 227 kcal. Quantidade e medida de cada um podem ser ajustadas antes de registrar.")
        #expect(DiaryFmt.discardTitle(1) == "Descartar 1 item escolhido?")
        #expect(DiaryFmt.discardBody(["Iogurte"]) == "Iogurte ainda não foi registrado.")
        #expect(DiaryFmt.discardBody(["Pão", "Banana"]) == "Pão e Banana ainda não foram registrados.")
    }
}
