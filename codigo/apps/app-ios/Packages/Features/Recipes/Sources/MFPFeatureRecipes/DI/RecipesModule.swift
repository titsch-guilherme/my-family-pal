import SwiftUI

/// Module composition: the app calls `makeRootView()` and injects the ports.
public struct RecipesModule: Sendable {
    private let repository: any RecipesRepository
    public init(repository: any RecipesRepository) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        RecipesPlaceholderView(title: T.recipesTitle)
    }

    public func makeLoadOverview() -> LoadRecipesOverview { LoadRecipesOverview(repository: repository) }
}

/// Resumo de exemplo do módulo, para o adaptador simulado (produto MFPFeatureRecipesFakes, ADR-0051).
extension RecipesOverview {
    package static var sample: RecipesOverview { RecipesOverview(title: T.recipesTitle) }
}
