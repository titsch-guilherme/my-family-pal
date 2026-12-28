package com.myfamilypal.feature.goals.adapters.outbound

/**
 * The kinds of document each health query of this module reads from the projection (ADR-0078, DEC-900): the rows of
 * `codigo/contratos/health/read-scopes.json` it uses. `Adr0078ObjetivosTest` fails when they differ.
 */
internal object GoalReadScopes {
    val kinds: Map<String, List<String>> = mapOf(
        "ListGoals" to listOf("goal", "entry"),
        "GetProgressHistory" to listOf("goal", "entry", "assessment"),
        "ListBodyAssessments" to listOf("assessment", "entry"),
        "GetHealthProfile" to listOf("profile"),
    )
}
