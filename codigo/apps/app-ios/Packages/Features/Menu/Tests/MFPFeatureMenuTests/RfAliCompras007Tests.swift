import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-COMPRAS-007: clear the bought items (prototype ListaDeCompras, `limpo`).
@MainActor @Suite struct RfAliCompras007Tests {
    @Test("[RF-ALI-COMPRAS-007] C01 Limpar e desfazer - os 4 somem e Desfazer os devolve")
    func c01() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.clear()
        #expect(m.bought.isEmpty)
        await m.settle()
        #expect(w.snackbar.current?.text == "4 comprados apagados.")
        #expect(await w.service.checked.isEmpty)
        w.snackbar.performAction()
        await m.settle()
        #expect(m.bought == ["Ovos", "Limão", "Extrato de baunilha", "Tortilha"])
    }
}
