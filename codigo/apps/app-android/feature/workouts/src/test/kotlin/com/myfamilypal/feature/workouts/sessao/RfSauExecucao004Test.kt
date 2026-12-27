package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.fake.SessionSeed
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import android.app.Notification
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionScreen
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.time.Instant
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-EXECUCAO-004: the rest (ExecucaoTreino · descanso, descansoFim, superset, segundoPlano). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR")
class RfSauExecucao004Test {
    @get:Rule
    val compose = createComposeRule()
    private val pullover = 3

    @Test
    fun `(RF-SAU-EXECUCAO-004) C01 Descanso automático`() = runTest {
        val w = SessionWorld()
        val s = w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 0)
        val rest = assertNotNull(s.rest)
        assertEquals(60, rest.totalSeconds, "the exercise's rest, 01:00")
        assertEquals(60, rest.remainingSeconds(w.clock.instant()))
        w.clock.advance(2)
        assertEquals(58, rest.remainingSeconds(w.clock.instant()), "counting down")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C10 o novo descanso vai com o treino salvo (DIV-230)`() = runTest {
        val w = SessionWorld()
        val first = w.sessions.log(w.start(PULL1), 0, 0)
        val before = first.exercises[0].item.restSeconds
        val kept = w.sessions.keepRest(w.sessions.adjustRest(first, 15))
        val body = HttpSessionArchive.body(SessionRules.complete(kept, LocalDate.of(2026, 12, 10), w.clock.instant(), SaveOptions(updateWorkout = true))!!)
        assertEquals("true", body["updateWorkout"].toString())
        assertEquals("${before + 15}", body["exercises"]!!.jsonArray[0].jsonObject["restSeconds"].toString())
        assertEquals("${kept.exercises[1].item.restSeconds}", body["exercises"]!!.jsonArray[1].jsonObject["restSeconds"].toString(), "the others keep theirs")

        w.sessions.save(kept, SaveOptions(updateWorkout = true)).ok()
        assertEquals(before + 15, w.store.workouts.getValue(PULL1).exercises[0].restSeconds)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C02 Ajustar e pular`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 0)
        s = w.sessions.adjustRest(s, 15)
        assertEquals(75, s.rest!!.remainingSeconds(w.clock.instant()), "+15 s")
        s = w.sessions.adjustRest(s, -600)
        assertEquals(0, s.rest!!.remainingSeconds(w.clock.instant()), "never below 0")
        s = w.sessions.adjustRest(s, 900)
        assertEquals(600, s.rest!!.remainingSeconds(w.clock.instant()), "never above 10 min")
        s = w.sessions.skipRest(s)
        assertNull(s.rest, "the panel goes away")
        assertEquals(1, s.exercises[pullover].pendingSet, "the next set is ready")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C03 Fim do descanso com o app em segundo plano`() {
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val o = runBlockingSession { w -> AndroidRestAlerts.of(w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 1).let { it }, null).copy(setNumber = 3) }
        val n = AndroidRestAlerts.restDoneNotification(ctx, o)
        assertEquals("Descanso acabou: série 3 de Pullover com halter", n.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
        assertEquals(AndroidRestAlerts.CHANNEL_REST, n.channelId, "the rest channel, with rest-countdown.wav and vibration")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C04 Treino visível fora do app (apps mobile)`() {
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val now = Instant.parse("2026-12-08T12:00:00Z")
        val o = runBlockingSession { w ->
            val s = w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 1)
            AndroidRestAlerts.of(s, s.rest)
        }.copy(setNumber = 3, restEndsAt = now.plusSeconds(42))
        val n = AndroidRestAlerts.ongoingNotification(ctx, o, now)
        assertEquals("Pullover com halter · Série 3 de 3", n.extras.getCharSequence(Notification.EXTRA_TITLE).toString())
        assertEquals("Descanso: 00:42 · Puxar 1", n.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
        assertTrue(n.flags and Notification.FLAG_ONGOING_EVENT != 0, "persistent")
        assertTrue(n.extras.getBoolean(Notification.EXTRA_CHRONOMETER_COUNT_DOWN), "the system countdown")
        assertEquals(listOf("Pular descanso", "+15 s"), n.actions.map { it.title.toString() }, "actions without opening the app")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C05 Web sem segundo plano`() = runTest {
        // Android is a mobile app: the alert outside the app exists (C03/C04). With the app in front, the end of the
        // rest shows in the app too ("Descanso acabou"), as the web does with the tab open.
        val w = SessionWorld()
        var s = w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 0)
        w.clock.advance(60)
        s = w.sessions.tick(s)
        assertNull(s.rest)
        assertNotNull(s.restDone, "the in-app panel \"Descanso acabou\"")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C06 Superset`() = runTest {
        val w = SessionWorld()
        val curl = 5
        var s = w.sessions.goTo(w.start(PULL1), curl)
        s = w.sessions.log(s, curl, 0)
        assertNull(s.rest, "no rest after the curl")
        assertEquals(curl + 1, s.current, "goes to the triceps")
        s = w.sessions.log(s, curl + 1, 0)
        assertEquals(150, s.rest!!.totalSeconds, "1:00 + 1:30 = 2:30 after the triceps")
        assertEquals(curl, s.rest!!.exerciseIndex, "then back to the curl")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C07 Som nos últimos 3 segundos`() = runTest {
        val w = SessionWorld()
        val h = SessionVmHarness(w)
        h.open(w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 0))
        w.clock.advance(56)
        h.vm.tick()
        assertEquals(0, w.alerts.countdowns, "4 s left: nothing yet")
        w.clock.advance(1)
        h.vm.tick()
        h.vm.tick()
        assertEquals(1, w.alerts.countdowns, "3 s left: rest-countdown.wav once (three pulses 1 s apart), on the alert channel")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C07 o som para quando o descanso é pulado, ajustado ou pausado nos últimos 3 segundos`() = runTest {
        val changes: List<Pair<String, suspend SessionWorld.(WorkoutSession) -> WorkoutSession>> = listOf(
            "Pular descanso" to { sessions.skipRest(it) },
            "+15 s" to { sessions.adjustRest(it, 15) },
            "-15 s" to { sessions.adjustRest(it, -15) },
            "Pausar o descanso" to { sessions.toggleRest(it) },
            "Pausar o treino" to { sessions.toggleWorkout(it) },
            "a série seguinte" to { sessions.log(it, pullover, 1) },
        )
        changes.forEach { (name, change) ->
            val w = SessionWorld()
            val s = w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 0)
            w.clock.advance(58)
            w.change(s)
            assertEquals(1, w.alerts.silenced, name)
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C07 o som vai até o fim quando o descanso acaba, e nada para antes dos 3 segundos`() = runTest {
        val w = SessionWorld()
        val s = w.sessions.log(w.sessions.goTo(w.start(PULL1), pullover), pullover, 0)
        w.clock.advance(50)
        val adjusted = w.sessions.adjustRest(w.sessions.adjustRest(s, 15), -15)
        w.clock.advance(8)
        val noted = w.sessions.exerciseNote(adjusted, pullover, "Banco 2")
        w.clock.advance(2)
        w.sessions.skipRest(w.sessions.tick(noted))
        assertEquals(0, w.alerts.silenced)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) o som para quando a contagem da série é pausada, cancelada ou concluída nos últimos 3 segundos`() = runTest {
        val changes: List<Pair<String, suspend SessionWorld.(WorkoutSession) -> WorkoutSession>> = listOf(
            "Pausar" to { sessions.toggleTimer(it) },
            "Cancelar" to { sessions.cancelTimer(it) },
            "Parar e registrar" to { sessions.nextOfTimer(it) },
        )
        changes.forEach { (name, change) ->
            val w = SessionWorld().apply { SessionSeed.timed(store) }
            val s = w.sessions.nextOfTimer(w.sessions.startTimer(w.sessions.goTo(w.start(SessionSeed.CARDIO_CORE), 1), 1, 30))
            w.clock.advance(28)
            w.change(s)
            assertEquals(1, w.alerts.silenced, name)
        }
        val w = SessionWorld().apply { SessionSeed.timed(store) }
        val s = w.sessions.nextOfTimer(w.sessions.startTimer(w.sessions.goTo(w.start(SessionSeed.CARDIO_CORE), 1), 1, 30))
        w.clock.advance(30)
        w.sessions.tick(s)
        assertEquals(0, w.alerts.silenced, "zero: the sound goes to the end")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C08 Movimento reduzido`() {
        // The count is plain text (no animation) and the end of the rest is an assertive live region.
        val w = SessionWorld()
        val h = SessionVmHarness(w)
        val s = runBlockingSession(w) { it.sessions.log(it.sessions.goTo(it.start(PULL1), pullover), pullover, 0) }
        w.clock.advance(60)
        h.open(runBlockingSession(w) { it.sessions.tick(s) })
        compose.setContent { MfpTheme { WorkoutSessionScreen(h.vm) } }
        compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Assertive)).assertExists()
    }

    private fun <T> runBlockingSession(w: SessionWorld = SessionWorld(), block: suspend (SessionWorld) -> T): T = kotlinx.coroutines.runBlocking { block(w) }
}
