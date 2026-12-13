import SwiftUI

/// Module composition: the app calls `makeRootView()` and injects the ports.
public struct HomeModule: Sendable {
    private let repository: any HomeRepository
    public init(repository: any HomeRepository = FakeHomeRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        HomePlaceholderView(title: T.homeTitle)
    }

    public func makeLoadOverview() -> LoadHomeOverview { LoadHomeOverview(repository: repository) }
}
