package com.myfamilypal.feature.home.adapters.outbound

import com.myfamilypal.feature.home.domain.HealthDay
import com.myfamilypal.feature.home.domain.HealthSetup
import com.myfamilypal.feature.home.domain.HealthToday
import com.myfamilypal.feature.home.domain.HomeHealthSummary
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.MacroToday
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MemberHealth
import com.myfamilypal.feature.home.domain.MemberNutrition
import com.myfamilypal.feature.home.domain.NutritionDay
import com.myfamilypal.feature.home.domain.NutritionSetup
import com.myfamilypal.feature.home.domain.NutritionToday
import com.myfamilypal.feature.home.domain.TopGoal
import com.myfamilypal.feature.home.domain.WorkoutState
import java.time.LocalDate
import kotlinx.serialization.Serializable

// The two summaries as their contracts write them (QRY-GetHomeNutritionSummary, QRY-GetHomeHealthSummary v1). The device
// keeps the last answer in the same shape ([DeviceHomeStore]).

@Serializable
internal data class NutritionSummaryDto(val date: String, val from: String, val members: List<Member>, val setup: Setup) {
    @Serializable data class Macro(val consumedG: Double, val targetG: Double? = null)
    @Serializable data class Today(val consumedKcal: Double, val targetKcal: Double? = null, val carbs: Macro, val protein: Macro, val fat: Macro)
    @Serializable data class Day(val date: String, val plannedMeals: List<String>, val loggedMeals: List<String>, val mealsComplete: Boolean)
    @Serializable data class Member(val memberId: String, val today: Today, val days: List<Day>)
    @Serializable
    data class Setup(val adultsWithTargets: Int, val adults: Int, val recipesReady: Int, val recipesRequired: Int, val everHadMenu: Boolean, val loggedAnyMeal: Boolean)

    fun toDomain() = HomeNutritionSummary(
        LocalDate.parse(date),
        LocalDate.parse(from),
        members.map { m ->
            fun macro(x: Macro) = MacroToday(x.consumedG, x.targetG)
            MemberNutrition(
                m.memberId,
                m.today.let { NutritionToday(it.consumedKcal, it.targetKcal, macro(it.carbs), macro(it.protein), macro(it.fat)) },
                m.days.map { NutritionDay(LocalDate.parse(it.date), it.plannedMeals.mapNotNull(MealSlot::of), it.loggedMeals.mapNotNull(MealSlot::of), it.mealsComplete) },
            )
        },
        setup.let { NutritionSetup(it.adultsWithTargets, it.adults, it.recipesReady, it.recipesRequired, it.everHadMenu, it.loggedAnyMeal) },
    )

    companion object {
        fun of(s: HomeNutritionSummary) = NutritionSummaryDto(
            "${s.date}",
            "${s.from}",
            s.members.map { m ->
                fun macro(x: MacroToday) = Macro(x.consumedG, x.targetG)
                Member(
                    m.memberId,
                    m.today.let { Today(it.consumedKcal, it.targetKcal, macro(it.carbs), macro(it.protein), macro(it.fat)) },
                    m.days.map { d -> Day("${d.date}", d.plannedMeals.map { it.wire }, d.loggedMeals.map { it.wire }, d.mealsComplete) },
                )
            },
            s.setup.let { Setup(it.adultsWithTargets, it.adults, it.recipesReady, it.recipesRequired, it.everHadMenu, it.loggedAnyMeal) },
        )
    }
}

@Serializable
internal data class HealthSummaryDto(val date: String, val from: String, val members: List<Member>, val setup: Setup) {
    @Serializable data class Today(val state: String, val workoutId: String? = null, val workoutName: String? = null, val time: String? = null, val sessionId: String? = null)
    @Serializable data class Day(val date: String, val sessions: Int, val workoutRequired: Boolean, val workoutComplete: Boolean)
    @Serializable data class Goal(val goalId: String, val title: String, val percentComplete: Int)
    @Serializable data class Member(val memberId: String, val today: Today, val days: List<Day>, val topGoal: Goal? = null, val activeGoals: Int)
    @Serializable data class Setup(val workouts: Int, val hasPlan: Boolean, val everHadGoal: Boolean, val hasProgress: Boolean)

    fun toDomain() = HomeHealthSummary(
        LocalDate.parse(date),
        LocalDate.parse(from),
        members.map { m ->
            MemberHealth(
                m.memberId,
                m.today.let { HealthToday(STATES[it.state] ?: WorkoutState.NoPlan, it.workoutId, it.workoutName, it.time, it.sessionId) },
                m.days.map { HealthDay(LocalDate.parse(it.date), it.sessions, it.workoutRequired, it.workoutComplete) },
                m.topGoal?.let { TopGoal(it.goalId, it.title, it.percentComplete) },
                m.activeGoals,
            )
        },
        setup.let { HealthSetup(it.workouts, it.hasPlan, it.everHadGoal, it.hasProgress) },
    )

    companion object {
        private val STATES = mapOf(
            "no_plan" to WorkoutState.NoPlan,
            "rest" to WorkoutState.Rest,
            "scheduled" to WorkoutState.Scheduled,
            "in_progress" to WorkoutState.InProgress,
            "done" to WorkoutState.Done,
        )

        fun of(s: HomeHealthSummary) = HealthSummaryDto(
            "${s.date}",
            "${s.from}",
            s.members.map { m ->
                Member(
                    m.memberId,
                    m.today.let { t -> Today(STATES.entries.first { it.value == t.state }.key, t.workoutId, t.workoutName, t.time, t.sessionId) },
                    m.days.map { Day("${it.date}", it.sessions, it.workoutRequired, it.workoutComplete) },
                    m.topGoal?.let { Goal(it.goalId, it.title, it.percentComplete) },
                    m.activeGoals,
                )
            },
            s.setup.let { Setup(it.workouts, it.hasPlan, it.everHadGoal, it.hasProgress) },
        )
    }
}
