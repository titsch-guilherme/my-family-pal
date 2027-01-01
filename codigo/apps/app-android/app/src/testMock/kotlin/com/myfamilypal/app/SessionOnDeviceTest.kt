package com.myfamilypal.app

import com.myfamilypal.app.assistant.SessionOnDevice
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.RecordKind
import com.myfamilypal.feature.assistant.domain.SaidSet
import com.myfamilypal.feature.assistant.domain.ViewTarget
import com.myfamilypal.feature.assistant.domain.Workout
import com.myfamilypal.feature.assistant.domain.WorkoutValue
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.HealthViewer
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.RestState
import com.myfamilypal.feature.workouts.domain.session.SessionDrafts
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.domain.session.toGoOnWith
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeSessionArchive
import com.myfamilypal.feature.workouts.fake.SessionSeed
import java.time.Clock
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest

private const val PULLOVER = 3
private const val PULLDOWN = 4

/** The panel of the assistant over the session of the workout screen: the same one (RF-IA-TREINO, ADR-0065). */
@OptIn(ExperimentalCoroutinesApi::class)
class SessionOnDeviceTest {
    private class Drafts : SessionDrafts {
        val open = linkedMapOf<String, WorkoutSession>()
        override suspend fun get(memberId: String) = open.values.firstOrNull { it.memberId == memberId }
        override suspend fun byId(sessionId: String) = open[sessionId]
        override suspend fun onDevice() = open.values.toGoOnWith()
        override suspend fun put(session: WorkoutSession) { open[session.id] = session }
        override suspend fun remove(sessionId: String) { open.remove(sessionId) }
    }

    /** What the device was told of the rest. */
    private class Alerts : RestAlerts {
        val told = mutableListOf<String>()
        override fun permissionAsked() = true
        override fun markPermissionAsked() = Unit
        override fun restStarted(session: WorkoutSession, rest: RestState) { told += "started" }
        override fun restCleared() = Unit
        override fun timerChanged(session: WorkoutSession) = Unit
        override fun paused(session: WorkoutSession) = Unit
        override fun soundOn() = true
        override fun setSound(on: Boolean) = Unit
        override fun countdown() { told += "countdown" }
        override fun silence() = Unit
        override fun restFinished() { told += "finished" }
        override fun appVisible(visible: Boolean) { told += "visible $visible" }
        override fun sessionEnded() = Unit
    }

    private val store = SessionSeed.apply(FakeHealthStore.prototype())
    private val drafts = Drafts()
    private val alerts = Alerts()
    private val archive = FakeSessionArchive(store)
    private var now: Instant = store.clock.instant()

    /** The clock of the test, that goes with the time of the coroutines when there is one. */
    private var ticking: TestScope? = null
    private val clock = object : Clock() {
        override fun getZone(): ZoneId = store.clock.zone
        override fun withZone(zone: ZoneId) = this
        override fun instant(): Instant = now.plusMillis(ticking?.testScheduler?.currentTime ?: 0)
    }
    private var ids = 0
    private val sessions = SessionUseCases(store.workoutRepository, store.exercises, store.healthMembers, drafts, archive, alerts, clock) { "id-${++ids}" }
    private val device = SessionOnDevice(sessions)

    private suspend fun started(exercise: Int = PULLDOWN): Workout {
        val open = assertNotNull(device.start(PULL1, null, "s-1"))
        device.goTo(open.sessionId, exercise)
        return now()
    }
    private suspend fun now() = assertNotNull(device.open())
    private suspend fun session() = assertNotNull(sessions.session("s-1"))

    @Test
    fun `(RF-IA-TREINO-001) C01 começa com o id do pedido, para quem pediu`() = runTest {
        val open = assertNotNull(device.start(PULL1, null, "s-1"))
        assertEquals("s-1" to "Puxar 1", open.sessionId to open.name)
        assertEquals(7, open.exercises.size)
        assertNull(open.target)
        assertEquals(GUILHERME, session().memberId)
    }

