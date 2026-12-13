import Foundation
import MFPFeatureWorkouts

/// Factory of the Mock variant (ADR-0051).
extension WorkoutsModule {
    /// Mock variant and captures: the prototypes' sample data and their "today".
    public static func fake(gateway: FakeWorkoutsGateway = FakeWorkoutsGateway(), store: any SessionStore = InMemorySessionStore(),
                            alerts: any RestAlerts = RecordingRestAlerts(), now: @escaping @Sendable () -> Date = FakeWorkoutsGateway.prototypeClock()) -> WorkoutsModule {
        WorkoutsModule(gateway: gateway, store: store, alerts: alerts, clock: FunctionClock(now))
    }
}
