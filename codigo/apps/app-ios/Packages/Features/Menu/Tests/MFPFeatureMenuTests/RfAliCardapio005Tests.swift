import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-005: approve the menu (prototype Cardapio, states `aprovar` and `aprovado`).
@MainActor @Suite struct RfAliCardapio005Tests {
    @Test("[RF-ALI-CARDAPIO-005] C01 Aprovação - Aprovar e confirmar muda o estado para Aprovado")
    func rfAliCardapio005C01() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        #expect(T.menuApproveTitle(MFmt.weekRangeShort(nextWeek)) == "Aprovar o cardápio de 14 a 20 dez?")
        m.approveOpen = true
        let notice = await m.approve()
        #expect(!m.approveOpen)
        #expect(m.line == "14 a 20 de dezembro · aprovado")
        #expect(await w.menu(nextWeek)?.status == .approved)
        #expect(notice.map(noticeText) == "Cardápio de 14 a 20 dez aprovado.")
        #expect(m.menu?.status != .draft)
    }

    @Test("[RF-ALI-CARDAPIO-005] C02 Edição de cardápio aprovado - ajustar uma refeição mantém o cardápio Aprovado")
    func rfAliCardapio005C02() async throws {
        let w = MenuWorld()
        let sunday = MenuDay(2026, 12, 13)
        let m = await w.adjust(sunday, .lunch)
        m.setServing("guilherme", "2")
        #expect(await m.save())
        #expect(await w.meal(sunday, .lunch)?.servings.first { $0.memberId == "guilherme" }?.servings == 2)
        #expect(await w.menu(week)?.status == .approved)
        #expect(await w.week().line == "7 a 13 de dezembro · aprovado")
    }
}
