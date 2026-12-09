import SwiftUI

/// Composição do módulo: o app chama `makeRootView()` e injeta as portas.
public struct HomeModule: Sendable {
    private let repository: any HomeRepository
    public init(repository: any HomeRepository = FakeHomeRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        HomePlaceholderView(title: pick("Início", "Home"))
    }

    public func makeLoadOverview() -> LoadHomeOverview { LoadHomeOverview(repository: repository) }
}
