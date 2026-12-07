import SwiftUI

/// Composição do módulo: o app chama `makeRootView()` e injeta as portas.
public struct MenuModule: Sendable {
    private let repository: any MenuRepository
    public init(repository: any MenuRepository = FakeMenuRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        MenuPlaceholderView(title: "Cardápio")
    }

    public func makeLoadOverview() -> LoadMenuOverview { LoadMenuOverview(repository: repository) }
}
