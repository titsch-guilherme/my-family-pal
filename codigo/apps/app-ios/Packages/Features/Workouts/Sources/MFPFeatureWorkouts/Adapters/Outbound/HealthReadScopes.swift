import Foundation

/// The kinds of document each health query reads (ADR-0078, DEC-900): a query sends back, in `versions`, the pending
/// versions of these kinds. Copy of `codigo/contratos/health/read-scopes.json`; `HealthReadScopesTests` keeps them equal.
enum HealthReadScopes {
    static let kinds: [String: [String]] = [
        "SearchExercises": ["exercise", "session"],
        "GetExercise": ["exercise"],
        "GetExerciseHistory": ["session"],
        "ListPersonalRecords": ["session", "exercise"],
        "ListWorkouts": ["workout", "session", "plan"],
        "GetWorkout": ["workout", "exercise"],
        "GetWorkoutPlan": ["plan", "workout", "session", "exercise"],
        "ListWorkoutPlans": ["plan", "workout", "session", "exercise"],
        "GetActiveWorkoutSession": [],
        "GetWorkoutSessionSummary": ["session", "exercise"],
        "ListGoals": ["goal", "entry"],
        "GetGoal": ["goal", "entry"],
        "GetProgressHistory": ["goal", "entry", "assessment"],
        "ListBodyAssessments": ["assessment", "entry"],
        "GetHealthProfile": ["profile"],
    ]

    /// The kinds the query at `path` reads; nil for a path outside health (the family context, its members).
    static func kinds(ofPath path: String) -> [String]? {
        guard path.contains("/health/") else { return nil }
        return kinds[String(path.split(separator: "/").last ?? "")]
    }
}
