package com.myfamilypal.feature.workouts.sessao

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsOff
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isToggleable
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.session.SavedSummaryScreen
import com.myfamilypal.feature.workouts.adapters.inbound.session.SavedSummaryViewModel
import com.myfamilypal.feature.workouts.application.session.SavedSessionUseCases
import com.myfamilypal.feature.workouts.domain.session.SavedSession
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.WorkoutTake
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.fake.FakeSavedSessions
import java.util.Locale
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** RF-SAU-EXECUCAO-017 Atualizar o treino pelo resumo de um treino já salvo, mocked layer: the screen over the in-memory service. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h3000dp")
class RfSauExecucao017Test {
    @get:Rule val compose = createComposeRule()
    private val w = SessionWorld()
    private val service = FakeSavedSessions(w.store)
    private var backs = 0

    /** Opens the summary of a session the service has; [change] is what the scenario has of its own. */
    private fun open(session: SavedSession = runBlocking { w.savedPull() }) {
        service.saved[session.id] = session
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        val vm = SavedSummaryViewModel(SavedSessionUseCases(service, w.members, w.clock))
        vm.load(MfpRoute.SavedWorkoutSummary(session.id))
        val navigator = object : MfpNavigator {
            override fun navigate(route: MfpRoute) = Unit
            override fun back() { backs++ }
        }
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { Surface(Modifier.fillMaxSize()) { SavedSummaryScreen(vm) } } } }
        compose.waitForIdle()
    }

    private fun sees(vararg t: String) = t.forEach { compose.onNodeWithText(it, useUnmergedTree = true).assertIsDisplayed() }
    private fun doesNotSee(vararg t: String) = t.forEach { compose.onAllNodesWithText(it, substring = true, useUnmergedTree = true).assertCountEquals(0) }
    private fun option(t: String) = compose.onNode(isToggleable() and hasText(t, substring = true))
    private fun button(t: String) = compose.onNode(hasText(t) and hasClickAction())
    private fun tap(t: String) { button(t).performClick(); compose.waitForIdle() }
    private fun check(t: String) { option(t).performScrollTo().performClick(); compose.waitForIdle() }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C01 Abrir o resumo do treino salvo`() {
        open()
        sees("Treino concluído", "Mandou bem, Guilherme. Você bateu 1 recorde hoje.", "Duração", "58 min", "Volume", "Séries", "Músculos trabalhados", "2 exercícios")
        sees("Remada baixa no cabo", "Troca só de hoje: no treino é “Remada curvada com barra”", "Recorde")
        // Only for reading: neither saved, discarded nor corrected here.
        doesNotSee("Salvar treino", "Antes de salvar", "Nota do treino")
        compose.onAllNodesWithContentDescription("Descartar treino").assertCountEquals(0)
        compose.onNodeWithContentDescription("Voltar").performClick()
        assertEquals(1, backs, "back to the conversation")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017, RF-SAU-EXECUCAO-006) EXECUCAO-017 C01 e EXECUCAO-006 C02 a nota geral aparece so para leitura`() {
        open(runBlocking { w.savedPull() }.copy(note = "Dormi mal, o ombro incomodou na remada."))
        compose.onNodeWithText("Nota do treino").performScrollTo().assertIsDisplayed()
        sees("Dormi mal, o ombro incomodou na remada.")
        compose.onAllNodes(hasSetTextAction()).assertCountEquals(0)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C02 Levar as mudancas para o treino`() {
        open()
        compose.onNodeWithText("Remada curvada com barra vira Remada baixa no cabo em “Puxar 1”", substring = true, useUnmergedTree = true).assertIsDisplayed()
        check(UPDATE)
        tap("Atualizar treino")
        assertEquals(listOf("s-9" to WorkoutTake(updateWorkout = true)), service.taken.toList())
        sees("Treino atualizado.")
        // The options are gone, and the workout now has today's exercise.
        doesNotSee("Levar para o treino", "Atualizar treino", "Troca só de hoje")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C02 sem conexao as opcoes continuam, para tentar de novo`() {
        open()
        check(UPDATE)
        service.online = false
        tap("Atualizar treino")
        sees("Não foi possível carregar. Tente de novo em instantes.", "Levar para o treino")
        service.online = true
        button("Atualizar treino").assertIsEnabled()
        tap("Atualizar treino")
        assertEquals(1, service.taken.size)
    }

    /** The notice of a refused take, with the action still there. */
    private fun noticeStaysAboveTheAction() {
        open()
        check(UPDATE)
        service.online = false
        tap("Atualizar treino")
        val notice = compose.onNodeWithText("Não foi possível carregar", substring = true, useUnmergedTree = true).getUnclippedBoundsInRoot()
        val action = button("Atualizar treino").getUnclippedBoundsInRoot()
        assertTrue(notice.bottom < action.top, "the notice ends at ${notice.bottom}, the action starts at ${action.top}")
    }

    @Test
    fun `DIV-2736 the notice of the saved summary stays above the action`() = noticeStaysAboveTheAction()

    @Test
    @Config(qualifiers = "pt-rBR-w320dp-h844dp", fontScale = 2f)
    fun `DIV-2736 with the 200 percent font the notice of the saved summary stays above the action`() = noticeStaysAboveTheAction()

    @Test
    fun `(RF-SAU-EXECUCAO-017) C03 Usar as cargas de hoje`() {
        open()
        check(LOADS)
        tap("Atualizar treino")
        assertEquals(listOf("s-9" to WorkoutTake(useTodayLoads = true)), service.taken.toList())
        // The exercise of today did not go to the workout.
        compose.onNodeWithText("Troca só de hoje", substring = true, useUnmergedTree = true).assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C04 Nenhuma opcao marcada`() {
        open()
        option(UPDATE).assertIsOff()
        option(LOADS).assertIsOff()
        button("Atualizar treino").assertIsNotEnabled()
        check(UPDATE)
        button("Atualizar treino").assertIsEnabled()
        check(UPDATE)
        button("Atualizar treino").assertIsNotEnabled()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C05 Nada a levar`() {
        open(runBlocking { w.savedPull() }.copy(changes = null, loadsDiffer = false))
        sees("Treino concluído")
        doesNotSee("Levar para o treino", "Atualizar treino")
        compose.onAllNodes(isToggleable()).assertCountEquals(0)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C05 Nada a levar - so as cargas mudaram`() {
        open(runBlocking { w.savedPull() }.copy(changes = SessionChanges(emptyList(), emptyList(), emptyList(), regrouped = false, other = false)))
        doesNotSee(UPDATE)
        option(LOADS).assertIsOff()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C09 Linhas do que muda no treino salvo`() {
        open(runBlocking { w.savedPull() }.copy(changes = SessionChanges(
            emptyList(), emptyList(), emptyList(), regrouped = true, other = true, added = listOf("Prancha"),
            sets = listOf(SessionChanges.Sets("Pullover com halter", 5)), undone = listOf(listOf("Rosca direta", "Rosca martelo")), reordered = true,
        )))
        option(UPDATE).assertIsOff()
        val lines = listOf("Prancha entra em “Puxar 1”", "Pullover com halter · 5 séries", "Superset desfeito · Rosca direta e Rosca martelo", "Nova ordem dos exercícios")
        // One line for each, in the order of RN-SAU-EXECUCAO-006.
        compose.onNodeWithText(lines.joinToString("\n"), useUnmergedTree = true).assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C06 O treino mudou depois`() {
        service.changedLater += "s-9"
        open()
        check(UPDATE)
        tap("Atualizar treino")
        sees("O treino mudou depois que esta sessão começou. Nada foi atualizado.")
        assertTrue(service.taken.isEmpty())
        doesNotSee("Levar para o treino")
        compose.onNodeWithText("Troca só de hoje", substring = true, useUnmergedTree = true).assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C07 Treino livre`() {
        open(runBlocking { w.savedFree() })
        button("Salvar treino novo").assertIsNotEnabled()
        check("Salvar como treino novo")
        compose.onNodeWithContentDescription("Nome do treino").performTextReplacement(" ")
        compose.waitForIdle()
        sees("Digite um nome de 1 a 60 caracteres.")
        button("Salvar treino novo").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Nome do treino").performTextReplacement("Peito rápido")
        compose.waitForIdle()
        tap("Salvar treino novo")
        assertEquals(listOf("s-9" to WorkoutTake(saveAsNewWorkoutName = "Peito rápido")), service.taken.toList())
        assertEquals(1, w.store.workouts.values.count { it.memberId == GUILHERME && it.name == "Peito rápido" })
        doesNotSee("Salvar treino novo", "Levar para o treino")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-017) C08 Resumo de um dependente`() {
        open(runBlocking { w.savedPull() }.copy(memberId = THEO, workoutName = "Corpo todo A"))
        // Whoever leads the workout reads it.
        sees("Mandou bem, Guilherme. Você bateu 1 recorde hoje.")
        compose.onNodeWithText("Corpo todo A · ", substring = true, useUnmergedTree = true).assertExists()
        check(UPDATE)
        tap("Atualizar treino")
        assertEquals("s-9", service.taken.single().first)
    }

    @Test
    fun `sem o resumo a tela oferece tentar de novo`() {
        service.online = false
        open()
        sees("Tentar de novo")
        service.online = true
        tap("Tentar de novo")
        sees("Treino concluído")
    }

    private companion object {
        const val UPDATE = "Atualizar o treino com essas mudanças"
        const val LOADS = "Usar as cargas de hoje como alvo"
    }
}

/** "Puxar 1" as saved: the row swapped today, and a record on the pull-up. */
suspend fun SessionWorld.savedPull(): SavedSession {
    var s = start()
    clock.advance(58 * 60)
    s = sessions.swap(s, 1, store.exercise("seated-cable-row")!!)
    s = sessions.log(sessions.edit(s, 0, 0, 6, null), 0, 0)
    s = sessions.log(sessions.edit(s, 1, 0, 10, 50.0), 1, 0)
    s = s.copy(exercises = s.exercises.mapIndexed { i, e -> e.copy(sets = e.sets.mapIndexed { j, set -> set.copy(record = i == 0 && j == 0) }) })
    return FakeSavedSessions.of(s, clock.instant()).copy(id = "s-9")
}

/** A free workout as saved. */
suspend fun SessionWorld.savedFree(): SavedSession {
    var s = start(workoutId = null)
    clock.advance(24 * 60)
    sessions.addAfter(s, 0, store.exercise("incline-dumbbell-press")!!)
    s = sessions.session(s.id)!!
    s = sessions.log(sessions.edit(s, 0, 0, 10, 20.0), 0, 0)
    return FakeSavedSessions.of(s, clock.instant()).copy(id = "s-9")
}
