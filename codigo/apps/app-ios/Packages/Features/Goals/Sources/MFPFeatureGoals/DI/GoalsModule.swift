import SwiftUI

/// Composição do módulo: o app chama `makeRootView()` e injeta as portas.
public struct GoalsModule: Sendable {
    private let repository: any GoalsRepository
    public init(repository: any GoalsRepository = FakeGoalsRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        GoalsPlaceholderView(title: T.goalsTitle)
    }

    public func makeLoadOverview() -> LoadGoalsOverview { LoadGoalsOverview(repository: repository) }
}
