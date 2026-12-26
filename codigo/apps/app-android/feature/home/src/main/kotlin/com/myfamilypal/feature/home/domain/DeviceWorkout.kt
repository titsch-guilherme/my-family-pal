package com.myfamilypal.feature.home.domain

/** A guided session open on this device. [workoutId] is null in a free workout. */
data class OpenWorkout(val sessionId: String, val workoutId: String?)

/**
 * The session a member has open on this device, which the health service does not know (ADR-0038): asked from the workout
 * module, which keeps it, and bound by the :app.
 */
fun interface DeviceWorkout {
    suspend fun open(memberId: String): OpenWorkout?
}

/**
 * The summary with the sessions open here, by member (RN-INI-PAINEL-005), by the rule the service uses for its own: only the
 * workout of today counts, and one already done stays done. A free workout, or another one, does not change today's. The
 * next workout of a plan by structure also counts on a rest day, when it is done ahead of time (RN-SAU-TREINO-010).
 */
fun HomeHealthSummary.withOpenWorkouts(open: Map<String, OpenWorkout>): HomeHealthSummary {
    fun HealthToday.isOf(open: OpenWorkout) = state != WorkoutState.Done && state != WorkoutState.NoPlan && workoutId != null && workoutId == open.workoutId
    return copy(
        members = members.map { m ->
            val here = open[m.memberId]?.takeIf { m.today.isOf(it) } ?: return@map m
            m.copy(today = m.today.copy(state = WorkoutState.InProgress, sessionId = here.sessionId, onThisDevice = true))
        },
    )
}
