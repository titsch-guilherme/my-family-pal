package com.myfamilypal.feature.workouts.domain

import java.time.DayOfWeek
import java.time.LocalDate

/** Where a new workout goes in the active plan (RN-SAU-TREINO-017): the end of the cycle or a day of the week. */
sealed interface PlanPlacement {
    data object CycleEnd : PlanPlacement
    data class Weekday(val day: DayOfWeek) : PlanPlacement

    /** As the library route carries it: "end", or the weekday of the contract ("tue"). */
    val key: String get() = when (this) {
        CycleEnd -> END
        is Weekday -> day.name.take(3).lowercase()
    }

    companion object {
        private const val END = "end"
        fun of(key: String?): PlanPlacement? = if (key == END) CycleEnd else DayOfWeek.entries.map(::Weekday).firstOrNull { it.key == key }
    }
}

/** Name and place suggested for a new workout (RF-SAU-TREINO-003 C05 to C07). Pure. */
object NewWorkouts {
    /** The letter of a workout named by one: "Treino C", "C", "C — Costas e ombros". */
    private fun letterOf(name: String, word: String): Char? {
        val rest = if (name.startsWith("$word ", ignoreCase = true)) name.drop(word.length + 1) else name
        return Regex("""^([A-Za-z])(?=$|\s*[—–·:-])""").find(rest.trim())?.value?.first()?.uppercaseChar()
    }

    /** The next free letter: 'D' when the member already has A, B and C; null when there is none left. */
    fun nextLetter(names: List<String>, word: String): Char? = names.mapNotNull { letterOf(it, word) }.toSet().let { used -> ('A'..'Z').firstOrNull { it !in used } }

    /** The first rest day of the week from today; with no rest day, today (its workout is the one replaced). */
    fun firstRestDay(weekly: Map<DayOfWeek, String?>, today: DayOfWeek): DayOfWeek =
        (0L..6L).map(today::plus).firstOrNull { weekly[it] == null } ?: today

    fun validName(name: String): Boolean = name.trim().length in 1..Plans.NAME_MAX
}

/** A day of a plan as the plans screen lists it; without [workoutName] it is a rest. */
data class PlanSlot(val weekday: DayOfWeek?, val workoutName: String?, val exerciseCount: Int = 0)

/** A plan as the plans screen shows it (RF-SAU-TREINO-018). */
data class PlanSummary(
    val id: String,
    val memberId: String,
    val name: String,
    val model: PlanModel,
    val days: Int,
    val workouts: Int,
    val rests: Int,
    /** When it last changed: for a saved plan, the day it was saved. */
    val updatedOn: LocalDate,
    val slots: List<PlanSlot>,
)

/** A workout outside the member's active plan (RF-SAU-TREINO-017, -018). */
data class FreeWorkout(val id: String, val name: String, val exerciseCount: Int, val minutes: Int, val lastSessionOn: LocalDate?) {
    companion object {
        fun of(w: Workout) = FreeWorkout(w.id, w.name, w.exercises.size, Workouts.estimatedMinutes(w), w.lastSessionOn)

        /** The ones done last come first; the ones never done after them, in their order. */
        fun recentFirst(list: List<FreeWorkout>): List<FreeWorkout> = list.sortedByDescending { it.lastSessionOn ?: LocalDate.MIN }
    }
}

/** Everything of the plans screen: the member's active plan, the family's saved ones and the member's free workouts. */
data class PlanShelf(val active: PlanSummary?, val saved: List<PlanSummary>, val free: List<FreeWorkout>)
