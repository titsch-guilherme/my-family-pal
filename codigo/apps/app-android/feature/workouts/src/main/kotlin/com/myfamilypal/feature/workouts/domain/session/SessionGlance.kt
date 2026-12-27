package com.myfamilypal.feature.workouts.domain.session

import java.time.Instant

/**
 * The workout in progress at a glance (RF-SAU-EXECUCAO-015): what the card above the main navigation says, wherever the
 * person is in the app. Pure.
 */
data class SessionGlance(
    val memberId: String,
    /** Name of the member the workout is of, when the person signed in leads it for somebody else. */
    val memberName: String?,
    /** Empty for a free workout. */
    val workoutName: String,
    /** Time of workout, without the pauses. */
    val elapsedMillis: Long,
    /** Seconds of the rest running; null without one, and with the rest paused: the clock of the workout goes on. */
    val restSeconds: Int?,
    val paused: Boolean,
    /** Position of the exercise the person stopped at, from 1; null while there is none. */
    val step: Int?,
    val steps: Int,
) {
    companion object {
        fun of(s: WorkoutSession, now: Instant) = SessionGlance(
            memberId = s.memberId,
            memberName = s.member?.name?.takeIf { s.memberId != s.loggedBy && it.isNotBlank() },
            workoutName = s.workoutName,
            elapsedMillis = SessionPause.elapsedMillis(s, now),
            restSeconds = s.rest?.takeIf { !s.paused && it.paused == null }?.remainingSeconds(now)?.takeIf { it > 0 },
            paused = s.paused,
            step = if (s.exercises.isEmpty()) null else s.current.coerceIn(s.exercises.indices) + 1,
            steps = s.exercises.size,
        )
    }
}
