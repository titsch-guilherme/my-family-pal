import Foundation

/// A guided session open on this device. `workoutId` is `nil` in a free workout.
public struct OpenWorkout: Equatable, Sendable {
    public let sessionId: String, workoutId: String?
    public init(sessionId: String, workoutId: String?) { self.sessionId = sessionId; self.workoutId = workoutId }
}

/// The session a member has open on this device, which the health service does not know (ADR-0038): asked from the workout
/// module, which keeps it, and bound by the app.
public typealias DeviceWorkout = @Sendable (_ memberId: String) async -> OpenWorkout?

extension HomeHealthSummary {
    /// The summary with the sessions open here, by member (RN-INI-PAINEL-005), by the rule the service uses for its own: only
    /// the workout of today counts, and one already done stays done. A free workout, or another one, does not change today's.
    /// The next workout of a plan by structure also counts on a rest day, when it is done ahead of time (RN-SAU-TREINO-010).
    public func withOpenWorkouts(_ open: [String: OpenWorkout]) -> HomeHealthSummary {
        HomeHealthSummary(date: date, from: from, members: members.map { m in
            guard let here = open[m.memberId], m.today.state != .done, m.today.state != .noPlan,
                  let workoutId = m.today.workoutId, workoutId == here.workoutId else { return m }
            var today = HealthToday(state: .inProgress, workoutId: workoutId, workoutName: m.today.workoutName, time: m.today.time, sessionId: here.sessionId)
            today.onThisDevice = true
            return MemberHealth(memberId: m.memberId, today: today, days: m.days, topGoal: m.topGoal, activeGoals: m.activeGoals)
        }, setup: setup)
    }
}
