package com.myfamilypal.feature.workouts.adapters.outbound

/**
 * The kinds of document each health query reads from the projection (ADR-0078, DEC-900): a copy of
 * `codigo/contratos/health/read-scopes.json`, the table servico-saude waits by. `HealthReadScopesTest` fails when the
 * two differ. A query not listed sends nothing (`GetActiveWorkoutSession` reads the write side).
 */
internal object HealthReadScopes {
    val kinds: Map<String, List<String>> = mapOf(
        "SearchExercises" to listOf("exercise", "session"),
        "GetExercise" to listOf("exercise", "video"),
        "GetExerciseHistory" to listOf("session"),
        "ListPersonalRecords" to listOf("session", "exercise"),
        "ListWorkouts" to listOf("workout", "session", "plan"),
        "GetWorkout" to listOf("workout", "exercise"),
        "GetWorkoutPlan" to listOf("plan", "workout", "session", "exercise"),
        "ListWorkoutPlans" to listOf("plan", "workout", "session", "exercise"),
        "GetActiveWorkoutSession" to emptyList(),
        "GetWorkoutSessionSummary" to listOf("session", "exercise", "workout"),
        "ListGoals" to listOf("goal", "entry"),
        "GetGoal" to listOf("goal", "entry"),
        "GetProgressHistory" to listOf("goal", "entry", "assessment"),
        "ListBodyAssessments" to listOf("assessment", "entry"),
        "GetHealthProfile" to listOf("profile"),
        "GetTrainingDefaults" to listOf("trainingdefaults"),
        "GetHomeHealthSummary" to listOf("plan", "workout", "session", "goal", "entry", "assessment"),
    )

    fun kindsOf(query: String): List<String> = kinds[query].orEmpty()
}
