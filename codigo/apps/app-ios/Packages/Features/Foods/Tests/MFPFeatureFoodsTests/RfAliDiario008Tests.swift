import Foundation
import MFPDesignSystem
import Testing
import ViewInspector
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

    @Test("[RF-ALI-DIARIO-008] C02 só a refeição muda - a quantidade e a medida alteradas em outro aparelho continuam") func untouched() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        // As the page opened, with "1" in the field.
        let opened = try #require(m.d.entries.first { $0.name == "Banana" })
        let elsewhere = await w.diary()
        #expect(await elsewhere.saveEdit(opened, meal: opened.meal, measureId: nil, quantity: 3))
        await m.load()
        #expect(m.d.entries.first { $0.entryId == opened.entryId }?.quantity == 3)
        let edit = EntryEdit(opened, food: nil, measureId: opened.measureId ?? "", quantity: Fmt.typed(FoodUnits.typedQuantity(opened.quantity ?? 1, opened.measureId)))
        #expect(await m.saveEdit(opened, meal: .dinner, measureId: opened.measureId, quantity: edit.quantity))
        let now = try #require(await entry(w, "Banana"))
        #expect(now.meal == .dinner && now.quantity == 3 && now.measureId == opened.measureId)
    }

    @Test("[RF-ALI-DIARIO-008] C02 a tela \"Alterar registro\" grava pelo registro de quando abriu, e não pelo relido") func savesFromOpened() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let opened = try #require(m.d.entries.first { $0.name == "Banana" })
        let elsewhere = await w.diary()
        #expect(await elsewhere.saveEdit(opened, meal: opened.meal, measureId: nil, quantity: 3))
        await m.load()
        let now = try #require(m.d.entries.first { $0.entryId == opened.entryId })
        #expect(now.quantity == 3)
        var closed = false
        let page = EditEntryPage(model: m, entry: now, opened: opened, who: nil) { closed = true }
        try page.inspect().find(button: "Salvar").tap()
        for _ in 0..<400 where !closed { try await Task.sleep(for: .milliseconds(5)) }
        #expect(closed)
        #expect(await entry(w, "Banana")?.quantity == 3)
    }

    @Test("[RF-ALI-DIARIO-008] C02 a medida muda aqui e a quantidade, em outro aparelho - a medida leva junto a quantidade que a pessoa viu") func measureTakesTheQuantity() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let opened = try #require(m.d.entries.first { $0.name == "Banana" })
        let elsewhere = await w.diary()
        #expect(await elsewhere.saveEdit(opened, meal: opened.meal, measureId: nil, quantity: 3))
        await m.load()
        let now = try #require(m.d.entries.first { $0.entryId == opened.entryId })
        #expect(now.quantity == 3)
        #expect(await m.saveEdit(opened, meal: opened.meal, measureId: "gram", quantity: opened.quantity, now: now))
        let saved = try #require(await entry(w, "Banana"))
        #expect(saved.measureId == "gram" && saved.quantity == opened.quantity)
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
