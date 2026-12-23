import Foundation
import Testing
import MFPDesignSystem
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-008: navigate between weeks and consult past weeks (prototype Cardapio, `semanaPassada`).
@MainActor @Suite struct RfAliCardapio008Tests {
    @Test("[RF-ALI-CARDAPIO-008] C01 Navegação - a semana seguinte mostra o cardápio dela ou Ainda não há cardápio para esta semana")
    func rfAliCardapio008C01() async {
        let m = await MenuWorld().week()
        #expect(m.title == "Esta semana")
        await m.goWeek(nextWeek)
        #expect(m.s?.menu == .ready(nil))
        #expect(m.title == "Próxima semana")
        #expect(m.line == "14 a 20 de dezembro")
        #expect(T.menuNextWeek == "Próxima semana")
    }

    @Test("[RF-ALI-CARDAPIO-008] C03 Deslizar para mudar a semana")
    func rfAliCardapio008C03() async {
        let m = await MenuWorld().week()
        // Right to left is the next week, left to right the previous one; a vertical drag stays a scroll.
        #expect(MfpSwipe.page(CGSize(width: -120, height: 0)) == .next)
        #expect(MfpSwipe.page(CGSize(width: 120, height: 0)) == .previous)
        #expect(MfpSwipe.page(CGSize(width: 50, height: 200)) == nil)
        await m.goWeek(nextWeek)
        #expect(m.title == "Próxima semana")
        await m.goWeek(week)
        #expect(m.title == "Esta semana")
    }

    @Test("[RF-ALI-CARDAPIO-008] C02 Semana passada - somente leitura")
    func rfAliCardapio008C02() async throws {
        let m = await MenuWorld().week()
        await m.goWeek(week.adding(weeks: -1))
        #expect(m.line == "30 de novembro a 6 de dezembro · aprovado")
        #expect(m.title == "Semana passada")
        #expect(T.menuPastWeekBanner == "Semana passada. Só consulta: para usar de novo, repita a semana.")
        let s = try #require(m.s)
        #expect(s.past)
        #expect(!s.canEdit)
        #expect(s.repeatTarget == week)
        #expect(T.menuRepeatThisWeek == "Repetir esta semana")
    }
}
