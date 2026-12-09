import SwiftUI

/// Composição do módulo: o app chama `makeRootView()` e injeta as portas.
public struct WorkoutsModule: Sendable {
    private let repository: any WorkoutsRepository
    public init(repository: any WorkoutsRepository = FakeWorkoutsRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        WorkoutsPlaceholderView(title: T.workoutsTitle)
    }

    public func makeLoadOverview() -> LoadWorkoutsOverview { LoadWorkoutsOverview(repository: repository) }
}
