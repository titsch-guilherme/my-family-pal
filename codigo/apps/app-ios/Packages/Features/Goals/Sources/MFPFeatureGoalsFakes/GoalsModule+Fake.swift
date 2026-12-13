import MFPFeatureGoals

/// Factory of the Mock variant (ADR-0051).
extension GoalsModule {
    /// In-memory health service with the prototypes' data (Mock variant, E2E, captures).
    public static func fake(viewer: String = FakeGoalsGateway.guilherme) -> GoalsModule { GoalsModule(gateway: FakeGoalsGateway(viewer: viewer)) }
}
