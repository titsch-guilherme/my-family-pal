import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-011: today's menu (prototype Cardapio, state `hoje`).
@MainActor @Suite struct RfAliCardapio011Tests {
    @Test("[RF-ALI-CARDAPIO-011] C01 Hoje - as refeições de hoje e de amanhã, com as porções de cada um")
    func rfAliCardapio011C01() async throws {
        let t = try #require(await MenuWorld().today().state.value)
        #expect(todayHeading(T.nutritionToday, t.today.date) == "Hoje, sábado 12")
        #expect(todayHeading(T.nutritionTomorrow, t.tomorrow.date) == "Amanhã, domingo 13")
        #expect((t.today.meals + t.tomorrow.meals).map(\.recipeName)
            == ["Pão com ovos mexidos", "Frango ao curry com arroz", "Iogurte com granola", "Omelete de legumes", "Arroz com frango grelhado"])
        #expect(servingChips(t.today.meals[1], t.context).compactMap(\.label).contains("Guilherme, 1 porção"))
        #expect(!t.draft)
    }

    @Test("[RF-ALI-CARDAPIO-011] C02 Cardápio em rascunho - mostra o conteúdo com o selo Rascunho")
    func rfAliCardapio011C02() async throws {
        let w = MenuWorld()
        await w.edit { $0.menus[week]?.status = .draft }
        let t = try #require(await w.today().state.value)
        #expect(t.draft)
        #expect(T.menuStatusDraft == "Rascunho")
        #expect(t.today.meals.count + t.tomorrow.meals.count == 5)
    }

    @Test("[RF-ALI-CARDAPIO-011] RN-ALI-CARDAPIO-028 Hoje e Amanhã passam para os dias novos") func rfAliCardapio011Turn() async throws {
        let w = MenuWorld(), m = await w.today()
        w.clock.go(to: fakeMenuToday.adding(days: 1))
        await m.checkToday()
        let t = try #require(m.state.value)
        #expect(t.today.date == fakeMenuToday.adding(days: 1) && t.tomorrow.date == nextWeek)
    }

    @Test("[RF-ALI-CARDAPIO-011] RN-ALI-CARDAPIO-028 sem rede na virada, o que estava na tela fica, e a próxima conferência tenta de novo") func rfAliCardapio011TurnOffline() async throws {
        let w = MenuWorld(), m = await w.today()
        let sunday = fakeMenuToday.adding(days: 1)
        w.clock.go(to: sunday)
        await w.edit { $0.failWith = MenuError(.network) }
        await m.checkToday()
        #expect(m.state.value?.today.date == fakeMenuToday)
        await w.edit { $0.failWith = nil }
        await m.checkToday()
        #expect(m.state.value?.today.date == sunday)
    }
}
