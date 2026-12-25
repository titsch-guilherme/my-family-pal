import Foundation

/// What an exercise that enters a workout starts with (RF-SAU-TREINO-019, RN-SAU-TREINO-019): the values are the workout
/// owner's, kept by the health service. They are changed in Preferências and in the dependent's profile (family module).
public struct TrainingDefaults: Sendable, Equatable {
    public let sets: Int
    public let reps: Int
    /// Per set, in the exercises by time.
    public let durationSeconds: Int
    public let restSeconds: Int

    public init(sets: Int, reps: Int, durationSeconds: Int, restSeconds: Int) {
        self.sets = sets; self.reps = reps; self.durationSeconds = durationSeconds; self.restSeconds = restSeconds
    }

    /// The app's own, for who never chose: 3 × 12, 60 s and 1:30.
    public static let app = TrainingDefaults(sets: 3, reps: 12, durationSeconds: 60, restSeconds: WorkoutRules.defaultRestSeconds)

    /// An exercise with a stopwatch (running, bike) enters with one set of 20 minutes, whatever the defaults (SAU-P-31).
    public static let stopwatchSeconds = 1_200

    public func sets(of exercise: Exercise) -> [SetTarget] {
        if exercise.usesStopwatch { return [SetTarget(durationSeconds: Self.stopwatchSeconds)] }
        let target = exercise.logType.hasDuration ? SetTarget(durationSeconds: durationSeconds) : SetTarget(reps: reps)
        return Array(repeating: target, count: sets)
    }
}
