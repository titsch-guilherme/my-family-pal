import SwiftUI

/// Module composition: the app calls `makeRootView()` and injects the ports.
public struct FoodsModule: Sendable {
    private let repository: any FoodsRepository
    public init(repository: any FoodsRepository = FakeFoodsRepository()) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        FoodsPlaceholderView(title: T.foodsTitle)
    }

    public func makeLoadOverview() -> LoadFoodsOverview { LoadFoodsOverview(repository: repository) }
}
