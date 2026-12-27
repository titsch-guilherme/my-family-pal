package com.myfamilypal.feature.home.fake

import com.myfamilypal.feature.home.domain.HealthDay
import com.myfamilypal.feature.home.domain.HealthSetup
import com.myfamilypal.feature.home.domain.HealthToday
import com.myfamilypal.feature.home.domain.HomeHealthSummary
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.MacroToday
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MemberHealth
import com.myfamilypal.feature.home.domain.MemberKind
import com.myfamilypal.feature.home.domain.MemberNutrition
import com.myfamilypal.feature.home.domain.MemberStatus
import com.myfamilypal.feature.home.domain.MenuMeal
import com.myfamilypal.feature.home.domain.NutritionDay
import com.myfamilypal.feature.home.domain.NutritionSetup
import com.myfamilypal.feature.home.domain.NutritionToday
import com.myfamilypal.feature.home.domain.PanelMember
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.domain.TopGoal
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.WorkoutState
import com.myfamilypal.feature.home.domain.WorkoutState.Done
import com.myfamilypal.feature.home.domain.WorkoutState.InProgress
import com.myfamilypal.feature.home.domain.WorkoutState.NoPlan
import com.myfamilypal.feature.home.domain.WorkoutState.Rest
import com.myfamilypal.feature.home.domain.WorkoutState.Scheduled
import java.time.LocalDate
import java.time.temporal.ChronoUnit

/**
 * Sample data of the InicioPainel prototype (ADR-0051: mock variant and tests only), the same as the web-app's local
 * build (`fake-panel.ts`): Tuesday, 8 December 2026; Guilherme (admin), Marina and the dependent Lia; Ana was invited and
 * did not come in. [state] is a prototype state.
 */
class FakePanel(private val state: String? = null) {
    private val data = STATES[state] ?: ONGOING
    private val withoutMenu = data.isNew || data.noMenu

    val members: List<PanelMember> get() = if (state == "vazio") FAMILY.take(1) else FAMILY

    val menu: WeekMenu?
        get() = if (withoutMenu) null else WeekMenu("MENU-2026-12-07", WEEK, draft = state == null || state in DRAFT_MENU, meals = WEEK_MEALS)

    fun nutrition(period: SummaryPeriod): HomeNutritionSummary {
        val targets = listOf(if (state == "vazio" || state == "guiaSaude") null else 2100, if (data.isNew) null else 1800, null)
        val members = IDS.take(if (state == "vazio") 1 else 3).mapIndexed { i, id ->
            val target = targets[i]
            val kcal = data.kcal.getOrElse(i) { 0 }
            val share = if (target == null) 0.0 else kcal.toDouble() / target
            fun grams(g: Int, tilt: Double) = MacroToday(Math.round(g * share * tilt).toDouble(), target?.let { g.toDouble() })
            MemberNutrition(
                id,
                NutritionToday(kcal.toDouble(), target?.toDouble(), carbs = grams(250, 1.04), protein = grams(140, 0.92), fat = grams(70, 1.0)),
                period.dates().map { (date, ago) ->
                    val count = if (ago == 0) data.logged[i] else past(i, ago)
                    NutritionDay(date, if (withoutMenu) emptyList() else MEALS, MEALS.take(count), mealsComplete = count >= if (withoutMenu) 3 else 4)
                },
            )
        }
        val setup = if (data.isNew) {
            NutritionSetup(adultsWithTargets = 1, adults = 2, recipesReady = 4, recipesRequired = 7, everHadMenu = false, loggedAnyMeal = data.logged[0] > 0)
        } else {
            NutritionSetup(adultsWithTargets = 2, adults = 2, recipesReady = 7, recipesRequired = 7, everHadMenu = true, loggedAnyMeal = true)
        }
        return HomeNutritionSummary(period.date, period.from, members, setup)
    }

    /** Meals logged [ago] days ago. In "sequenciaZerada" Guilherme did not finish Monday: two meals of four. */
    private fun past(member: Int, ago: Int): Int = when {
        data.isNew -> 0
        member == 0 && ago > data.run -> if (state == "sequenciaZerada" && ago == 1) 2 else 0
        member == 0 || ago == 1 -> 4
        else -> 0
    }

