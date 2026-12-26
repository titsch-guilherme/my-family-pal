package com.myfamilypal.feature.workouts.domain.session

import java.time.Duration
import java.time.Instant

/** A rest standing still with [leftMillis] to go: paused by itself, or [withWorkout] (RN-SAU-EXECUCAO-014). */
data class RestPause(val leftMillis: Long, val withWorkout: Boolean)

/**
 * Pause of the guided session (RF-SAU-EXECUCAO-011, RN-SAU-EXECUCAO-014): pausing the workout stops its clock and the
 * rest; pausing only the rest leaves the workout's clock running. Paused time is not part of the duration. Pure.
 */
object SessionPause {
    /** Milliseconds paused up to [at], the pause still running included. */
    fun pausedMillis(s: WorkoutSession, at: Instant): Long =
        s.pausedMillis + (s.pausedAt?.let { Duration.between(it, at).toMillis().coerceAtLeast(0) } ?: 0)

    /** Time of workout up to [at], without the pauses: it stands still while the workout is paused. */
    fun elapsedMillis(s: WorkoutSession, at: Instant): Long =
        (Duration.between(s.startedAt, at).toMillis() - pausedMillis(s, at)).coerceAtLeast(0)

    fun pause(s: WorkoutSession, now: Instant): WorkoutSession =
        if (s.pausedAt != null) s else s.copy(pausedAt = now, rest = s.rest?.let { hold(it, withWorkout = true, now) }, timer = s.timer?.let { SetTimers.hold(it, withWorkout = true, now) }, lastActivityAt = now)

    /** Resumes the workout; a rest the person had paused by itself stays paused. */
    fun resume(s: WorkoutSession, now: Instant): WorkoutSession {
        if (s.pausedAt == null) return s
        return s.copy(
            pausedMillis = pausedMillis(s, now),
            pausedAt = null,
            rest = s.rest?.let { if (it.paused?.withWorkout == true) release(it, now) else it },
            timer = s.timer?.let { if (it.paused?.withWorkout == true) SetTimers.release(it, now) else it },
            lastActivityAt = now,
        )
    }

    /** "Pausar" and "Retomar" of the rest panel. With the workout paused, resuming the rest resumes the workout. */
    fun toggleRest(s: WorkoutSession, now: Instant): WorkoutSession {
        val rest = s.rest ?: return s
        if (rest.paused == null) return s.copy(rest = hold(rest, withWorkout = false, now), lastActivityAt = now)
        val running = resume(s, now)
        return running.copy(rest = running.rest?.let { release(it, now) }, lastActivityAt = now)
    }

    private fun hold(rest: RestState, withWorkout: Boolean, now: Instant): RestState {
        val left = Duration.between(now, rest.endsAt).toMillis()
        return if (rest.paused != null || left <= 0) rest else rest.copy(paused = RestPause(left, withWorkout))
    }

    private fun release(rest: RestState, now: Instant): RestState =
        rest.paused?.let { rest.copy(paused = null, endsAt = now.plusMillis(it.leftMillis)) } ?: rest
}
