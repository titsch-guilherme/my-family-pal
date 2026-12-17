package com.myfamilypal.feature.workouts.domain.session

import java.time.Instant

/**
 * Changes of the rest during the session (RN-SAU-EXECUCAO-005): ±15 s on the running rest and "Usar {tempo} sempre",
 * which takes the new time to the next sets of the exercise. Pure.
 */
object SessionRest {
    private fun clamp(seconds: Int) = seconds.coerceIn(0, SessionRules.REST_MAX_SECONDS)

    /** ±15 s on the running (or paused) rest, between 0 and 10 minutes. */
    fun adjust(s: WorkoutSession, deltaSeconds: Int, now: Instant): WorkoutSession {
        val r = s.rest ?: return s
        val left = clamp(r.remainingSeconds(now) + deltaSeconds)
        return s.copy(
            rest = r.copy(
                endsAt = now.plusSeconds(left.toLong()),
                totalSeconds = maxOf(r.totalSeconds + deltaSeconds, left),
                adjustedBy = r.adjustedBy + deltaSeconds,
                paused = r.paused?.copy(leftMillis = left * 1000L),
            ),
            lastActivityAt = now,
        )
    }

    /** The time "Usar {tempo} sempre" offers; null without a change, and in a superset, where the time is the group's sum. */
    fun toKeep(s: WorkoutSession): Int? {
        val r = s.rest?.takeIf { it.adjustedBy != 0 } ?: return null
        val e = s.exercises.getOrNull(r.from) ?: return null
        if (SessionRules.blockOf(s, r.from).size > 1) return null
        return clamp(e.item.restSeconds + r.adjustedBy).takeIf { it != e.item.restSeconds }
    }

    fun keep(s: WorkoutSession, now: Instant): WorkoutSession {
        val seconds = toKeep(s) ?: return s
        val r = s.rest ?: return s
        return setExerciseRest(s, r.from, seconds, now).copy(rest = r.copy(adjustedBy = 0))
    }

    /** The rest of an exercise for the next sets of the session; it counts as a change of the workout. */
    fun setExerciseRest(s: WorkoutSession, exercise: Int, seconds: Int, now: Instant): WorkoutSession = s.copy(
        exercises = s.exercises.mapIndexed { i, e -> if (i == exercise) e.copy(item = e.item.copy(restSeconds = clamp(seconds)), restChanged = true) else e },
        lastActivityAt = now,
    )
}
