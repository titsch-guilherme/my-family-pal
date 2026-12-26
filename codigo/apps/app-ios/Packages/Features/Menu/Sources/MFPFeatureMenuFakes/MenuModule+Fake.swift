import MFPFeatureMenu
import MFPStorage

public extension MenuModule {
    /// Mock variant, captures and tests: the in-memory gateway with the example data and "today" on 12/12/2026.
    static func fake(gateway: FakeMenuGateway = FakeMenuGateway(), cache: any CacheStore = InMemoryCacheStore()) -> MenuModule {
        MenuModule(gateway: gateway, clock: FixedMenuClock(fakeMenuToday), cache: cache)
    }
}
