package com.myfamilypal.feature.workouts.domain

/**
 * The member's training defaults (RF-SAU-TREINO-019, RN-SAU-TREINO-019): what an exercise that enters one of the member's
 * workouts starts with. They are changed in Preferências and in the dependent's profile, in the family module.
 */
data class TrainingDefaults(
    val sets: Int,
    val reps: Int,
    /** Per set, in the exercises by time with a countdown. */
    val durationSeconds: Int,
    val restSeconds: Int,
) {
    /**
     * Sets of an exercise that enters a workout. Each has a target: the service refuses a set without repetitions or
     * duration (RN-SAU-TREINO-003), so an exercise just added has to be savable as it is.
     */
    fun setsOf(exercise: Exercise): List<SetTarget> = when {
        exercise.timer == TimerMode.Stopwatch -> listOf(SetTarget(durationSeconds = STOPWATCH_SECONDS))
        exercise.logType == LogType.Duration -> List(sets) { SetTarget(durationSeconds = durationSeconds) }
        else -> List(sets) { SetTarget(reps = reps) }
    }

    companion object {
        /** What the service answers for a member who never changed them (RN-SAU-TREINO-015, DEC-645). */
        val App = TrainingDefaults(sets = 3, reps = 12, durationSeconds = 60, restSeconds = Workouts.DEFAULT_REST_SECONDS)

        /** An exercise with a stopwatch enters with one set of 20 min, whatever the defaults (C08). */
        const val STOPWATCH_SECONDS = 1200
    }
}
