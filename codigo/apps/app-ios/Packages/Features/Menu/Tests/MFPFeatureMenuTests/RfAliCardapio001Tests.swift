import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-001: the week's menu (prototype Cardapio, states `semana` and `vazio`).
@MainActor @Suite struct RfAliCardapio001Tests {
    @Test("[RF-ALI-CARDAPIO-001] C01 Ver um dia - refeições do dia com receita, kcal por porção, porções de cada membro e o selo")
    func rfAliCardapio001C01() async throws {
        let m = await MenuWorld().week()
        #expect(m.title == "Esta semana")
        #expect(m.line == "7 a 13 de dezembro · aprovado")
        m.selectDay(MenuDay(2026, 12, 9))
        let s = try #require(m.s)
        #expect(MFmt.dayChip(s.day) == "Qua 9")
        #expect(dayLabel(s) == "Quarta, 9")
        #expect(m.mealNames == ["Pão com ovos mexidos", "Frango ao curry com arroz", "Iogurte com granola", "Omelete de legumes"])
        #expect(MFmt.mealName(.breakfast) == "Café da manhã")
        let snack = try #require(MenuRules.mealsOf(m.menu, s.day).first { $0.meal == .afternoonSnack })
        #expect(T.nutritionKcalPerServing(MFmt.kcal(snack.perServing.kcal)) == "234 kcal por porção")
        let labels = servingChips(snack, s.context).compactMap(\.label)
        #expect(labels.contains("Marina, 1,75 porção"))
        #expect(labels.contains("Guilherme, 1,5 porção"))
    }

    @Test("[RF-ALI-CARDAPIO-001] C02 Semana sem cardápio - Ainda não há cardápio para esta semana e Gerar cardápio para adultos")
    func rfAliCardapio001C02() async throws {
        let m = await MenuWorld().week(nextWeek)
        #expect(m.s?.menu == .ready(nil))
        #expect(m.s?.canEdit == true)
        #expect(T.menuEmptyTitle == "Ainda não há cardápio para esta semana")
        #expect(T.menuGenerate == "Gerar cardápio")
        #expect(T.menuRepeatWeek == "Repetir uma semana")
    }

    private var sunday: MenuDay { fakeMenuToday.adding(days: 1) }

    @Test("[RF-ALI-CARDAPIO-001] C03 Virada do dia - o Cardápio aberto em hoje passa para o domingo") func rfAliCardapio001C03() async {
        let w = MenuWorld(), m = await w.week()
        await m.checkToday()
        #expect(m.s?.day == fakeMenuToday)
        w.clock.go(to: sunday)
        await m.checkToday()
        #expect(m.s?.day == sunday && m.s?.today == sunday && m.s?.weekStart == week)
        #expect(m.menu != nil)
    }

    @Test("[RF-ALI-CARDAPIO-001] C03 no domingo à meia-noite, passa para a segunda da semana seguinte") func rfAliCardapio001C03NextWeek() async {
        let w = await MenuWorld().withDraft()
        w.clock.go(to: sunday)
        let m = await w.week()
        w.clock.go(to: nextWeek)
        await m.checkToday()
        #expect(m.s?.day == nextWeek && m.s?.weekStart == nextWeek && m.s?.past == false)
        #expect(m.menu?.weekStart == nextWeek)
    }

    @Test("[RF-ALI-CARDAPIO-001] C03 quem tinha escolhido outro dia continua nele") func rfAliCardapio001C03Chosen() async {
        let w = MenuWorld(), m = await w.week()
        m.selectDay(week)
        w.clock.go(to: sunday)
        await m.checkToday()
        #expect(m.s?.day == week && m.s?.today == sunday)
    }

    @Test("[RF-ALI-CARDAPIO-001] C03 com uma folha ou uma confirmação aberta, a tela espera") func rfAliCardapio001C03Held() async {
        let m = await MenuWorld().week()
        #expect(!m.holdsDay)
        m.sheet = .more
        #expect(m.holdsDay)
        m.sheet = nil
        m.approveOpen = true
        #expect(m.holdsDay)
        m.approveOpen = false
        m.removing = .day
        #expect(m.holdsDay)
        m.removing = nil
        #expect(!m.holdsDay)
    }
}
