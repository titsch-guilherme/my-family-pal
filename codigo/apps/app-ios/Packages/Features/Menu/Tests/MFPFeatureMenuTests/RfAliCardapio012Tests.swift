import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-012: repeat a previous week (prototype Cardapio, `duplicarSemana`).
@MainActor @Suite struct RfAliCardapio012Tests {
    @Test("[RF-ALI-CARDAPIO-012] C01 Replicar a semana passada - a semana atual recebe as refeições copiadas, em Rascunho")
    func rfAliCardapio012C01() async throws {
        let w = MenuWorld()
        await w.edit { $0.menus[week] = nil }
        let m = await w.week()
        await m.openRepeatWeek()
        #expect(m.sheet == .repeatWeek)
        #expect(T.menuRepeatWhichWeek == "Repetir qual semana?")
        let weeks = try #require(m.pastWeeks.value)
        let source = try #require(weeks.first { MFmt.weekRangeShort($0.weekStart) == "30 nov a 6 dez" })
        #expect(pastWeekMeta(source) == "aprovado · 28 refeições")
        let notice = await m.repeatWeek(source: source.weekStart, target: week, replaceExisting: false)
        #expect(m.line == "7 a 13 de dezembro · rascunho")
        let menu = try #require(await w.menu(week))
        #expect(menu.status == .draft)
        #expect(menu.meals.count == 28)
        #expect(notice.map(noticeText) == "Semana repetida em 7 a 13 dez.")
    }

    @Test("[RF-ALI-CARDAPIO-012] C01 Semana com cardápio - pergunta antes de substituir (DEC-104 item 1)")
    func rfAliCardapio012C01Replace() async throws {
        let m = await MenuWorld().week()
        await m.repeatWeek(source: week.adding(weeks: -1), target: week, replaceExisting: false)
        #expect(m.replace == week.adding(weeks: -1))
        #expect(T.menuReplaceWeekTitle(MFmt.weekRangeShort(week)) == "Substituir o cardápio de 7 a 13 dez?")
        await m.repeatWeek(source: week.adding(weeks: -1), target: week, replaceExisting: true)
        #expect(m.replace == nil)
        #expect(m.line == "7 a 13 de dezembro · rascunho")
    }

    @Test("[RF-ALI-CARDAPIO-012] C01 Semana seguinte - a semana anterior com cardápio está entre as oferecidas (DIV-206)")
    func rfAliCardapio012C01NextWeek() async throws {
        let next = week.adding(weeks: 1)
        let m = await MenuWorld().week(next)
        await m.openRepeatWeek()
        let weeks = try #require(m.pastWeeks.value)
        // The four weeks before the one on screen: the one just before (with its approved menu) comes first.
        #expect(weeks.first?.weekStart == week)
        #expect(weeks.allSatisfy { $0.weekStart < next && $0.weekStart >= next.adding(weeks: -4) })
    }
}
