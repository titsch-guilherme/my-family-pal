package com.myfamilypal.feature.workouts.domain.session

import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import kotlin.math.roundToLong

enum class LoadChange { Raise, Keep, Lower }

/**
 * Suggestion to raise, keep or lower the load (RF-SAU-EXECUCAO-012, RN-SAU-EXECUCAO-015): a fixed calculation over the
 * member's last sessions of the exercise. It never changes the load by itself.
 */
data class LoadSuggestion(
    val change: LoadChange,
    /** Load suggested. */
    val loadKg: Double,
    /** Load of the last sessions, the base of the suggestion. */
    val currentKg: Double,
    /** Kept only because the last sessions were not all at this load: every set reached its target (DEC-565 k). */
    val newLoad: Boolean = false,
) {
    companion object {
        private const val SESSIONS_TO_RAISE = 3
        private const val SESSIONS_TO_LOWER = 2
        private val DUMBBELLS = setOf(Equipment.DUMBBELL_PAIR, Equipment.DUMBBELL_SINGLE, Equipment.KETTLEBELL)

        /** One step of load: 1 kg for dumbbells, 2.5 kg for barbells and machines (RN-SAU-EXECUCAO-004). */
        fun stepKg(equipment: String): Double = if (equipment in DUMBBELLS) 1.0 else 2.5

        /** One step in lb: 2 lb for dumbbells, 5 lb for barbells and machines (RN-SAU-EXECUCAO-004, RN-SAU-EXECUCAO-016). */
        fun stepLb(equipment: String): Double = if (equipment in DUMBBELLS) 2.0 else 5.0

        private const val KG_PER_LB = 0.45359237

        /**
         * The load one step up or down, in kg with two decimals. In lb the step is taken on the load as the screen shows
         * it (one decimal, DEC-647), so 135 lb + 5 lb shows as 140 lb.
         */
        fun stepLoad(kg: Double, equipment: String, direction: Int, inPounds: Boolean = false): Double {
            if (!inPounds) return hundredths(kg + direction * stepKg(equipment))
            val shown = Math.round(kg / KG_PER_LB * 10) / 10.0
            return hundredths((shown + direction * stepLb(equipment)) * KG_PER_LB)
        }

        private fun hundredths(kg: Double) = (kg * 100).roundToLong() / 100.0

        /** The load used in most sets of the session (the heavier one in a tie). */
        private fun mainLoad(sets: List<LoggedSet>): Double? =
            sets.mapNotNull { it.loadKg?.takeIf { l -> l > 0 } }.groupingBy { it }.eachCount()
                .entries.maxWithOrNull(compareBy({ it.value }, { it.key }))?.key

        /**
         * [targets]: target reps of each set of the exercise. Null with fewer than 3 sessions, without target reps or
         * without load in the last session.
         */
        fun of(history: List<ExerciseSession>, targets: List<Int?>, equipment: String, inPounds: Boolean = false): LoadSuggestion? {
            val sessions = history.filter { it.sets.isNotEmpty() }.sortedByDescending { it.date }
            val fallback = targets.lastOrNull { it != null } ?: return null
            if (sessions.size < SESSIONS_TO_RAISE) return null
            val load = mainLoad(sessions.first().sets) ?: return null
            val step = stepKg(equipment)
            // A set beyond the targets of today follows the last target.
            fun reached(i: Int, set: LoggedSet) = (set.reps ?: 0) >= (targets.getOrNull(i) ?: fallback)
            val lastThree = sessions.take(SESSIONS_TO_RAISE)
            val allReached = lastThree.all { s -> s.sets.withIndex().all { (i, x) -> reached(i, x) } }
            if (allReached && lastThree.all { s -> s.sets.all { it.loadKg == load } }) return LoadSuggestion(LoadChange.Raise, stepLoad(load, equipment, 1, inPounds), load)
            fun missed(s: ExerciseSession) = mainLoad(s.sets) == load && s.sets.withIndex().count { (i, x) -> !reached(i, x) } * 2 >= s.sets.size
            val lower = stepLoad(load, equipment, -1, inPounds)
            if (load > step && lower > 0 && sessions.take(SESSIONS_TO_LOWER).all(::missed)) return LoadSuggestion(LoadChange.Lower, lower, load)
            return LoadSuggestion(LoadChange.Keep, load, load, newLoad = allReached)
        }
    }
}
