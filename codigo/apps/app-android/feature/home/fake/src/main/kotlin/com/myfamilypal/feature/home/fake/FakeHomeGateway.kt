package com.myfamilypal.feature.home.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MenuMeal
import com.myfamilypal.feature.home.domain.PlanDay
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.WorkoutPlanView
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import kotlinx.coroutines.awaitCancellation

/**
 * Sample data of the Inicio prototype (ADR-0051: mock variant and tests only), the same as the web-app's local build:
 * Tuesday, 8 December 2026; Guilherme is admin; Ana's invite expired; the menu of the week is a draft with lunch and
 * dinner on Tuesday; the plan has "Treino A — Peito e tríceps" on Wednesday at 18:00. [state] is a prototype state.
 */
class FakeHomeGateway(private val state: String? = null) : HomeGateway {
    private val isNew = state in NEW_FAMILY
    private val week = LocalDate.of(2026, 12, 7)
    private val today = LocalDate.of(2026, 12, 8)

    override suspend fun myContext(): MfpResult<HomeContext> {
        if (state == "carregando") awaitCancellation()
        return MfpResult.Success(HomeContext("Guilherme", "F-SILVA", "M-GUILHERME", isAdmin = true))
    }

    override suspend fun weekMenu(familyId: String, weekStart: LocalDate): MfpResult<WeekMenu?> {
        if (isNew || weekStart != week) return MfpResult.Success(null)
        val meals = if (state == "lancheDaNoite") {
            listOf(MenuMeal(today, MealSlot.LateSnack, "R-IOGURTE", "Iogurte com granola"))
        } else {
            listOf(MenuMeal(today, MealSlot.Lunch, "R-CURRY", "Frango ao curry com arroz"), MenuMeal(today, MealSlot.Dinner, "R-GRAO", "Salada de grão-de-bico"))
        }
        return MfpResult.Success(WeekMenu("MENU-2026-12-07", week, draft = state != "nadaPendente", meals = meals))
    }

    override suspend fun failedInvites(familyId: String): MfpResult<List<FailedInvite>> = MfpResult.Success(
        if (!isNew && state !in setOf("avisoDispensado", "nadaPendente", "lancheDaNoite")) listOf(FailedInvite("I-ANA", "Ana", "m-ana3")) else emptyList(),
    )

    override suspend fun workoutPlan(familyId: String, memberId: String): MfpResult<WorkoutPlanView?> {
        if (state == "erroTreino") return MfpResult.Failure(MfpError.Network())
        if (isNew) return MfpResult.Success(null)
        val days = DayOfWeek.entries.map { d ->
            val wed = d == DayOfWeek.WEDNESDAY
            PlanDay(d, if (wed) "W-TREINO-A" else null, if (wed) "18:00" else null)
        }
        return MfpResult.Success(WorkoutPlanView(days, WorkoutPlanView.PlanNext(DayOfWeek.WEDNESDAY, "W-TREINO-A", "Treino A — Peito e tríceps")))
    }

    override suspend fun otherMembers(familyId: String, memberId: String): MfpResult<Int> = MfpResult.Success(if (isNew) 0 else 3)
    override suspend fun recipes(familyId: String): MfpResult<Int> = MfpResult.Success(if (isNew && state != "passoFeito") 0 else 12)
    override suspend fun ownWorkouts(familyId: String, memberId: String): MfpResult<Int> = MfpResult.Success(if (isNew) 0 else 2)
    override suspend fun ownConversations(): MfpResult<Int?> = MfpResult.Success(if (isNew) 0 else 1)

    companion object {
        private val NEW_FAMILY = setOf("familiaNova", "passoFeito", "acaoSemConexao")

        /** Device time of each prototype state (19:30 otherwise). */
        fun timeOf(state: String?): LocalDateTime = LocalDate.of(2026, 12, 8).atTime(
            when (state) {
                "familiaNova", "passoFeito", "acaoSemConexao" -> LocalTime.of(9, 0)
                "nadaPendente" -> LocalTime.of(12, 30)
                "lancheDaNoite" -> LocalTime.of(23, 0)
                else -> LocalTime.of(19, 30)
            },
        )

        /** Home shortcuts the member chose in a prototype state. */
        val SHORTCUTS: Map<String, List<String>> = mapOf("comAtalhos" to listOf("nutrition/recipes", "health/measurements"))
    }
}
