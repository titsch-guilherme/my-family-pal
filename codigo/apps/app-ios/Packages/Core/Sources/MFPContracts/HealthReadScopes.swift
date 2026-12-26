/// The kinds of document each health query reads from the projection (ADR-0078, DEC-900): a copy of
/// `codigo/contratos/health/read-scopes.json`, the table servico-saude waits by. `HealthReadsTests` fails when the two
/// differ.
public enum HealthReadScopes {
    public static let kinds: [String: [String]] = [
        "SearchExercises": ["exercise", "session"],
        "GetExercise": ["exercise", "video"],
        "GetExerciseHistory": ["session"],
        "ListPersonalRecords": ["session", "exercise"],
        "ListWorkouts": ["workout", "session", "plan"],
        "GetWorkout": ["workout", "exercise"],
        "GetWorkoutPlan": ["plan", "workout", "session", "exercise"],
        "ListWorkoutPlans": ["plan", "workout", "session", "exercise"],
        "GetActiveWorkoutSession": [],
        "GetWorkoutSessionSummary": ["session", "exercise", "workout"],
        "ListGoals": ["goal", "entry"],
        "GetGoal": ["goal", "entry"],
        "GetProgressHistory": ["goal", "entry", "assessment"],
        "ListBodyAssessments": ["assessment", "entry"],
        "GetHealthProfile": ["profile"],
        "GetTrainingDefaults": ["trainingdefaults"],
        "GetHomeHealthSummary": ["plan", "workout", "session", "goal", "entry", "assessment"],
    ]

    /// The kinds of the query at a contract path; one that is not in the table waits for nothing.
    public static func kinds(ofPath path: String) -> [String] {
        kinds.first { path == ContractPath.query(.health, $0.key) }?.value ?? []
    }
}
