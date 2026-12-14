import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario008Tests {
    private func entry(_ w: FoodsWorld, _ name: String) async -> DiaryEntry? {
        await w.state().entries.first { $0.memberId == "guilherme" && $0.date == today && $0.entry.name == name }?.entry
    }

    @Test("[RF-ALI-DIARIO-008] C01 Editar a quantidade") func rfAliDiario008C01() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let bread = try #require(m.d.entries.first { $0.name == "Pão italiano" })
        await m.startEdit(bread)
        #expect(m.editFood?.foodId == bread.sourceId)
        #expect(await m.saveEdit(bread, meal: bread.meal, measureId: bread.measureId, quantity: 1))
        #expect(await entry(w, "Pão italiano")?.quantity == 1)
        #expect(DiaryFmt.entryMeta(m.d.entries.first { $0.name == "Pão italiano" }!).hasPrefix("1 fatia · 50 g"))
    }

    @Test("[RF-ALI-DIARIO-008] C02 Mover para outra refeição") func rfAliDiario008C02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let banana = try #require(m.d.entries.first { $0.name == "Banana" })
        #expect(await m.saveEdit(banana, meal: .afternoonSnack, measureId: nil, quantity: banana.quantity))
        #expect(await entry(w, "Banana")?.meal == .afternoonSnack)
    }

    @Test("[RF-ALI-DIARIO-008] C03 Remover") func rfAliDiario008C03() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        var undo: (() -> Void)?
        var notices: [String] = []
        m.onNotice = { n, u in notices.append(noticeText(n)); if u != nil { undo = u } }
        await m.remove(try #require(m.d.entries.first { $0.name == "Requeijão" }))
        #expect(notices == ["Item removido."])
        #expect(!m.d.entries.contains { $0.name == "Requeijão" })
        let restore = try #require(undo)
        restore()
        for _ in 0..<50 where await entry(w, "Requeijão") == nil || !m.d.entries.contains(where: { $0.name == "Requeijão" }) { await Task.yield() }
        let again = try #require(await entry(w, "Requeijão"))
        #expect(again.meal == .breakfast && again.quantity == 1)
        #expect(m.d.entries.contains { $0.name == "Requeijão" })
    }
}
