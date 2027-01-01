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
            val made = if (s.regrouped || before != null) now.filterNot { it in before.orEmpty() }.mapNotNull(::names) else emptyList()
            // Its exercises are apart now. With some still together, the superset they make says what changed.
            val undone = before.orEmpty().filter { was -> now.none { group -> group.count { it in was } > 1 } }.mapNotNull(::names)
            return SessionChanges(
                swaps = enters.mapNotNull { e -> e.swappedFrom?.let { Swap(it, e.item.name) } },
                rests = enters.filter { it.restChanged }.map { Rest(it.item.name, it.item.restSeconds) },
                supersets = made,
                regrouped = (s.regrouped && before == null) || made.isNotEmpty() || undone.isNotEmpty(),
                other = false,
                added = enters.filter { it.origin == SessionOrigin.Added }.map { it.item.name },
                sets = enters.filter { s.exercises.count { e -> e.place == it.place } == 1 }.mapNotNull { e -> e.otherSets?.let { Sets(e.item.name, it) } },
                undone = undone,
            )
        }

        /**
         * The number of sets the exercise goes to the workout with, when it is not the one there: added and removed, the
         * sets may be as many as before. A skipped one keeps the sets of the workout, and only more sets done than those
         * change it: the app sends no other set of it to the service.
         */
        private val SessionExercise.otherSets: Int?
            get() {
                if (!setsChanged || origin == SessionOrigin.Added) return null
                // Swapped in a draft of an older build, the number is not known: the line says the one of today.
                val inWorkout = workoutSets ?: item.sets.size.takeIf { origin == SessionOrigin.Planned }
                return if (skipped) doneSets.takeIf { origin == SessionOrigin.Planned && inWorkout != null && it > inWorkout } else sets.size.takeIf { it != inWorkout }
            }
    }
}
