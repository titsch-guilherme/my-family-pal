import Foundation
@testable import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-COMPRAS-001: see the family's shopping list (prototype ListaDeCompras). The screen drawn over the in-memory
/// service, read with ViewInspector.
@MainActor @Suite struct RfAliCompras001Tests {
    private func screen(_ w: ShoppingWorld, _ m: ShoppingModel, onViewMenu: @escaping () -> Void = {}) throws -> InspectableView<ViewType.View<ShoppingView>> {
        try ShoppingView(model: m, snackbar: w.snackbar, onBack: {}, onViewMenu: onViewMenu).inspect().find(ShoppingView.self)
    }

    private func has(_ view: InspectableView<ViewType.View<ShoppingView>>, label: String) -> Bool { (try? view.find(viewWithAccessibilityLabel: label)) != nil }
    private func has(_ view: InspectableView<ViewType.View<ShoppingView>>, text: String) -> Bool { (try? view.find(text: text)) != nil }
    /// A paragraph of the screen: on the iPhone it is a `UILabel`, which `find(text:)` does not read.
    private func has(_ view: InspectableView<ViewType.View<ShoppingView>>, paragraph: String) -> Bool {
        (try? view.find(MfpParagraph.self, where: { try $0.actualView().text == paragraph })) != nil
    }

    @Test("[RF-ALI-COMPRAS-001] C01 Abrir a lista pelo Cardápio - o ícone do topo abre o que falta e 4 comprados recolhido")
    func c01() async throws {
        var opened = 0
        let week = await MenuWorld().week()
        let menu = MenuWeekView(model: week, sectionNav: nil, snackbar: MfpSnackbarCenter(), onAdjust: { _ in }, onLink: nil, onList: { opened += 1 })
        try menu.inspect().find(MfpIconButton.self, where: { (try? $0.find(viewWithAccessibilityLabel: "Lista de compras")) != nil }).find(ViewType.Button.self).tap()
        #expect(opened == 1)
        let w = ShoppingWorld()
        let m = await w.open()
        #expect(m.lines.contains("Parmesão") && m.lines.contains("Peito de frango · 875 g"))
        #expect(!m.showsChecked)
        let view = try screen(w, m)
        #expect(has(view, text: "4 comprados"))
        #expect(try !view.find(ViewType.DisclosureGroup.self).isExpanded())
    }

    @Test("[RF-ALI-COMPRAS-001] C03 Lista vazia - explica de onde vêm os itens e oferece Adicionar item e Ver cardápio")
    func c03() async throws {
        let w = ShoppingWorld(.emptyFamily)
        let m = await w.open()
        var menus = 0
        let view = try screen(w, m, onViewMenu: { menus += 1 })
        #expect(has(view, text: T.shoppingEmptyTitle) && has(view, paragraph: T.shoppingEmptyBody))
        try view.find(button: "Ver cardápio").tap()
        #expect(menus == 1)
        try view.find(button: "Adicionar item").tap()
        #expect(m.field == .new)
        #expect(has(try screen(w, m), label: "Novo item"))
    }

    @Test("[RF-ALI-COMPRAS-001] C04 Dependente com conta usa a lista - vê o ícone no Cardápio e adiciona Maçã")
    func c04() async throws {
        let week = await MenuWorld(.dependent).week()
        let menu = MenuWeekView(model: week, sectionNav: nil, snackbar: MfpSnackbarCenter(), onAdjust: { _ in }, onLink: nil)
        #expect((try? menu.inspect().find(viewWithAccessibilityLabel: "Lista de compras")) != nil)
        let w = ShoppingWorld(.dependent)
        let m = await w.open()
        m.startAdding()
        m.done("Maçã")
        await m.settle()
        #expect(await w.service.toBuy.last?.content == .written("Maçã"))
    }

    @Test("[RF-ALI-COMPRAS-001] C05 Sem conexão - a lista guardada continua com o aviso da hora, e nada pode ser mudado")
    func c05() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.showsChecked = true
        w.connectivity.set(false)
        m.open()
        await m.settle()
        let time = shoppingNow.formatted(date: .omitted, time: .shortened)
        var view = try screen(w, m)
        #expect(has(view, text: "Sem conexão, mostrando dados de \(time). Conecte-se para mudar a lista."))
        #expect(m.lines.count == 9)
        #expect(try view.find(MfpCheckboxMark.self).isDisabled())
        #expect(try view.find(button: "Limpar comprados").isDisabled())
        #expect(!has(view, text: "Adicionar item"))
        #expect(!has(view, label: "Mover Parmesão"))
        // Back online: it is read again and can be changed.
        await w.edit { $0 = $0.removing("papel-toalha") }
        w.connectivity.set(true)
        await m.settle()
        #expect(m.lines.count == 8)
        view = try screen(w, m)
        #expect(!(try view.find(MfpCheckboxMark.self).isDisabled()))
        #expect(has(view, label: "Mover Parmesão"))
    }

    @Test("[RF-ALI-COMPRAS-001] C05 Abrir o app já sem conexão mostra a lista guardada no aparelho")
    func c05Closed() async throws {
        let w = ShoppingWorld()
        _ = await w.open()
        w.connectivity.set(false)
        let m = await w.open()
        #expect(m.lines.count == 9)
        #expect(m.state.value?.savedAt == shoppingNow)
    }

    @Test("[RF-ALI-COMPRAS-001] sem conexão e sem lista guardada - explica, e carrega quando a conexão volta")
    func offlineWithNothing() async throws {
        let w = ShoppingWorld()
        w.connectivity.set(false)
        let m = await w.open()
        #expect(m.state == .failed(MenuError(.network)))
        w.connectivity.set(true)
        await m.settle()
        #expect(m.lines.count == 9)
    }

    @Test("[RF-ALI-COMPRAS-001] primeiro uso - a lista que ainda não existe é preparada antes de aparecer")
    func firstUse() async throws {
        var list = fakeShoppingList
        list.ready = false
        let w = ShoppingWorld(list: list)
        let m = await w.open()
        #expect(m.lines.count == 9)
        #expect(await w.sent.prepared == 1)
    }

    @Test("[RF-ALI-COMPRAS-001] a leitura que falha oferece Tentar de novo")
    func retries() async throws {
        let w = ShoppingWorld()
        await w.gateway.edit { $0.failWith = MenuError(.network) }
        let m = await w.open()
        await w.gateway.edit { $0.failWith = nil }
        try screen(w, m).find(button: "Tentar de novo").tap()
        await m.settle()
        #expect(m.lines.count == 9)
    }

    @Test("[RF-ALI-COMPRAS-001] quem saiu da família deixa de ver a lista guardada")
    func leftTheFamily() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.gateway.edit { $0.failWith = .noFamily }
        m.open()
        await m.settle()
        #expect(m.state == .failed(.noFamily))
        // Nor does it open again without a connection.
        w.connectivity.set(false)
        #expect(await w.open().state == .failed(MenuError(.network)))
    }

    @Test("[RF-ALI-COMPRAS-001] primeira vez no aparelho - a lista mostra o esqueleto das linhas dela")
    func skeleton() throws {
        let w = ShoppingWorld()
        _ = try screen(w, w.closed()).find(MfpFirstLoad<ShoppingSkeleton>.self)
        _ = try ShoppingSkeleton().inspect().find(viewWithAccessibilityLabel: "Carregando")
    }
}
