package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import java.time.DayOfWeek
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

/**
 * RF-SAU-TREINO-006: weekly plan. The approved TreinosPlano shows the structure plan only; the weekly model lives in
 * the domain (model, next date, rest days) until a prototype draws the week strip.
 */
class RfSauTreino006Test {
    private val plan = WorkoutPlan("p", "m", "Semana", PlanModel.Weekly, weekly = mapOf(DayOfWeek.MONDAY to "A", DayOfWeek.WEDNESDAY to "B", DayOfWeek.FRIDAY to "C"))

    @Test
    fun `(RF-SAU-TREINO-006) C01 Montar o plano`() {
        assertTrue(Plans.validate(plan))
        assertEquals(listOf("A", null, "B", null, "C", null, null), DayOfWeek.entries.map { plan.weekly[it] }, "A, –, B, –, C, –, –")
    }

    @Test
    fun `(RF-SAU-TREINO-006) C02 Proximo treino`() {
        val tuesday = LocalDate.of(2026, 12, 8)
        assertEquals(tuesday.plusDays(1), Plans.nextWeeklyDate(plan.weekly, tuesday), "\"amanhã\" with B")
        // The time of day (18:00) has no field in the plan of this phase; see the report.
    }

    @Test
    fun `(RF-SAU-TREINO-006) C03 Folga`() {
        assertNull(plan.weekly[DayOfWeek.SUNDAY], "Sunday is \"Folga\"")
    }

    @Test
    fun `(RF-SAU-TREINO-006) C04 Sem lembrete`() {
        // No plan reminder: the only notifications of the module are the ones of a session in progress (ADR-0039,
        // "Treino em andamento" and "Descanso do treino"); nothing schedules an alarm or runs at boot for the plan.
        val manifest = java.io.File("src/main/AndroidManifest.xml").readText()
        assertTrue(listOf("SCHEDULE_EXACT_ALARM", "USE_EXACT_ALARM", "RECEIVE_BOOT_COMPLETED").none { it in manifest })
        assertTrue(com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts.CHANNEL_ONGOING.startsWith("workout_"))
    }
}
