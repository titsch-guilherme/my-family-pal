package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanNotice
import com.myfamilypal.feature.workouts.adapters.inbound.PlanOverlay
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.QuickLog
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA_B
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO_A
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-TREINO-007 C04 to C06: "Registrar como feito", without the guided session (TRE-02). Today is 8 December 2026, 9:00. */
class RfSauTreino007RegistroRapidoTest {
    @get:Rule val portuguese = PortugueseRule()
    @get:Rule val main = MainDispatcherRule()

    private val today = LocalDate.of(2026, 12, 8)

    private fun ui(vm: WorkoutsPlanViewModel) = assertIs<Load.Ready<com.myfamilypal.feature.workouts.adapters.inbound.PlanUi>>(vm.state.value).value
    private fun sheet(vm: WorkoutsPlanViewModel) = assertIs<PlanOverlay.LogDone>(ui(vm).overlay)

    private fun TestScope.day2(world: HealthWorld, workouts: WorkoutUseCases = world.workouts): WorkoutsPlanViewModel {
        val vm = WorkoutsPlanViewModel(workouts, world.exercises)
        vm.load(GUILHERME)
        advanceUntilIdle()
        vm.openDay(1)
        vm.openWorkoutActions()
        return vm
    }

    @Test
    fun `(RF-SAU-TREINO-007) C04 Registro rapido sem a execucao`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val vm = day2(world)
        vm.openLogDone()
        val o = sheet(vm)
        assertEquals(today, o.date)
        assertEquals("09:00", o.time)
        assertEquals("58", o.minutes)
        vm.logDone()
        advanceUntilIdle()

        val log = world.store.quickLogs.values.single()
        assertEquals(PULL1, log.workoutId)
        assertEquals(Instant.parse("2026-12-08T12:00:00Z"), log.performedAt)
        assertEquals(58, log.durationMinutes)
        assertNull(ui(vm).overlay)
        assertEquals(PlanNotice.Logged("Puxar 1", today, today, nextDay = 3), vm.notice.first())
        assertEquals(today, ui(vm).day?.lastSessionOn, "\"feito hoje\"")
        assertEquals(2, ui(vm).overview.nextPosition, "Dia 3 is next")
    }

    @Test
    fun `(RF-SAU-TREINO-007) C04 recusado, a folha fica com o que foi digitado e o envio repetido usa o mesmo id`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val sent = mutableListOf<QuickLog>()
        val refusing = object : WorkoutRepository by world.store.workoutRepository {
            override suspend fun logDone(log: QuickLog): MfpResult<Unit> {
                sent += log
                return MfpResult.Failure(MfpError.Network())
            }
        }
        var n = 0
        val vm = day2(world, WorkoutUseCases(refusing, world.store.exercises, world.store.healthMembers, world.store.sessionProbe, world.store.clock) { "id-${++n}" })
        vm.openLogDone()
        vm.setLogMinutes("40")
        repeat(2) { vm.logDone(); advanceUntilIdle() }
        val o = sheet(vm)
        assertTrue(o.failed && !o.saving)
        assertEquals("40", o.minutes)
        assertEquals(2, sent.size)
        assertEquals(1, sent.map { it.sessionId }.distinct().size)
    }

    @Test
    fun `(RF-SAU-TREINO-007) C05 Registro rapido de um dia anterior`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val vm = day2(world)
        vm.openLogDone()
        vm.setLogDate(today.minusDays(1))
        vm.setLogTime("18:00")
        assertTrue(sheet(vm).changed)
        vm.logDone()
        advanceUntilIdle()
        assertEquals(Instant.parse("2026-12-07T21:00:00Z"), world.store.quickLogs.values.single().performedAt)
        assertEquals(today.minusDays(1), ui(vm).day?.lastSessionOn, "\"feito ontem\"")
    }

    @Test
    fun `(RF-SAU-TREINO-007) C05 a data nao aceita o futuro nem mais de 30 dias atras`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val vm = day2(world)
        vm.openLogDone()
        // Each one alone keeps the sheet open and sends nothing.
        val wrong = listOf<() -> Unit>(
            { vm.setLogDate(today.plusDays(1)) }, { vm.setLogDate(today.minusDays(31)) }, { vm.setLogTime("09:01") }, { vm.setLogTime("25:00") },
            { vm.setLogMinutes("0") }, { vm.setLogMinutes("601") },
        )
        wrong.forEach { change ->
            vm.setLogDate(today); vm.setLogTime("09:00"); vm.setLogMinutes("58")
            change()
            vm.logDone()
            advanceUntilIdle()
            assertTrue(sheet(vm).tried)
        }
        assertTrue(world.store.quickLogs.isEmpty())
        val workout = world.workout(PULL1)
        world.workouts.logDone(workout, "s-a", LocalDateTime.of(2026, 11, 7, 23, 59), 10).failed()
        world.workouts.logDone(workout, "s-b", LocalDateTime.of(2026, 12, 8, 9, 1), 10).failed()
        world.workouts.logDone(workout, "s-c", LocalDateTime.of(2026, 11, 8, 0, 0), null).ok()
        assertEquals(setOf("s-c"), world.store.quickLogs.keys)
    }

    @Test
    fun `(RF-SAU-TREINO-007) C04 num plano semanal o aviso nao fala do proximo dia`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load(MARINA)
        advanceUntilIdle()
        vm.openWorkout(MARINA_B)
        vm.openLogDone()
        vm.logDone()
        advanceUntilIdle()
        assertNull(assertIs<PlanNotice.Logged>(vm.notice.first()).nextDay)
        assertEquals(MARINA, world.store.quickLogs.values.single().memberId)
    }

    @Test
    fun `(RF-SAU-TREINO-007) C03 o dependente com conta registra o proprio treino`() = runTest(main.dispatcher) {
        val world = HealthWorld().signInAs(THEO)
        world.workouts.logDone(world.workout(THEO_A), "s-theo", LocalDateTime.of(2026, 12, 8, 8, 0), 30).ok()
        assertEquals(THEO, world.store.quickLogs.values.single().memberId)
        assertIs<MfpError.Forbidden>(world.workouts.logDone(world.workout(PULL1), "s-x", LocalDateTime.of(2026, 12, 8, 8, 0), 30).failed())
    }

    @Test
    fun `(RF-SAU-TREINO-007) C06 Treino em andamento`() = runTest(main.dispatcher) {
        val world = HealthWorld().also { it.store.openSession() }
        val vm = day2(world)
        assertTrue(ui(vm).ongoingHere)
        vm.openLogDone()
        assertIs<PlanOverlay.WorkoutActions>(ui(vm).overlay, "no quick log for the workout in progress")
        // Another workout can still be logged.
        vm.openDay(2)
        assertFalse(ui(vm).ongoingHere)
        vm.openWorkoutActions()
        vm.openLogDone()
        assertNotNull(sheet(vm))
    }
}
