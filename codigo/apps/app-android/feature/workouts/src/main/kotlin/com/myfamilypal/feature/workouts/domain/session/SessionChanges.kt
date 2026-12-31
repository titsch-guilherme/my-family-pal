package com.myfamilypal.feature.workouts.domain.session

/**
 * What the person changed today and can take to the workout when saving (RF-SAU-EXECUCAO-008, RN-SAU-EXECUCAO-006): the
 * same changes the service applies, each with its line. Skipping is only for today (DEC-566), so an exercise added today
 * and skipped does not enter, and one swapped today and skipped gives the place back.
 */
data class SessionChanges(
    val swaps: List<Swap>,
    val rests: List<Rest>,
    /** Names of the exercises of each superset made in the session. */
    val supersets: List<List<String>>,
    val regrouped: Boolean,
    /** In a session already saved, a change the service may not describe: the option shows even without a line (SAU-P-44). */
    val other: Boolean,
    /** Names of the exercises added. */
    val added: List<String> = emptyList(),
    /** How many sets each exercise has now, when some were added or removed. */
    val sets: List<Sets> = emptyList(),
    /** Names of the exercises of each superset of the workout undone in the session. */
    val undone: List<List<String>> = emptyList(),
    /** The exercises are in another order; only a session already saved says it, the app does not move them in the workout of the day. */
    val reordered: Boolean = false,
) {
    data class Swap(val from: String, val to: String)
    data class Rest(val exercise: String, val seconds: Int)
    data class Sets(val exercise: String, val count: Int)

    val any: Boolean get() = swaps.isNotEmpty() || added.isNotEmpty() || sets.isNotEmpty() || rests.isNotEmpty() || regrouped || reordered || other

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
            val now = SessionRules.supersetPlaces(s)
            val before = s.supersetsBefore
            fun names(places: List<String>) = taken.filter { it.place in places }.mapNotNull(::nameInWorkout).takeIf { it.size > 1 }
            val made = if (s.regrouped) now.filterNot { it in before.orEmpty() }.mapNotNull(::names) else emptyList()
            // Its exercises are apart now. With some still together, the superset they make says what changed.
            val undone = before.orEmpty().filter { was -> now.none { group -> group.count { it in was } > 1 } }.mapNotNull(::names)
            return SessionChanges(
                swaps = enters.mapNotNull { e -> e.swappedFrom?.let { Swap(it, e.item.name) } },
                rests = enters.filter { it.restChanged }.map { Rest(it.item.name, it.item.restSeconds) },
                supersets = made,
                regrouped = s.regrouped && (before == null || made.isNotEmpty() || undone.isNotEmpty()),
                other = false,
                added = enters.filter { it.origin == SessionOrigin.Added }.map { it.item.name },
                sets = enters.filter { it.setsDiffer && s.exercises.count { e -> e.place == it.place } == 1 }.map { Sets(it.item.name, it.sets.size) },
                undone = undone,
            )
        }

        /** Added and removed, the sets are as many as the workout has: nothing to take. A skipped exercise stays as it was. */
        private val SessionExercise.setsDiffer: Boolean
            get() = setsChanged && !skipped && origin != SessionOrigin.Added && (origin == SessionOrigin.Swapped || sets.size != item.sets.size)
    }
}
