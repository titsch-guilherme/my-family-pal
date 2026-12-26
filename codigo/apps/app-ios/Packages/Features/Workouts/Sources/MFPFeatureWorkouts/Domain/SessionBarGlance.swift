import Foundation

/// The workout in progress at a glance (RF-SAU-EXECUCAO-015): what the card above the main navigation says, wherever the
/// person is in the app.
public struct SessionBarGlance: Sendable, Equatable {
    public let memberId: String
    /// Name of the member the workout is of, when the person signed in leads it for somebody else.
    public let memberName: String?
    public let workoutName: String
    /// Seconds of workout, without the pauses.
    public let elapsedSeconds: Int
    /// Seconds of the rest running; `nil` without one, and with the rest paused: the clock of the workout goes on.
    public let restSeconds: Int?
    public let paused: Bool
    /// Position of the exercise the person stopped at, from 1; `nil` while there is none.
    public let step: Int?
    public let steps: Int

    public init(_ s: WorkoutSession, at now: Date) {
        memberId = s.memberId
        memberName = s.memberId == s.recordedBy ? nil : s.member?.name
        workoutName = s.workoutName
        elapsedSeconds = Int(SessionPause.elapsed(s, at: now))
        paused = s.pausedAt != nil
        restSeconds = if s.pausedAt == nil, let r = s.rest, !r.isPaused, r.remaining(at: now) > 0 { r.remaining(at: now) } else { nil }
        step = s.exercises.isEmpty ? nil : min(max(s.currentIndex, 0), s.exercises.count - 1) + 1
        steps = s.exercises.count
    }
}
