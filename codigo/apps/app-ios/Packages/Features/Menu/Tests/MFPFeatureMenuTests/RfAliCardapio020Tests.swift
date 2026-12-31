import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-020: discard the menu of the week (prototype Cardapio, `descartar`).
@MainActor @Suite struct RfAliCardapio020Tests {
    @Test("[RF-ALI-CARDAPIO-020] C01 Descartar - a semana volta a ficar sem cardápio, e as outras não mudam")
    func c01() async throws {
        let w = MenuWorld()
        let m = await w.week()
        var others = await w.gateway.state.menus
        others[week] = nil
        let texts = removalTexts(.week, try #require(m.s), meals: 4)
        #expect(texts.title == "Descartar o cardápio de 7 a 13 dez?" && texts.action == "Descartar")
        #expect(texts.body == "Ele sai para toda a família e não dá para desfazer. O diário e o que já foi comprado continuam.")
        m.removing = .week
        #expect(await m.discard().map(noticeText) == "Cardápio de 7 a 13 dez descartado.")
        #expect(m.removing == nil && m.s?.menu == .ready(nil))
        #expect(await w.gateway.state.menus == others)
        #expect(m.s?.guide?.visible == false)  // the first-use guide does not come back (RN-ALI-CARDAPIO-025)
    }

    @Test("[RF-ALI-CARDAPIO-020] C02 Cancelar - o cardápio continua como estava")
    func c02() async throws {
        let w = MenuWorld()
        let m = await w.week()
        m.removing = .week
        m.removing = nil
        #expect(m.line == "7 a 13 de dezembro · aprovado")
        #expect(await w.menu(week) != nil)
    }

    @Test("[RF-ALI-CARDAPIO-020] C05 Criar outro depois de descartar - nasce em rascunho, sem pedir para substituir")
    func c05() async throws {
        let m = await MenuWorld().week()
        await m.discard()
        await m.generate(replaceExisting: false, includeLateSnack: false)
        #expect(m.error == nil && m.finishGeneration() == .generated(week))
        #expect(m.line == "7 a 13 de dezembro · rascunho")
    }

    @Test("[RF-ALI-CARDAPIO-020] C06 Falha ao descartar - a mensagem aparece e o cardápio continua na tela")
    func c06() async throws {
        let w = MenuWorld()
        let m = await w.week()
        await w.edit { $0.failWith = MenuError(.network) }
        m.removing = .week
        #expect(await m.discard() == nil)
        #expect(m.removing == nil && m.error?.code == "network")
        #expect(m.line == "7 a 13 de dezembro · aprovado")
    }

    @Test("[RF-ALI-CARDAPIO-020] C07 Sem permissão ou semana passada - só consulta")
    func c07() async throws {
        let w = MenuWorld(.dependent)
        #expect(await w.week().s?.canEdit == false)
        await #expect(throws: MenuError(.forbidden, "adult-required")) { try await w.gateway.discardMenu(familyId: "familia-exemplo", menuId: "cardapio-2026-12-07") }
        #expect(await MenuWorld().week(MenuDay(2026, 11, 30)).s?.canEdit == false)
    }
}
