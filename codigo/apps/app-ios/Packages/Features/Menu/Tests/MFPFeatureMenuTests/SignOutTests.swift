import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// Signing out (RF-IDF-AUTH-008): the module lives as long as the app, so the open screens leave with the person (DIV-1995).
@MainActor @Suite struct SignOutTests {
    @Test("[RF-IDF-AUTH-008] C01 a próxima conta abre o cardápio na semana, sem a tela nem o aviso de quem saiu (DIV-1995)")
    func openScreensLeave() {
        let module = MenuModule(gateway: FakeMenuGateway())
        module.flow.push(.shopping)
        module.changes.changed(.mealSaved)
        module.signedOut()
        #expect(module.flow.stack.isEmpty && module.changes.take() == nil)
    }
}
