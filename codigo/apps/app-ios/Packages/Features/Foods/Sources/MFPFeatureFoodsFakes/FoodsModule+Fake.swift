import Foundation
import MFPCommon
import MFPFeatureFoods

/// Clock fixed at a moment (the example data's "now": Saturday 12 Dec 2026, 16:10 in São Paulo).
public struct FixedFoodsClock: MFPClock {
    public let now: Date
    public init(_ now: Date = FakeFoodsGateway.now) { self.now = now }
}

public extension FoodsModule {
    /// Mock variant, captures and tests: the in-memory gateway with the example data and its clock.
    static func fake(gateway: FakeFoodsGateway = FakeFoodsGateway(), now: Date = FakeFoodsGateway.now) -> FoodsModule {
        FoodsModule(gateway: gateway, clock: FixedFoodsClock(now), timeZone: FakeFoodsGateway.timeZone)
    }
}
