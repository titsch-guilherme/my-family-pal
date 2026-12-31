import Foundation
import MFPDesignSystem
import MFPNetworking
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-COMPRAS-008 (RN-ALI-COMPRAS-017): the shopping list opens from the four sections of Alimentação. Here, the icon of
/// Cardápio and the way out of the list to the week.
@MainActor @Suite struct RfAliCompras008Tests {
    @Test("[RF-ALI-COMPRAS-008] C01 Ícone nas quatro seções - Cardápio")
    func c01() async {
        let week = MenuWeekView(model: await MenuWorld().week(), sectionNav: nil, snackbar: MfpSnackbarCenter(), onAdjust: { _ in }, onLink: nil)
        #expect((try? week.inspect().find(viewWithAccessibilityLabel: "Lista de compras")) != nil)
    }

    @Test("[RF-ALI-COMPRAS-008] C03 Voltar para a seção de origem - na lista aberta por outra seção, Voltar chama a seção")
    func c03() throws {
        let w = ShoppingWorld()
        var backs = 0, menus = 0
        let view = ShoppingListRootView(useCases: w.useCases, connectivity: w.connectivity, onBack: { backs += 1 }, onViewMenu: { menus += 1 })
        try view.inspect().find(viewWithAccessibilityLabel: "Voltar").button().tap()
        #expect(backs == 1 && menus == 0)
    }

    /// The button itself is covered by RF-ALI-COMPRAS-001 C03; here, where it leads.
    @Test("[RF-ALI-COMPRAS-008] C03 \"Ver cardápio\" na lista aberta por outra seção - fecha a lista e abre o Cardápio na semana")
    func viewMenu() throws {
        let module = MenuModule(gateway: FakeMenuGateway())
        module.flow.push(.shopping)
        var steps: [String] = []
        let list = module.makeShoppingList(connectivity: FixedConnectivity(), onBack: { steps.append("back") }, onOpenMenu: { steps.append("menu") })
        try list.inspect().find(ShoppingView.self).actualView().onViewMenu()
        #expect(steps == ["back", "menu"])
        #expect(module.flow.stack.isEmpty)
    }

    @Test("[RF-ALI-COMPRAS-008] C04 Tela interna não mostra o ícone - a refeição aberta")
    func c04() {
        let w = MenuWorld()
        let meal = MenuMealModel(date: MenuDay(2026, 12, 12), meal: .lunch, useCases: w.useCases, changes: w.changes)
        let view = MenuMealView(model: meal, snackbar: MfpSnackbarCenter(), onBack: {})
        #expect((try? view.inspect().find(viewWithAccessibilityLabel: "Lista de compras")) == nil)
    }
}
