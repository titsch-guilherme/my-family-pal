import SwiftUI

/// Module composition: the app calls `makeRootView()` and injects the ports.
public struct MenuModule: Sendable {
    private let repository: any MenuRepository
    public init(repository: any MenuRepository = FakeMenuRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        MenuPlaceholderView(title: T.navMenu)
    }

    public func makeLoadOverview() -> LoadMenuOverview { LoadMenuOverview(repository: repository) }
}
