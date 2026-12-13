import SwiftUI

/// Module composition: the app calls `makeRootView()` and injects the ports.
public struct RecipesModule: Sendable {
    private let repository: any RecipesRepository
    public init(repository: any RecipesRepository = FakeRecipesRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        RecipesPlaceholderView(title: T.recipesTitle)
    }

    public func makeLoadOverview() -> LoadRecipesOverview { LoadRecipesOverview(repository: repository) }
}
