import SwiftUI

/// Composição do módulo: o app chama `makeRootView()` e injeta as portas.
public struct AccountModule: Sendable {
    private let repository: any AccountRepository
    public init(repository: any AccountRepository = FakeAccountRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        AccountPlaceholderView(title: "Conta e perfil")
    }

    public func makeLoadOverview() -> LoadAccountOverview { LoadAccountOverview(repository: repository) }
}
