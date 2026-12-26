package com.myfamilypal.feature.home.domain

import java.time.LocalDate

// What the panel reads (RN-INI-PAINEL-011): one aggregated query of each owning module per opening, never one per member
// or per day (QRY-GetHomeNutritionSummary, QRY-GetHomeHealthSummary).

enum class MemberKind { Adult, Dependent }

enum class MemberStatus { Pending, Active, Removed }

/** A member as the Family screen lists them (QRY-ListFamilyMembers), in its order. */
data class PanelMember(val memberId: String, val displayName: String, val kind: MemberKind, val status: MemberStatus)

data class MacroToday(val consumedG: Double, val targetG: Double?)

data class NutritionToday(val consumedKcal: Double, val targetKcal: Double?, val carbs: MacroToday, val protein: MacroToday, val fat: MacroToday)

data class NutritionDay(val date: LocalDate, val plannedMeals: List<MealSlot>, val loggedMeals: List<MealSlot>, val mealsComplete: Boolean)

/** [days] has one item per day, from `from` to `date` of the summary. */
data class MemberNutrition(val memberId: String, val today: NutritionToday, val days: List<NutritionDay>)

data class NutritionSetup(
    val adultsWithTargets: Int,
    val adults: Int,
    val recipesReady: Int,
    val recipesRequired: Int,
    val everHadMenu: Boolean,
    val loggedAnyMeal: Boolean,
)

data class HomeNutritionSummary(val date: LocalDate, val from: LocalDate, val members: List<MemberNutrition>, val setup: NutritionSetup)

enum class WorkoutState { NoPlan, Rest, Scheduled, InProgress, Done }

/** [onThisDevice]: the session in progress is the one of this device, the only one it can go back to (ADR-0038). */
data class HealthToday(
    val state: WorkoutState,
    val workoutId: String?,
    val workoutName: String?,
    val time: String?,
    val sessionId: String?,
    val onThisDevice: Boolean = false,
)

data class HealthDay(val date: LocalDate, val sessions: Int, val workoutRequired: Boolean, val workoutComplete: Boolean)

data class TopGoal(val goalId: String, val title: String, val percentComplete: Int)

data class MemberHealth(val memberId: String, val today: HealthToday, val days: List<HealthDay>, val topGoal: TopGoal?, val activeGoals: Int)

data class HealthSetup(val workouts: Int, val hasPlan: Boolean, val everHadGoal: Boolean, val hasProgress: Boolean)

data class HomeHealthSummary(val date: LocalDate, val from: LocalDate, val members: List<MemberHealth>, val setup: HealthSetup)

/** What the panel knows of Health: a widget that needs both modules never shows a partial number (INI-P-24). */
sealed interface HealthRead {
    /** Hidden in this environment (DEC-330): only the diary counts. */
    data object Hidden : HealthRead
    /** Still loading, or it failed. */
    data object Unknown : HealthRead
    data class Known(val summary: HomeHealthSummary) : HealthRead
}

/** Days of a summary: [date] is today on the device; [from] at most 91 days before. */
data class SummaryPeriod(val date: LocalDate, val from: LocalDate) {
    /** The period before this one: a streak that fills it goes on there. */
    fun before(): SummaryPeriod = of(from.minusDays(1))

    companion object {
        /** Days one read covers, today included: the most the two queries take. */
        const val DAYS = 92L

        /** Today and the 91 days before it (the current week and a streak of three months). */
        fun of(today: LocalDate): SummaryPeriod = SummaryPeriod(today, today.minusDays(DAYS - 1))
    }
}
