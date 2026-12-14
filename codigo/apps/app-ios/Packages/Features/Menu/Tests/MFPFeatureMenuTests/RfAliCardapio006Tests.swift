import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-006: generate again, replacing the menu (prototype Cardapio, `gerar` with a menu).
@MainActor @Suite struct RfAliCardapio006Tests {
    @Test("[RF-ALI-CARDAPIO-006] C01 Substituição com confirmação - avisa a substituição, só gera depois de confirmar e nasce em Rascunho")
    func rfAliCardapio006C01() async throws {
        let w = MenuWorld()
        let m = await w.week()
        #expect(m.menu?.status == .approved)
        #expect(T.menuReplaceApprovedHint == "O cardápio de agora é descartado e o novo nasce em rascunho.")
        // Without the confirmation the service refuses; the menu stays.
        await m.generate(replaceExisting: false, includeLateSnack: false)
        #expect(m.error?.code == "menu-exists")
        #expect(await w.menu(week)?.status == .approved)
        await m.generate(replaceExisting: true, includeLateSnack: false)
        #expect(m.line == "7 a 13 de dezembro · rascunho")
        #expect(await w.menu(week)?.status == .draft)
    }

    @Test("[RF-ALI-CARDAPIO-006] C02 Cancelar - o cardápio atual permanece")
    func rfAliCardapio006C02() async {
        let w = MenuWorld()
        let m = await w.week()
        m.sheet = .more
        m.sheet = .generate
        m.sheet = nil
        #expect(await w.menu(week)?.menuId == "cardapio-2026-12-07")
        #expect(m.line == "7 a 13 de dezembro · aprovado")
    }
}
