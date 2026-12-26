package com.myfamilypal.feature.workouts.domain.session

/**
 * What the person changed today and can take to the workout when saving (RF-SAU-EXECUCAO-008, RN-SAU-EXECUCAO-006): the
 * same changes the service applies. Skipping is only for today (DEC-566), so an exercise added today and skipped does
 * not enter, and one swapped today and skipped gives the place back.
 */
data class SessionChanges(
    val swaps: List<Swap>,
    val rests: List<Rest>,
    /** Names of the exercises of each superset, when the supersets were changed in the session. */
    val supersets: List<List<String>>,
    val regrouped: Boolean,
    /** Exercises added, and sets added or removed. */
    val other: Boolean,
) {
    data class Swap(val from: String, val to: String)
    data class Rest(val exercise: String, val seconds: Int)

    val any: Boolean get() = swaps.isNotEmpty() || rests.isNotEmpty() || regrouped || other

    companion object {
        /** The exercise the workout has in this place after saving with the changes; null when none enters. */
        private fun nameInWorkout(e: SessionExercise): String? = when {
            !e.skipped -> e.item.name
            e.origin == SessionOrigin.Added -> null
            else -> e.swappedFrom ?: e.item.name
        }

        fun of(s: WorkoutSession): SessionChanges {
            // An exercise that gave its place to another, with its sets done, does not go to the workout.
            val taken = SessionRules.inWorkout(s.exercises)
            val enters = taken.filter { nameInWorkout(it) == it.item.name }
            return SessionChanges(
                swaps = enters.mapNotNull { e -> e.swappedFrom?.let { Swap(it, e.item.name) } },
                rests = enters.filter { it.restChanged }.map { Rest(it.item.name, it.item.restSeconds) },
                supersets = if (!s.regrouped) emptyList() else s.exercises.indices.mapNotNull { i ->
                    val block = SessionRules.blockOf(s, i)
                    if (block.first() != i) null else block.map { s.exercises[it] }.filter { it in taken }.mapNotNull(::nameInWorkout).takeIf { it.size > 1 }
                },
                regrouped = s.regrouped,
                other = enters.any { e -> e.origin == SessionOrigin.Added || (e.setsChanged && s.exercises.count { it.place == e.place } == 1) },
            )
        }
    }
}
