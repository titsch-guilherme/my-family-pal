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
 * The summary with the session open here (RN-INI-PAINEL-005), by the rule the service uses for its own: only the workout of
 * today counts, and one already done stays done. A free workout, or another one, does not change today's.
 */
fun HomeHealthSummary.withOpenWorkout(memberId: String, open: OpenWorkout?): HomeHealthSummary {
    fun HealthToday.isOf(open: OpenWorkout) = (state == WorkoutState.Scheduled || state == WorkoutState.InProgress) && workoutId != null && workoutId == open.workoutId
    if (open == null || of(memberId)?.today?.isOf(open) != true) return this
    return copy(
        members = members.map {
            if (it.memberId == memberId) it.copy(today = it.today.copy(state = WorkoutState.InProgress, sessionId = open.sessionId, onThisDevice = true)) else it
        },
    )
}