    fun health(period: SummaryPeriod): HomeHealthSummary {
        val members = IDS.take(if (data.isNew) 1 else 3).mapIndexed { i, id ->
            val now = data.today[i]
            val plan = PLANS.getOrNull(i)?.takeIf { now != Rest && now != NoPlan }
            val goal = data.goal?.let { mine -> listOf(TopGoal("G-PESO", "Chegar a 80 kg", mine), TopGoal("G-CORRIDA", "Correr 5 km", 35)).getOrNull(i) }
            MemberHealth(
                id,
                HealthToday(now, plan?.first, plan?.second, plan?.third, "S-$id".takeIf { now == Done || now == InProgress }),
                period.dates().map { (date, ago) ->
                    val required = ago == 0 && plan != null
                    HealthDay(date, if (ago in data.trained.getOrElse(i) { emptyList() }) 1 else 0, required, !required || now == Done)
                },
                goal,
                activeGoals = if (goal == null) 0 else 1,
            )
        }
        val planned = state == "guiaSaude"
        val setup = if (data.isNew) HealthSetup(if (planned) 1 else 0, planned, everHadGoal = false, hasProgress = false) else HealthSetup(2, hasPlan = true, everHadGoal = true, hasProgress = true)
        return HomeHealthSummary(period.date, period.from, members, setup)
    }

    private fun SummaryPeriod.dates(): List<Pair<LocalDate, Int>> {
        val last = ChronoUnit.DAYS.between(from, date).toInt()
        return (last downTo 0).map { date.minusDays(it.toLong()) to it }
    }

    /**
     * [isNew]: family still being set up. [noMenu]: it had menus before, and this week has none. [run]: complete days
     * before today, for Guilherme. [trained]: days ago each member trained.
     */
    private data class Data(
        val isNew: Boolean = false,
        val noMenu: Boolean = false,
        val kcal: List<Int>,
        val logged: List<Int>,
        val today: List<WorkoutState>,
        val run: Int = 0,
        val trained: List<List<Int>> = emptyList(),
        val goal: Int? = null,
    )

    private companion object {
        val WEEK: LocalDate = LocalDate.of(2026, 12, 7)
        val MEALS = listOf(MealSlot.Breakfast, MealSlot.Lunch, MealSlot.AfternoonSnack, MealSlot.Dinner)
        val IDS = listOf("M-GUILHERME", "M-MARINA", "M-LIA")
        val FAMILY = listOf(
            PanelMember("M-GUILHERME", "Guilherme", MemberKind.Adult, MemberStatus.Active),
            PanelMember("M-MARINA", "Marina", MemberKind.Adult, MemberStatus.Active),
            PanelMember("M-LIA", "Lia", MemberKind.Dependent, MemberStatus.Active),
            PanelMember("M-ANA", "Ana", MemberKind.Adult, MemberStatus.Pending),
        )
        val PLANS = listOf(Triple("W-TREINO-A", "Treino A — Peito e tríceps", "18:00"), Triple("W-TREINO-B", "Treino B — Costas", "19:00"))

        val DISHES = listOf("Iogurte com granola", "Frango ao curry com arroz", "Banana com aveia", "Salada de grão-de-bico")
        val WEDNESDAY_DISHES = listOf("Iogurte com granola", "Escondidinho de abóbora", "Banana com aveia", "Sopa de lentilha")
        val WEEK_MEALS = (0L..6L).map(WEEK::plusDays).flatMap { date ->
            MEALS.mapIndexed { i, slot -> MenuMeal(date, slot, "R-$date-${slot.wire}", (if (date == WEEK.plusDays(2)) WEDNESDAY_DISHES else DISHES)[i]) }
        }
        val DRAFT_MENU = setOf("andamento", "semConexao", "avisoDispensado")

        val ONGOING = Data(kcal = listOf(1240, 1800), logged = listOf(3, 4, 2), today = listOf(Scheduled, Done, Rest), run = 6, trained = listOf(listOf(1), listOf(0, 1)), goal = 60)
        val NEW = Data(isNew = true, kcal = listOf(0, 0), logged = listOf(0, 0, 0), today = listOf(NoPlan, NoPlan, NoPlan))
        val STATES = mapOf(
            "vazio" to NEW,
            "acaoSemConexao" to ONGOING.copy(noMenu = true, logged = listOf(3, 3, 2)),
            "guiaAlimentacao" to NEW.copy(kcal = listOf(320, 0), logged = listOf(1, 0, 0)),
            "guiaSaude" to NEW.copy(today = listOf(Scheduled, NoPlan, NoPlan)),
            "acimaDaMeta" to ONGOING.copy(kcal = listOf(2250, 1800), logged = listOf(4, 4, 2)),
            "treinoEmAndamento" to ONGOING.copy(kcal = listOf(1240, 1500), today = listOf(InProgress, Done, Rest)),
            "feito" to ONGOING.copy(kcal = listOf(2050, 1790), logged = listOf(4, 4, 4), today = listOf(Done, Done, Rest), trained = listOf(listOf(0, 1), listOf(0, 1)), goal = 62),
            "sequenciaZerada" to ONGOING.copy(kcal = listOf(620, 540), logged = listOf(1, 1, 1), today = listOf(Scheduled, Scheduled, Rest), run = 0, trained = listOf(listOf(1), listOf(1))),
        )
    }
}
