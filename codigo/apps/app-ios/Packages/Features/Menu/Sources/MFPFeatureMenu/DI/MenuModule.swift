import SwiftUI

/// Composição do módulo: o app chama `makeRootView()` e injeta as portas.
public struct MenuModule: Sendable {
    private let repository: any MenuRepository
    public init(repository: any MenuRepository) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        MenuPlaceholderView(title: T.navMenu)
    }

    public func makeLoadOverview() -> LoadMenuOverview { LoadMenuOverview(repository: repository) }
}

/// Resumo de exemplo do módulo, para o adaptador simulado (produto MFPFeatureMenuFakes, ADR-0051).
extension MenuOverview {
    package static var sample: MenuOverview { MenuOverview(title: T.navMenu) }
}
