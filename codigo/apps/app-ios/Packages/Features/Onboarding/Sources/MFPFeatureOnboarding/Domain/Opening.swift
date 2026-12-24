/// The tour opens at most once each time the app is opened (RN-ONB-MODULOS-002).
public enum Opening: Sendable { case waiting, open, done }

public struct OpeningSituation: Equatable, Sendable {
    /// The Home is on screen and has answered.
    public var atHome: Bool
    /// Nothing else sits over the Home.
    public var free: Bool
    /// `nil` while it is not known.
    public var workoutInProgress: Bool?

    public init(atHome: Bool, free: Bool, workoutInProgress: Bool?) {
        self.atHome = atHome; self.free = free; self.workoutInProgress = workoutInProgress
    }
}

func nextOpening(_ current: Opening, _ situation: OpeningSituation, hasPages: Bool) -> Opening {
    guard current == .waiting, situation.atHome, situation.free, let training = situation.workoutInProgress else { return current }
    return training || !hasPages ? .done : .open
}
