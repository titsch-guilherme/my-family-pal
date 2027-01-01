import Foundation
import Testing
import ViewInspector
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

    @Test("[RF-ALI-CARDAPIO-011] C01 No domingo, só o cardápio de amanhã falha - hoje fica, amanhã avisa, e tentar de novo lê só ele (DIV-2802)")
    func rfAliCardapio011Sunday() async throws {
        let w = await MenuWorld().withDraft()
        w.clock.go(to: fakeMenuToday.adding(days: 1))
        await w.edit { $0.failWeeks = [nextWeek] }
        let m = await w.today()
        var t = try #require(m.state.value)
        #expect(!t.today.meals.isEmpty && t.tomorrow.date == nextWeek && t.tomorrow.meals.isEmpty && t.tomorrowUnread)
        let screen = MenuTodayView(model: m, onBack: {}, onOpenWeek: {})
        #expect(throws: Never.self) { try screen.inspect().find(text: T.commonLoadError) }
        #expect(throws: (any Error).self) { try screen.inspect().find(text: T.menuNoMealsDay) }
        await m.retryTomorrow()
        #expect(m.state.value?.tomorrowUnread == true)
        await w.edit { $0.failWeeks = [] }
        await m.retryTomorrow()
        t = try #require(m.state.value)
        #expect(!t.tomorrowUnread && !t.tomorrow.meals.isEmpty)
        #expect(throws: (any Error).self) { try screen.inspect().find(text: T.commonLoadError) }
    }

    @Test("[RF-ALI-CARDAPIO-011] C01 No domingo, a semana seguinte falha e não tem cardápio - tentar de novo mostra amanhã sem refeições (DIV-2802)")
    func rfAliCardapio011SundayNoMenu() async throws {
        let w = MenuWorld()
        w.clock.go(to: fakeMenuToday.adding(days: 1))
        await w.edit { $0.menus[nextWeek] = nil; $0.failWeeks = [nextWeek] }
        let m = await w.today()
        #expect(m.state.value?.tomorrowUnread == true)
        await w.edit { $0.failWeeks = [] }
        await m.retryTomorrow()
        let t = try #require(m.state.value)
        #expect(!t.tomorrowUnread && t.tomorrow.meals.isEmpty && !t.today.meals.isEmpty)
        let screen = MenuTodayView(model: m, onBack: {}, onOpenWeek: {})
        #expect(throws: (any Error).self) { try screen.inspect().find(text: T.commonLoadError) }
    }

    @Test("[RF-ALI-CARDAPIO-011] C01 No domingo, amanhã já lido fica quando só a releitura da semana seguinte falha (DIV-2802)")
    func rfAliCardapio011SundayReread() async throws {
        let w = await MenuWorld().withDraft()
        w.clock.go(to: fakeMenuToday.adding(days: 1))
        let m = await w.today()
        let before = try #require(m.state.value).tomorrow
        #expect(!before.meals.isEmpty)
        await w.edit { $0.failWeeks = [nextWeek] }
        await m.load()
        let t = try #require(m.state.value)
        #expect(t.tomorrow == before && !t.tomorrowUnread)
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
