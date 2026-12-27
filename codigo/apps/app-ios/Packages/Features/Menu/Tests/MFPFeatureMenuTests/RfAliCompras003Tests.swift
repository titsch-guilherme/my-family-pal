import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-COMPRAS-003: the list follows the menu; the app shows it on coming back (RN-ALI-COMPRAS-014).
@MainActor @Suite struct RfAliCompras003Tests {
    @Test("[RF-ALI-COMPRAS-003] C01 Tirar uma refeição do cardápio - ao voltar para o app, Peito de frango passa a 440 g no mesmo lugar")
    func c01() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        #expect(m.lines[5] == "Peito de frango · 875 g")
        // Marina swapped Saturday's curry on another device.
        await w.edit { list in
            list.toBuy[5].content = .menu(foodId: "peito-de-frango", name: "Peito de frango", amount: ShoppingAmount(437.5))
        }
        m.open()
        await m.settle()
        #expect(m.lines[5] == "Peito de frango · 440 g")
    }

    @Test("[RF-ALI-COMPRAS-003] puxar para atualizar lê a lista, e sem conseguir diz por quê")
    func pullToRefresh() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.edit { $0 = $0.removing("parmesao") }
        await m.refresh()
        #expect(m.lines.count == 8)
        #expect(w.snackbar.current == nil)
        await w.gateway.edit { $0.failWith = MenuError(.network) }
        await m.refresh()
        #expect(m.lines.count == 8)
        #expect(w.snackbar.current?.text == T.commonNetwork)
    }
}
