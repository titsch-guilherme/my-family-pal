package com.myfamilypal.feature.workouts.sessao

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionScreen
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryScreen
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.runBlocking
import androidx.test.core.app.ApplicationProvider
import androidx.work.Configuration
import androidx.work.WorkManager
import com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/**
 * The guided session with a slow network, or none (first feedback round, stage A: FB-EXE-03, FB-EXE-16, FB-DAD-03,
 * FB-DAD-04 and the workout that did not close): what the person does shows at once and is never lost.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR")
class SessionWithoutNetworkTest {
    @get:Rule
    val compose = createComposeRule()
    private val pullover = 3
    private val w = SessionWorld()

    private fun atPullover() = runBlocking { w.sessions.goTo(w.start(PULL1), pullover) }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C01 Iniciar o próximo dia do plano, sem esperar o histórico`() {
        w.history.gate = CompletableDeferred()
        val h = SessionVmHarness(w)
        h.vm.load(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        assertEquals(PULL1, assertNotNull(h.vm.ui, "the session is on screen before the history").session.workoutId)
        w.history.gate!!.complete(Unit)
        val set = h.session().exercises[pullover].sets[0]
        assertEquals(14.0, set.loadKg, "the last load comes when the history arrives")
        assertNotNull(w.drafts.sessions.values.single().exercises[pullover].last, "and stays in the draft")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C02 Registrar com um toque, sem esperar o histórico`() {
        val h = SessionVmHarness(w)
        h.open(atPullover())
        w.history.gate = CompletableDeferred()
        h.vm.logCurrent()
        assertTrue(h.session().exercises[pullover].sets[0].done, "done on screen")
        assertTrue(w.drafts.sessions.values.single().exercises[pullover].sets[0].done, "and on the device")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C03 Ajustar antes de registrar, a carga chega depois das repetições digitadas`() {
        w.history.gate = CompletableDeferred()
        val h = SessionVmHarness(w)
        h.vm.load(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        h.vm.goTo(pullover)
        h.vm.setReps("7")
        h.vm.goTo(0)
        h.vm.goTo(pullover)
        assertEquals("" to "7", h.vm.ui!!.load to h.vm.ui!!.reps)
        w.history.gate!!.complete(Unit)
        assertEquals("14" to "7", h.vm.ui!!.load to h.vm.ui!!.reps, "the last load comes, what was typed stays")
        h.vm.logCurrent()
        val set = h.session().exercises[pullover].sets[0]
        assertEquals(14.0 to 7, set.loadKg to set.reps)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C07 Corrigir série já registrada, sem esperar o histórico`() {
        val h = SessionVmHarness(w)
        h.open(atPullover())
        h.vm.logCurrent()
        w.history.gate = CompletableDeferred()
        h.vm.openSet(pullover, 0)
        h.vm.editSetFields("30", "12")
        h.vm.saveSet()
        assertEquals(30.0, h.session().exercises[pullover].sets[0].loadKg)
        w.history.gate!!.complete(Unit)
        assertTrue(h.session().exercises[pullover].sets[0].record, "the record shows when the history is known")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C01 App reaberto sem rede mantém os recordes ao registrar`() {
        val s = runBlocking { w.sessions.log(w.sessions.edit(atPullover(), pullover, 0, 12, 30.0), pullover, 0) }
        assertTrue(s.exercises[pullover].sets[0].record)
        val again = SessionWorld(w.store, w.drafts) // the app restarted: no history in memory
        again.history.gate = CompletableDeferred()
        val h = SessionVmHarness(again)
        h.open(s)
        h.vm.logCurrent()
        assertEquals(listOf(true, true), h.session().exercises[pullover].sets.take(2).map { it.done })
        assertTrue(h.session().exercises[pullover].sets[0].record)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C02 Registrar com um toque, dois toques seguidos`() {
        val h = SessionVmHarness(w)
        h.open(atPullover())
        w.history.gate = CompletableDeferred()
        h.vm.logCurrent()
        h.vm.logCurrent()
        assertEquals(2, h.session().exercises[pullover].doneSets, "neither tap undoes the other")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C01 Fim do descanso com o app aberto vibra uma vez`() {
        val h = SessionVmHarness(w)
        h.open(atPullover())
        h.vm.logCurrent()
        w.clock.advance(59)
        h.vm.tick()
        assertEquals(0, w.alerts.finished)
        w.clock.advance(1)
        h.vm.tick()
        h.vm.tick()
        assertEquals(1, w.alerts.finished)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C01 O aparelho vibra no fim do descanso com o app aberto`() {
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val vibrator = shadowOf(ctx.getSystemService(android.os.VibratorManager::class.java).defaultVibrator)
        val alerts = AndroidRestAlerts(ctx)
        alerts.appVisible(false)
        alerts.restFinished()
        assertFalse(vibrator.isVibrating, "out of the app the notification does it")
        alerts.appVisible(true)
        alerts.restFinished()
        assertTrue(vibrator.isVibrating)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C01 Salvar ou descartar tira as notificações do treino`() {
        val ctx = ApplicationProvider.getApplicationContext<android.app.Application>()
        if (!WorkManager.isInitialized()) WorkManager.initialize(ctx, Configuration.Builder().build())
        AndroidRestAlerts.channels(ctx)
        val manager = ctx.getSystemService(android.app.NotificationManager::class.java)
        val s = runBlocking { w.sessions.log(atPullover(), pullover, 0) }
        val o = AndroidRestAlerts.of(s, s.rest)
        manager.notify(AndroidRestAlerts.ONGOING_ID, AndroidRestAlerts.ongoingNotification(ctx, o, w.clock.instant()))
        manager.notify(AndroidRestAlerts.REST_ID, AndroidRestAlerts.restDoneNotification(ctx, o))
        assertEquals(2, shadowOf(manager).size())
        AndroidRestAlerts(ctx).sessionEnded()
        assertEquals(0, shadowOf(manager).size())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C06 Superset criado no treino com a sessão aberta`() {
        val s = atPullover()
        val workout = w.store.workouts.getValue(PULL1)
        w.store.workouts[PULL1] = workout.copy(exercises = workout.exercises.mapIndexed { i, e -> if (i == pullover || i == pullover + 1) e.copy(supersetGroup = 9) else e })
        val h = SessionVmHarness(w)
        h.vm.load(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        assertEquals(listOf(9, 9), h.session().exercises.slice(pullover..pullover + 1).map { it.item.supersetGroup })
        assertEquals(s.lastActivityAt, h.session().lastActivityAt, "following the workout is not activity of the person")
        h.vm.logCurrent()
        assertEquals(pullover + 1, h.session().current, "goes to the other exercise of the superset")
        assertNull(h.session().rest)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C01 App fechado e reaberto sem rede`() {
        val s = runBlocking { w.logAll(atPullover(), pullover) }
        w.members.offline = true
        val h = SessionVmHarness(w)
        h.vm.load(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        assertEquals(s.id, assertNotNull(h.vm.ui, "the session opens from the device").session.id)
        val summary = summaryVm(w)
        summary.load(MfpRoute.WorkoutSummary(s.id))
        assertTrue(assertNotNull(summary.ui, "and so does the summary").summary.canSave)
        w.archive.online = false
        summary.closeDialog()
        summary.save()
        assertFalse(summary.ui!!.saved!!.synced, "saved on the device")
        assertNull(runBlocking { w.drafts.get(GUILHERME) }, "the workout closed")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C01 Falha ao iniciar mostra o erro e tenta de novo`() {
        w.members.offline = true
        val h = SessionVmHarness(w)
        h.vm.load(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        compose.setContent { MfpTheme { WorkoutSessionScreen(h.vm) } }
        compose.onNodeWithText("Não foi possível carregar. Tente de novo em instantes.").assertIsDisplayed()
        w.members.offline = false
        compose.onNodeWithText("Tentar de novo").performClick()
        compose.waitForIdle()
        assertEquals(PULL1, assertNotNull(h.vm.ui).session.workoutId)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - o treino diz que falta conexão e começa sozinho (DIV-2768)`() {
        w.members.offline = true
        var online by mutableStateOf(false)
        val h = SessionVmHarness(w)
        h.vm.load(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        compose.setContent { CompositionLocalProvider(LocalMfpOnline provides online) { MfpTheme { WorkoutSessionScreen(h.vm) } } }
        compose.onNodeWithText("Sem conexão. Tente quando estiver online").assertIsDisplayed()
        w.members.offline = false
        online = true
        compose.waitForIdle()
        assertEquals(PULL1, assertNotNull(h.vm.ui).session.workoutId)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C01 Salvar recusado pelo serviço avisa e mantém a sessão`() {
        val s = runBlocking { w.logAll(w.start(PULL1), 0) }
        w.service.refusal = MfpError.Validation(code = "invalid")
        val vm = summaryVm(w)
        vm.open(s)
        compose.setContent { MfpTheme { WorkoutSummaryScreen(vm) } }
        compose.onNodeWithText("Salvar treino").performClick()
        compose.onNodeWithText("Salvar assim").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Não foi possível carregar. Tente de novo em instantes.").assertIsDisplayed()
        assertFalse(vm.ui!!.busy)
        assertNotNull(runBlocking { w.drafts.get(GUILHERME) }, "nothing is lost")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C01 Salvar fecha o treino mesmo se a pessoa sai da tela`() {
        val s = runBlocking { w.logAll(w.start(PULL1), 0) }
        w.service.gate = CompletableDeferred()
        val vm = summaryVm(w)
        vm.open(s)
        vm.closeDialog()
        vm.save()
        vm.leave()
        w.service.gate!!.complete(Unit)
        assertEquals(1, w.archive.saved.size)
        assertNull(runBlocking { w.drafts.get(GUILHERME) }, "what the service has is no longer open on the device")
        assertEquals(1, w.alerts.ended, "and its notifications end")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C01 Treino salvo não volta a ficar em andamento`() {
        val s = runBlocking { w.logAll(w.start(PULL1), 0) }
        runBlocking {
            w.sessions.save(s).ok()
            w.sessions.skipRest(s) // a notification action or a tick that was already on its way
        }
        assertNull(runBlocking { w.drafts.get(GUILHERME) })
    }
}

/** The screen goes away: its scope is cancelled. */
private fun androidx.lifecycle.ViewModel.leave() = androidx.lifecycle.ViewModelStore().apply { put("vm", this@leave) }.clear()
