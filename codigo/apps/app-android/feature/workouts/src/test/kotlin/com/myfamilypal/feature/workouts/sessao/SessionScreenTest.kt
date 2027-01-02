package com.myfamilypal.feature.workouts.sessao

import androidx.compose.ui.semantics.Role
import com.myfamilypal.feature.workouts.domain.ExerciseVideo
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.click
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipeRight
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.domain.ExerciseSearch
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import java.time.LocalDate
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * ExecucaoTreino, mocked layer (DEC-261): each scenario of the guided session on the drawn screen, over the in-memory
 * store, on a phone. The rules alone are in the tests of each requirement.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class SessionScreenTest {
    @get:Rule val compose = createComposeRule()
    private val x by lazy { SessionScreens(compose) }
    private val pullover = 3
    private val name = "Pullover com halter"

    private fun atPullover(): WorkoutSession = x.prepare { sessions.goTo(start(PULL1), pullover) }
    private fun set(i: Int, exercise: Int = pullover) = x.current.exercises[exercise].sets[i]
    private fun openedPullover() = x.session(atPullover())

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-001

    @Test
    fun `(RF-SAU-EXECUCAO-001) C01 Iniciar o próximo dia do plano`() {
        x.route(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        x.sees("Puxar 1", "Exercício 1 de 7", "Barra fixa")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C02 Iniciar outro treino`() {
        x.route(MfpRoute.WorkoutSession(workoutId = LEGS1, memberId = GUILHERME))
        x.sees("Pernas 1")
        assertEquals(LEGS1, x.current.workoutId)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C03 Treino livre`() {
        x.route(MfpRoute.WorkoutSession(memberId = GUILHERME, free = true))
        x.sees("Treino livre · nenhum exercício ainda")
        x.tap("Adicionar exercício")
        assertNotNull(x.vm.ui!!.overlay, "the first step opens the library")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C04 Já há uma sessão em andamento`() {
        val open = atPullover()
        x.route(MfpRoute.WorkoutSession(workoutId = LEGS1, memberId = GUILHERME, exercise = 0))
        x.tap("Iniciar treino")
        x.sees("Você já tem um treino em andamento", "Descartar e começar outra")
        x.tap("Continuar a sessão")
        assertEquals(open.id, x.current.id)
        x.sees(name)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C05 Abrir o treino sem iniciar`() {
        x.route(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME, exercise = pullover))
        x.sees(name, "7 exercícios · 21 séries", "Iniciar treino")
        x.doesNotSee("de treino", "Registrar série", "Pular exercício")
        assertTrue(x.w.drafts.sessions.isEmpty(), "nothing started, nothing kept")
        x.tapLabel("Próximo exercício")
        x.sees("Exercício 5 de 7")
        x.tap("Iniciar treino")
        x.sees("0:00 de treino", "Exercício 1 de 7")
        assertEquals(1, x.w.drafts.sessions.size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001)(RNF-USAB-006) the shortcuts of the exercise are said as buttons, with nothing to mark`() {
        openedPullover()
        for (shortcut in listOf("Descanso", "Histórico", "Nota", "Pular exercício")) {
            compose.onNode(hasText(shortcut, substring = true) and hasClickAction() and SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Button))
                .assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.ToggleableState))
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C06 Tocar num exercício com o treino em andamento`() {
        val open = x.prepare { start(PULL1) }
        x.route(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME, exercise = pullover))
        assertEquals(open.id to pullover, x.current.id to x.current.current)
        x.sees(name, "Registrar série")
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-002

    @Test
    fun `(RF-SAU-EXECUCAO-002) C01 Valores sugeridos`() {
        openedPullover()
        x.label("Carga da série 1").assertTextEquals("14")
        x.label("Repetições da série 1").assertTextEquals("12")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C02 Registrar com um toque`() {
        openedPullover()
        x.tap("Registrar série")
        assertTrue(set(0).done)
        x.label("Carga da série 2").assertTextEquals("14")
        x.sees("Pular descanso")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C03 Ajustar antes de registrar`() {
        openedPullover()
        x.type("Repetições da série 1", "10")
        x.tap("Registrar série")
        assertEquals(10, set(0).reps)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C04 Registrar pela tecla de envio do teclado`() {
        openedPullover()
        x.type("Repetições da série 1", "10")
        x.label("Repetições da série 1").performImeAction()
        compose.waitForIdle()
        assertEquals(Triple(true, 14.0, 10), set(0).let { Triple(it.done, it.loadKg, it.reps) })
        x.sees("Pular descanso")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C05 Registrar pelo check da linha`() {
        openedPullover()
        x.tapLabel("Registrar série 1")
        assertTrue(set(0).done)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C06 Peso corporal`() {
        x.session(x.prepare { start(PULL1) })
        x.sees("Barra fixa")
        x.noLabel("Carga da série 1")
        x.label("Repetições da série 1").assertTextEquals("6")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C07 Corrigir série já registrada`() {
        x.session(x.prepare { sessions.skipRest(sessions.log(sessions.goTo(start(PULL1), pullover), pullover, 0)) })
        compose.runOnIdle { x.vm.openSet(pullover, 0) }
        x.sees("$name · Série 1")
        compose.runOnIdle { x.vm.editSetFields("30", "12"); x.vm.saveSet() }
        compose.waitForIdle()
        assertEquals(30.0, set(0).loadKg)
        x.sees("30", "Recorde")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C08 Registrar ao fechar o teclado`() {
        openedPullover()
        x.type("Repetições da série 1", "10")
        x.keyboard(open = true)
        assertFalse(set(0).done, "still typing")
        x.keyboard(open = false)
        assertEquals(Triple(true, 14.0, 10), set(0).let { Triple(it.done, it.loadKg, it.reps) })
        x.sees("Pular descanso")
        assertEquals(1, x.current.exercises[pullover].doneSets, "only that set")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C08 Registrar ao fechar o teclado, sem ter digitado não registra`() {
        openedPullover()
        x.label("Repetições da série 1").performClick()
        x.keyboard(open = true)
        x.keyboard(open = false)
        assertFalse(set(0).done)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C08 Registrar ao fechar o teclado, ir a outro app não registra e o digitado fica`() {
        openedPullover()
        x.type("Repetições da série 1", "10")
        x.keyboard(open = true)
        x.inFront(false)
        x.keyboard(open = false)
        x.inFront(true)
        assertFalse(set(0).done, "only went away")
        x.label("Repetições da série 1").assertTextEquals("10")
        x.keyboard(open = true)
        x.keyboard(open = false)
        assertTrue(set(0).done, "closed by the person")
        assertEquals(10, set(0).reps)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C08 Registrar ao fechar o teclado, o teclado que some com a janela não registra`() {
        openedPullover()
        x.type("Repetições da série 1", "10")
        x.keyboard(open = true)
        x.leavesWithKeyboardOpen()
        x.inFront(true)
        assertFalse(set(0).done)
        x.label("Repetições da série 1").assertTextEquals("10")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C08 Registrar ao fechar o teclado, o teclado que sumiu com o app parado não registra`() {
        openedPullover()
        x.type("Repetições da série 1", "10")
        x.keyboard(open = true)
        x.inFront(false)
        x.backWithKeyboardGone()
        assertFalse(set(0).done)
        x.label("Repetições da série 1").assertTextEquals("10")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C08 Registrar ao fechar o teclado, o aviso atrasado na volta ao app não registra`() {
        openedPullover()
        x.type("Repetições da série 1", "10")
        x.keyboard(open = true)
        x.inFront(false)
        x.backBeforeKeyboardIsToldGone()
        assertFalse(set(0).done)
        x.label("Repetições da série 1").assertTextEquals("10")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C08 Registrar ao fechar o teclado, que continuou aberto na volta ao app`() {
        openedPullover()
        x.type("Repetições da série 1", "10")
        x.keyboard(open = true)
        x.inFront(false)
        x.inFront(true)
        assertFalse(set(0).done, "still typing")
        x.keyboard(open = false)
        assertTrue(set(0).done, "closed by the person")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C09 Fechar o teclado com campo vazio`() {
        openedPullover()
        x.type("Carga da série 1", "")
        x.keyboard(open = true)
        x.keyboard(open = false)
        assertFalse(set(0).done)
        assertNull(x.current.rest)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C10 Carga da série anterior`() {
        x.w.store.history.remove(GUILHERME to PULLOVER)
        openedPullover()
        x.label("Carga da série 1").assertTextEquals("")
        x.type("Carga da série 1", "20")
        x.tap("Registrar série")
        x.label("Carga da série 2").assertTextEquals("20")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-002) C11 Carga com duas casas decimais`() {
        openedPullover()
        x.type("Carga da série 1", "23,75")
        x.tap("Registrar série")
        assertEquals(23.75, set(0).loadKg)
        x.sees("23,75")
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-003

    @Test
    fun `(RF-SAU-EXECUCAO-003) C01 Acrescentar série`() {
        openedPullover()
        x.tap("Adicionar série")
        assertEquals(4, x.current.exercises[pullover].sets.size)
        assertEquals(14.0 to 12, set(3).loadKg to set(3).reps)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-003) C01 Acrescentar série, com todas feitas o foco vai para a carga da nova`() {
        x.session(x.prepare { sessions.goTo(logAll(start(PULL1), pullover), pullover) })
        x.tap("Adicionar série")
        x.label("Carga da série 4").assertIsFocused()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-003) C02 Remover série`() {
        openedPullover()
        x.tap("Remover série")
        assertEquals(2, x.current.exercises[pullover].sets.size)
        x.sees("Série 3 removida.")
        x.tap("Desfazer")
        assertEquals(3, x.current.exercises[pullover].sets.size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-003) C02 Remover série, só as que faltam fazer`() {
        x.session(x.prepare { sessions.goTo(logAll(start(PULL1), pullover), pullover) })
        x.doesNotSee("Remover série")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-003) C03 O treino não muda sozinho`() {
        openedPullover()
        x.tap("Adicionar série")
        assertEquals(3, x.w.store.workouts.getValue(PULL1).exercises[pullover].sets.size)
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-004

    @Test
    fun `(RF-SAU-EXECUCAO-004) C01 Descanso automático`() {
        openedPullover()
        x.tap("Registrar série")
        x.sees("DESCANSO", "01:00", "Depois: série 2 · 14 kg × 12")
        x.advance(2)
        x.sees("00:58")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C02 Ajustar e pular`() {
        openedPullover()
        x.tap("Registrar série")
        x.tapLabel("Mais 15 segundos")
        x.sees("01:15")
        x.tapLabel("Menos 15 segundos")
        x.sees("01:00")
        x.tap("Pular descanso")
        assertNull(x.current.rest)
        x.sees("Registrar série")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C06 Superset`() {
        val curl = 5
        x.session(x.prepare { sessions.goTo(start(PULL1), curl) })
        x.seesPart("Superset · 1 de 2: Rosca direta")
        x.tap("Registrar série")
        x.sees("Tríceps corda")
        assertNull(x.current.rest, "no rest between the two")
        x.tap("Registrar série")
        x.sees("02:30")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C07 Som nos últimos 3 segundos`() {
        openedPullover()
        x.tap("Registrar série")
        x.advance(56)
        assertEquals(0, x.w.alerts.countdowns)
        x.advance(1)
        assertEquals(1, x.w.alerts.countdowns)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C08 Movimento reduzido`() {
        openedPullover()
        x.tap("Registrar série")
        x.advance(60)
        x.sees("DESCANSO ACABOU")
        compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, androidx.compose.ui.semantics.LiveRegionMode.Assertive)).assertExists()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C09 Pausar o descanso`() {
        openedPullover()
        x.tap("Registrar série")
        x.advance(20)
        x.tap("Pausar")
        x.advance(120)
        x.sees("DESCANSO EM PAUSA", "00:40", "2:20 de treino")
        assertEquals(0 to 0, x.w.alerts.countdowns to x.w.alerts.finished, "no sound, no notice")
        x.tap("Retomar")
        x.advance(10)
        x.sees("00:30")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C10 Guardar o novo descanso`() {
        openedPullover()
        x.tap("Registrar série")
        x.tapLabel("Mais 15 segundos")
        x.tap("Usar 1:15 sempre")
        x.sees("Descanso 1:15")
        x.doesNotSee("Usar 1:15 sempre")
        x.tap("Pular descanso")
        x.tap("Registrar série")
        x.sees("01:15")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C12 Som desligado`() {
        openedPullover()
        x.tapLabel("Mais ações do exercício")
        x.tap("Som do fim do descanso: ligado")
        x.sees("Som do fim do descanso: desligado")
        assertFalse(x.w.alerts.soundPreference)
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-005

    @Test
    fun `(RF-SAU-EXECUCAO-005) C01 Ir para outro exercício`() {
        x.session(x.prepare { sessions.skipRest(sessions.log(sessions.goTo(start(PULL1), pullover), pullover, 0)) })
        x.tapLabel("Exercício 5 de 7: Puxada na polia")
        x.sees("Puxada na polia")
        assertEquals(1, x.current.exercises[pullover].doneSets, "what was done stays")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C02 Trocar na hora`() {
        x.session(x.prepare { sessions.goTo(start(PULL1), 1) })
        x.tapLabel("Mais ações do exercício")
        x.tap("Trocar só hoje")
        x.sees("Trocar Remada curvada com barra")
        val first = x.vm.ui!!.let { ui ->
            val all = ui.catalog!!.exercises
            ExerciseSearch.swapSuggestions(all, all.first { it.id == "barbell-bent-over-row" }, ui.session.exercises.map { it.item.exerciseId }.toSet()).first().name
        }
        x.tap(first)
        assertEquals(first, x.current.exercises[1].item.name)
        assertEquals("barbell-bent-over-row", x.w.store.workouts.getValue(PULL1).exercises[1].exerciseId)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 Trocar com séries já feitas`() {
        x.session(x.prepare { sessions.log(sessions.goTo(start(PULL1), 1), 1, 0) })
        x.tapLabel("Mais ações do exercício")
        x.tap("Trocar só hoje")
        val plank = x.w.store.exercise("plank")!!
        compose.runOnIdle { x.vm.pick(plank) }
        compose.waitForIdle()
        x.sees(plank.name)
        val (old, new) = x.current.exercises.slice(1..2)
        assertEquals("barbell-bent-over-row" to 1, old.item.exerciseId to old.doneSets)
        assertEquals("plank" to 2, new.item.exerciseId to new.sets.size)
        x.sees("Exercício 3 de ${x.current.exercises.size}")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C12 Exercício trocado que ficou na sessão`() {
        val plank = x.w.store.exercise("plank")!!
        x.session(x.prepare { sessions.goTo(sessions.swap(sessions.log(sessions.toggleSuperset(sessions.goTo(start(PULL1), 1), 1), 1, 0), 1, plank), 1) })
        x.sees("Exercício 2 de ${x.current.exercises.size}")
        listOf("Adicionar série", "Pular exercício").forEach { compose.onAllNodesWithText(it).assertCountEquals(0) }
        compose.onNodeWithContentDescription("Trocar").assertIsNotEnabled()
        x.tapLabel("Mais ações do exercício")
        x.sees("Adicionar exercício depois deste")
        listOf("Trocar só hoje", "Desfazer superset").forEach { compose.onAllNodesWithText(it).assertCountEquals(0) }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C11 a folha de troca oferece de novo o exercício trocado`() {
        val row = x.w.store.exercise("barbell-bent-over-row")!!
        x.session(x.prepare { sessions.swap(sessions.log(sessions.goTo(start(PULL1), 1), 1, 0), 1, x.w.store.exercise("one-arm-dumbbell-row")!!) })
        x.tapLabel("Mais ações do exercício")
        x.tap("Trocar só hoje")
        x.tap("Buscar outro exercício")
        compose.runOnIdle { x.vm.search("remada curvada") }
        compose.waitForIdle()
        x.tap(row.name)
        assertEquals(row.id to 1, x.current.exercises[1].let { it.item.exerciseId to it.doneSets })
        assertEquals(1, x.current.exercises.count { it.item.exerciseId == row.id })
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C14 Busca sem resultado durante o treino`() {
        openedPullover()
        val before = x.current.exercises
        fun none(times: Int) = compose.onAllNodesWithText("Nenhum exercício com esse nome").assertCountEquals(times)
        fun search(text: String) { compose.runOnIdle { x.vm.search(text) }; compose.waitForIdle() }
        for (open in listOf({ x.tap("Trocar só hoje"); none(0); x.tap("Buscar outro exercício") }, { x.tap("Adicionar exercício depois deste") })) {
            x.tapLabel("Mais ações do exercício")
            open()
            none(0)
            search("trampolim")
            none(1)
            compose.onAllNodesWithText("Criar exercício", substring = true).assertCountEquals(0)
            search("supino")
            none(0)
            compose.runOnIdle { x.vm.close() }
            compose.waitForIdle()
        }
        assertEquals(before, x.current.exercises)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C14 uma leitura que falhou não diz que o exercício não existe`() {
        x.w.history.catalogFails = true
        openedPullover()
        x.tapLabel("Mais ações do exercício")
        x.tap("Adicionar exercício depois deste")
        compose.runOnIdle { x.vm.search("trampolim") }
        compose.waitForIdle()
        compose.onAllNodesWithText("Nenhum exercício com esse nome").assertCountEquals(0)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C15 Buscar um exercício que já está no treino`() {
        openedPullover()
        val before = x.current.exercises
        val row = x.w.store.exercise("one-arm-dumbbell-row")!!.name
        val pullover = x.w.store.exercise(PULLOVER)!!.name
        assertTrue(before.any { it.item.name == row })
        fun search(text: String) { compose.runOnIdle { x.vm.search(text) }; compose.waitForIdle() }
        fun isThere(name: String) = compose.onNode(hasText(name) and hasText("Já está no treino")).assertIsNotEnabled().assert(!hasClickAction()).performTouchInput { click() }
        for (open in listOf({ x.tap("Trocar só hoje"); x.tap("Buscar outro exercício") }, { x.tap("Adicionar exercício depois deste") })) {
            x.tapLabel("Mais ações do exercício")
            open()
            // Without a name typed, the workout's own exercises are left out.
            compose.onAllNodesWithText("Já está no treino").assertCountEquals(0)
            search("remada unilateral")
            isThere(row)
            compose.onAllNodesWithText("Nenhum exercício com esse nome").assertCountEquals(0)
            // The exercise of the screen is in the workout too, and the ones that are not go on being offered.
            search("pullover")
            isThere(pullover)
            assertTrue(compose.onAllNodes(hasText("pullover", substring = true, ignoreCase = true) and hasClickAction() and !hasText("Já está no treino")).fetchSemanticsNodes().isNotEmpty())
            compose.waitForIdle()
            assertEquals(before, x.current.exercises)
            compose.runOnIdle { x.vm.close() }
            compose.waitForIdle()
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C03 Adicionar exercício na hora`() {
        openedPullover()
        x.tapLabel("Mais ações do exercício")
        x.tap("Adicionar exercício depois deste")
        compose.runOnIdle { x.vm.search("encolhimento") }
        compose.waitForIdle()
        val added = x.w.store.exercise("dumbbell-shrug")
        assertNotNull(added)
        x.tap(added.name)
        assertEquals(added.name to 3, x.current.exercises[4].let { it.item.name to it.sets.size })
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C04 Pular exercício`() {
        x.session(x.prepare { sessions.goTo(start(PULL1), 4) })
        x.tap("Pular exercício")
        x.sees("Rosca direta", "Exercício 6 de 7 · Pulado: Puxada na polia")
        x.label("Exercício 5 de 7: Puxada na polia (pulado)").assertExists()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C05 Deslizar entre exercícios`() {
        openedPullover()
        compose.onRoot().performTouchInput { swipeLeft() }
        compose.waitForIdle()
        x.sees("Exercício 5 de 7")
        compose.onRoot().performTouchInput { swipeRight() }
        compose.waitForIdle()
        x.sees("Exercício 4 de 7")
        x.tapLabel("Próximo exercício")
        x.sees("Exercício 5 de 7")
        x.tapLabel("Exercício anterior")
        x.sees("Exercício 4 de 7")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C06 Exercício com registro e não concluído`() {
        x.session(x.prepare { sessions.goTo(sessions.skipRest(sessions.log(sessions.goTo(start(PULL1), pullover), pullover, 0)), 4) })
        x.label("Exercício 4 de 7: $name (1 de 3 séries feitas)").assertExists()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C07 Mudar o superset na sessão`() {
        openedPullover()
        x.tapLabel("Mais ações do exercício")
        x.tap("Fazer em superset com o próximo")
        x.seesPart("Superset · 1 de 2: $name")
        x.tap("Registrar série")
        assertEquals(4 to null, x.current.current to x.current.rest, "the rest comes after the second")
        x.tapLabel("Mais ações do exercício")
        x.tap("Desfazer superset")
        x.doesNotSee("Superset · ")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C08 Ver o detalhe do exercício`() {
        openedPullover()
        x.tap("Registrar série")
        x.tap(name)
        assertEquals(MfpRoute.ExerciseDetail(x.current.exercises[pullover].item.exerciseId, GUILHERME), x.navigated.single())
        assertNotNull(x.current.rest, "the clocks go on")
        assertEquals(1, x.current.exercises[pullover].pendingSet, "\"voltar\" falls on the same set")
        x.followToDetail()
        x.doesNotSee("Adicionar ao treino")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-007) C06 Na execução`() {
        x.w.store.videos[PULLOVER] = ExerciseVideo("https://youtu.be/abc123XYZ_0", GUILHERME, LocalDate.of(2026, 12, 7))
        openedPullover()
        x.tap("Registrar série")
        x.tap(name)
        x.followToDetail()
        x.sees("Vídeo da família", "Ver vídeo")
        assertNotNull(x.current.rest, "the clocks go on")
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-006

    @Test
    fun `(RF-SAU-EXECUCAO-006) C01 Nota do exercício`() {
        openedPullover()
        x.sees("Nota da última vez: banco no furo 3; segurar 1 s embaixo.")
        x.tap("Nota")
        compose.runOnIdle { x.vm.editNote("banco no furo 4"); x.vm.saveNote() }
        compose.waitForIdle()
        x.sees("nota: banco no furo 4")
    }

    // ------------------------------------------------------------------------------- RF-SAU-EXECUCAO-009, -010

    @Test
    fun `(RF-SAU-EXECUCAO-009) C01 App fechado`() {
        x.prepare { sessions.skipRest(sessions.log(sessions.goTo(start(PULL1), pullover), pullover, 0)) }
        x.route(MfpRoute.WorkoutSession())
        x.sees(name)
        x.label("Carga da série 2").assertTextEquals("14")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C03 Sessão esquecida`() {
        val s = x.prepare { logAll(start(PULL1), 0) }
        x.w.clock.advance(7 * 3600)
        x.route(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        x.sees("Você deixou um treino aberto")
        x.tap("Concluir com o que foi registrado")
        assertEquals(MfpRoute.WorkoutSummary(s.id), x.replaced.single())
        assertEquals(s.lastActivityAt, x.current.lastActivityAt, "the hours forgotten are not workout")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-010) C01 Responsável conduz`() {
        x.session(x.prepare { start("w-theo-a", THEO) })
        x.seesPart("Treino do Theo")
        x.doesNotSee("Sugestão:")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-010) C02 Dependente com conta`() {
        x.w.store.viewerId = THEO
        x.session(x.prepare { start("w-theo-a", THEO) })
        x.sees("Corpo todo A")
        x.doesNotSee("Treino do Theo")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-010) C03 Sessões simultâneas na família`() {
        val mine = atPullover()
        x.prepare { start("w-theo-a", THEO) }
        x.route(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        x.sees(name)
        assertEquals(mine.id, x.current.id)
    }

    // ------------------------------------------------------------------------------- RF-SAU-EXECUCAO-011, -012

    @Test
    fun `(RF-SAU-EXECUCAO-011) C01 Pausar o treino`() {
        openedPullover()
        x.advance(1914)
        x.tap("Registrar série")
        x.advance(20)
        x.tap("32:14 de treino")
        x.advance(600)
        x.sees("Em pausa · 32:14", "DESCANSO EM PAUSA", "00:40", "Retomar")
        assertEquals(listOf(true), x.w.alerts.pauses)
        assertEquals(0, x.w.alerts.countdowns)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-011) C02 Retomar`() {
        openedPullover()
        x.advance(1934)
        x.tap("32:14 de treino")
        x.advance(600)
        x.tap("Em pausa · 32:14")
        x.sees("32:14 de treino")
        x.advance(5)
        x.sees("32:19 de treino")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-011) C02 Retomar registrando uma série`() {
        openedPullover()
        x.advance(1934)
        x.tap("32:14 de treino")
        x.advance(600)
        x.tap("Registrar série")
        x.sees("32:14 de treino", "01:00")
    }

    private fun history(vararg reps: List<Int>) {
        x.w.store.history[GUILHERME to PULLOVER] = reps.mapIndexed { i, r ->
            ExerciseSession("s-h$i", LocalDate.of(2026, 12, 1 + i), "Puxar 1", r.map { LoggedSet(it, 14.0) })
        }.toMutableList()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-012) C01 Aumentar`() {
        history(listOf(12, 12, 12), listOf(13, 12, 12), listOf(12, 12, 12))
        openedPullover()
        x.sees("Sugestão: aumentar para 15 kg")
        x.seesPart("Não substitui um profissional")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-012) C04 Histórico insuficiente`() {
        history(listOf(12, 12, 12), listOf(12, 12, 12))
        openedPullover()
        x.doesNotSee("Sugestão:")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-012) C05 A sugestão não muda a carga`() {
        history(listOf(12, 12, 12), listOf(12, 12, 12), listOf(12, 12, 12))
        openedPullover()
        x.label("Carga da série 1").assertTextEquals("14")
        x.tap("Usar")
        x.label("Carga da série 1").assertTextEquals("15")
    }

    // ------------------------------------------------------------------------------------ review of PR 282

    private fun back() {
        compose.runOnIdle { (org.robolectric.shadows.ShadowDialog.getLatestDialog() as androidx.activity.ComponentDialog).onBackPressedDispatcher.onBackPressed() }
        compose.waitForIdle()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-001) C04 Já há uma sessão em andamento, voltar não descarta`() {
        val open = atPullover()
        x.route(MfpRoute.WorkoutSession(workoutId = LEGS1, memberId = GUILHERME, exercise = 0))
        x.tap("Iniciar treino")
        back()
        x.sees("Você já tem um treino em andamento")
        assertEquals(listOf(open.id), x.w.drafts.sessions.values.map { it.id }, "the workout in progress stays")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C03 Sessão esquecida, aberta por um exercício do plano`() {
        val open = atPullover()
        x.w.clock.advance(7 * 3600)
        x.route(MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME, exercise = 0))
        x.sees("Concluir com o que foi registrado", "Descartar")
        assertEquals(open.lastActivityAt, x.current.lastActivityAt, "the hours it sat open do not count")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C01 Ir para outro exercício e voltar guarda o que foi digitado`() {
        openedPullover()
        x.type("Repetições da série 1", "7")
        x.tapLabel("Próximo exercício")
        x.tapLabel("Exercício anterior")
        assertEquals("7", x.vm.ui!!.reps)
        x.tap("Registrar série")
        assertEquals(7, set(0).reps)
        assertEquals("12", x.vm.ui!!.reps, "the next set has its own values")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C07 Mudar o superset na sessão, o grupo tem no máximo 4 exercícios`() {
        x.session(
            x.prepare {
                val s = sessions.goTo(start(PULL1), 0)
                sessions.update(s) { w -> w.copy(regrouped = true, exercises = w.exercises.mapIndexed { i, e -> e.copy(item = e.item.copy(supersetGroup = if (i in 1..4) 1 else null)) }) }
            },
        )
        x.tapLabel("Mais ações do exercício")
        x.sees("Adicionar exercício depois deste")
        x.doesNotSee("Fazer em superset com o próximo")
    }
}