    @Test
    fun `(RF-IA-TREINO-001) C03 com um treino em andamento, segue nele`() = runTest {
        started()
        assertEquals("s-1", device.start(PULL1, null, "s-2")?.sessionId)
        assertEquals(setOf("s-1"), drafts.open.keys)
    }

    @Test
    fun `(RF-IA-TREINO-002) C06 a mesma sessão da tela de execução, nos dois sentidos`() = runTest {
        started()
        sessions.log(session(), PULLDOWN, 0)
        assertEquals(1, now().exercise?.pendingSet)
        device.skipRest("s-1")
        device.log("s-1")
        assertTrue(session().exercises[PULLDOWN].sets[1].done)
    }

    @Test
    fun `(RF-IA-TREINO-003) C01 e C02 registra o que o painel mostra`() = runTest {
        started()
        val shown = now().exercise!!.sets[0]
        assertEquals(10 to 50.0, shown.reps to shown.loadKg)
        device.step("s-1", WorkoutValue.Reps, -1)
        device.step("s-1", WorkoutValue.Load, 1)
        val changed = now().exercise!!.sets[0]
        assertEquals(9, changed.reps)
        assertTrue(changed.loadKg!! > 50.0)
        device.log("s-1")
        session().exercises[PULLDOWN].sets[0].let { assertEquals(Triple(true, 9, changed.loadKg), Triple(it.done, it.reps, it.loadKg)) }
        assertNotNull(now().rest)
    }

    @Test
    fun `os valores não passam do limite do serviço`() = runTest {
        started()
        repeat(12) { device.step("s-1", WorkoutValue.Reps, -1) }
        repeat(40) { device.step("s-1", WorkoutValue.Load, -1) }
        now().exercise!!.sets[0].let { assertEquals(1 to 0.0, it.reps to it.loadKg) }
    }

    @Test
    fun `(RF-IA-TREINO-003) C03 e C07 a série falada vale o que foi dito, e Desfazer devolve a que estava`() = runTest {
        started()
        device.step("s-1", WorkoutValue.Reps, 2)
        val before = session().exercises[PULLDOWN].sets[0]
        val undo = assertNotNull(device.logSaid("s-1", SaidSet(PULLDOWN, 0, 8, 30.0, null)))
        session().exercises[PULLDOWN].sets[0].let { assertEquals(Triple(true, 8, 30.0), Triple(it.done, it.reps, it.loadKg)) }
        assertNotNull(session().rest)

        assertTrue(device.undo(undo))
        assertEquals(before, session().exercises[PULLDOWN].sets[0])
        assertNull(session().rest)
        assertEquals(false, device.undo(undo), "once")
    }

    @Test
    fun `(RF-IA-TREINO-003) a série a mais entra no fim, e Desfazer a tira`() = runTest {
        started()
        val undo = assertNotNull(device.logSaid("s-1", SaidSet(PULLDOWN, 3, 8, 30.0, null)))
        assertEquals(4, now().exercise!!.sets.size)
        assertTrue(device.undo(undo))
        assertEquals(3, now().exercise!!.sets.size)
        assertNull(device.logSaid("s-1", SaidSet(PULLDOWN, 5, 8, 30.0, null)), "not after a gap")
        assertNull(device.logSaid("s-1", SaidSet(9, 0, 8, 30.0, null)), "nor in an exercise that is not there")
    }

    @Test
    fun `(RF-IA-TREINO-003) C09 só o que foi feito ou pulado muda a revisão`() = runTest {
        val first = started().revision
        assertTrue(first >= 0)
        device.step("s-1", WorkoutValue.Reps, 1)
        device.goTo("s-1", PULLOVER)
        assertEquals(first, now().revision)
        device.log("s-1")
        val logged = now().revision
        assertNotEquals(first, logged)
        device.skipRest("s-1")
        assertEquals(logged, now().revision)
        device.skip("s-1")
        assertNotEquals(logged, now().revision)
    }

