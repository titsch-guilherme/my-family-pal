import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-019: clear a day of the menu (prototype Cardapio, `limparDia` and `diaVazio`).
@MainActor @Suite struct RfAliCardapio019Tests {
    let sat = MenuDay(2026, 12, 12)

    @Test("[RF-ALI-CARDAPIO-019] C01 Limpar o dia - confirma, o dia fica sem refeições e o cardápio continua aprovado")
    func c01() async throws {
        let w = MenuWorld()
        let m = await w.week()
        let before = try #require(await w.menu(week))
        let texts = removalTexts(.day, try #require(m.s), meals: MenuRules.mealsOf(m.menu, sat).count)
        #expect(texts.title == "Limpar sábado, 12?" && texts.action == "Limpar o dia")
        #expect(texts.body == "As 4 refeições desse dia saem do cardápio da família. O que já está no diário continua lá.")
        m.removing = .day
        #expect(await m.clearDay().map(noticeText) == "Sábado, 12 ficou sem refeições.")
        #expect(m.removing == nil && m.line == "7 a 13 de dezembro · aprovado")
        #expect(await w.menu(week)?.meals == before.meals.filter { $0.date != sat })
        #expect(MenuRules.emptyMeals(m.menu, sat) == [.breakfast, .lunch, .afternoonSnack, .dinner])
    }

    @Test("[RF-ALI-CARDAPIO-019] C02 Cancelar - nada muda")
    func c02() async throws {
        let w = MenuWorld()
        let m = await w.week()
        let before = await w.menu(week)
        m.removing = .day
        m.removing = nil
        #expect(await w.menu(week) == before)
    }

    @Test("[RF-ALI-CARDAPIO-019] C03 Escolher de novo depois de limpar - só a refeição escolhida volta")
    func c03() async throws {
        let w = MenuWorld()
        await w.week().clearDay()
        let m = await w.adjust(sat, .dinner)
        #expect(m.content?.adjustment == nil && m.search?.room == 10)  // the search opens at once
        #expect(await m.choose("Salada de grão-de-bico"))
        #expect(w.changes.take() == .mealSaved)
        #expect(await w.menu(week)?.meals.filter { $0.date == sat }.map(\.recipeName) == ["Salada de grão-de-bico"])
        #expect(T.menuChooseMealNamed(MFmt.mealInText(.dinner)) == "Escolher jantar")
    }

    @Test("[RF-ALI-CARDAPIO-019] C06 Dia já vazio - o serviço recusa, e a tela não oferece a ação sem refeições")
    func c06() async throws {
        let m = await MenuWorld().week()
        await m.clearDay()
        #expect(MenuRules.mealsOf(m.menu, sat).isEmpty)
        #expect(await m.clearDay() == nil)
        #expect(m.error?.code == "day-already-empty")
    }

    @Test("[RF-ALI-CARDAPIO-019] C07 Sem permissão ou semana passada - a ação não é oferecida")
    func c07() async throws {
        #expect(await MenuWorld(.dependent).week().s?.canEdit == false)
        #expect(await MenuWorld().week(MenuDay(2026, 11, 30)).s?.canEdit == false)
    }

    @Test("[RF-ALI-CARDAPIO-019] C01 o comando segue o contrato")
    func contract() async throws {
        let transport = StubTransport(body: Data(#"{"result":{},"version":4}"#.utf8))
        let g = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport))
        try await g.clearDay(familyId: "f-1", menuId: "m-1", date: sat)
        try await g.discardMenu(familyId: "f-1", menuId: "m-1")
        for (request, name) in zip(transport.requests, ["ClearMenuDay", "DiscardWeeklyMenu"]) {
            #expect(request.url?.path.hasSuffix("/commands/\(name)") == true)
            #expect(ContractSchema.violations(of: try #require(request.httpBody), against: try ContractSchema.load("nutrition", "commands", name)) == [])
        }
    }
}
