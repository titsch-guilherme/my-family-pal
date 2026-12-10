import SwiftUI

/// Composição do módulo: o app chama `makeRootView()` e injeta as portas.
public struct RecipesModule: Sendable {
    private let repository: any RecipesRepository
    public init(repository: any RecipesRepository = FakeRecipesRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        RecipesPlaceholderView(title: T.recipesTitle)
    }

    public func makeLoadOverview() -> LoadRecipesOverview { LoadRecipesOverview(repository: repository) }
}