    @Test
    fun `(RF-IA-TREINO-006) C03 pula o exercício, e Desfazer volta a ele`() = runTest {
        val item = started().exercise!!.itemId
        device.skip("s-1")
        assertTrue(now().exercises[PULLDOWN].isSkipped)
        assertNotEquals(PULLDOWN, now().current)
        device.unskip("s-1", item)
        assertEquals(false to PULLDOWN, now().run { exercises[PULLDOWN].isSkipped to current })
    }

    @Test
    fun `(RF-IA-TREINO-004) C02 e C03 o descanso avisa no fim, com o painel à vista`() = runTest {
        ticking = this
        started()
        device.log("s-1")
        val rest = assertNotNull(now().rest)
        device.adjustRest("s-1", 15)
        assertEquals(rest.endsAt.plusSeconds(15), now().rest?.endsAt)
        alerts.told.clear()
        val watching = backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { device.accompany("s-1") }
        testScheduler.advanceTimeBy((rest.totalSeconds + 18) * 1_000L)
        testScheduler.runCurrent()
        assertNull(now().rest)
        assertEquals(listOf("visible true", "countdown", "finished"), alerts.told)
        watching.cancel()
        testScheduler.runCurrent()
        assertEquals("visible false", alerts.told.last())
    }

    @Test
    fun `(RF-IA-TREINO-007) C01 e C02 conclui, com o resumo e o recorde`() = runTest {
        val pullover = started().exercises[PULLOVER].name
        sessions.withoutHistory(session()).forEach { id -> sessions.readHistory(session(), id); sessions.withHistory(session(), id) }
        device.logSaid("s-1", SaidSet(PULLOVER, 0, 12, 40.0, null))
        now = now.plus(Duration.ofMinutes(30))
        val done = assertNotNull(device.finish("s-1"))
        assertEquals("s-1" to "Puxar 1", done.sessionId to done.name)
        assertEquals(1 to 1, done.exerciseCount to done.setCount)
        assertEquals(true, done.isSynced)
        val record = done.records.single()
        assertEquals(pullover, record.exerciseName)
        assertEquals(RecordKind.Load to 40.0, record.kind to record.loadKg)
        assertNull(device.open())
        assertNull(device.open("s-1"))
        assertNull(device.finish("s-1"), "once")
    }

    @Test
    fun `(RF-IA-TREINO-007) C05 sem conexão fica no aparelho, e avisa quando sobe`() = runTest {
        val sent = mutableListOf<String>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { device.sent.collect { sent += it } }
        started()
        device.log("s-1")
        archive.online = false
        assertEquals(false, device.finish("s-1")?.isSynced)
        sessions.flush()
        assertEquals(emptyList(), sent)
        archive.online = true
        sessions.flush()
        assertEquals(listOf("s-1"), sent)
    }

    @Test
    fun `(RF-IA-TREINO-007) C04 descarta sem salvar`() = runTest {
        started()
        device.log("s-1")
        assertTrue(device.discard("s-1"))
        assertNull(device.open())
        assertEquals(emptySet(), archive.saved.keys)
    }

    @Test
    fun `(RF-IA-TREINO-008) C03 parado há mais de seis horas`() = runTest {
        started()
        device.log("s-1")
        assertEquals(false, now().isIdle)
        now = now.plus(Duration.ofHours(7))
        assertTrue(now().isIdle)
    }

    @Test
    fun `(RF-IA-TREINO-002) C07 o treino de dependente diz de quem é`() = runTest {
        val viewer = assertIs<MfpResult.Success<HealthViewer>>(store.healthMembers.viewer(false)).value
        val workout = store.workouts.values.first { it.memberId != GUILHERME && viewer.member(it.memberId) != null }
        val open = assertNotNull(device.start(workout.id, workout.memberId, null))
        assertEquals(ViewTarget(workout.memberId, viewer.member(workout.memberId)!!.name), open.target)
    }
}
