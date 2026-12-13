import SwiftUI

/// Module composition: the app calls `makeRootView()` and injects the ports.
public struct HomeModule: Sendable {
    private let repository: any HomeRepository
    public init(repository: any HomeRepository) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        HomePlaceholderView(title: T.homeTitle)
    }

    public func makeLoadOverview() -> LoadHomeOverview { LoadHomeOverview(repository: repository) }
}

/// Resumo de exemplo do módulo, para o adaptador simulado (produto MFPFeatureHomeFakes, ADR-0051).
extension HomeOverview {
    package static var sample: HomeOverview { HomeOverview(title: T.homeTitle) }
}
