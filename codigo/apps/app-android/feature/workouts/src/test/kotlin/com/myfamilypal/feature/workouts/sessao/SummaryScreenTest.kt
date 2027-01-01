package com.myfamilypal.feature.workouts.sessao

import androidx.activity.ComponentActivity
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipeRight
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import java.time.LocalDate
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** ResumoTreino, mocked layer (DEC-261): each scenario of the last page of the session on the drawn screen, over the in-memory store. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h3000dp")
class SummaryScreenTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()
    private val x by lazy { SessionScreens(compose) }
    private val pullover = 3
    private val name = "Pullover com halter"

    /** Puxar 1 with the loads given for the pullover and everything else as suggested; the last exercise may be left to do. */
    private fun worked(loads: List<Pair<Int, Double>> = List(3) { 12 to 14.0 }, upTo: Int = 6, minutes: Long = 58): WorkoutSession = x.prepare {
        var s = start(PULL1)
        loads.forEachIndexed { i, (reps, kg) -> s = sessions.edit(s, pullover, i, reps, kg) }
        clock.advance(minutes * 60)
        for (e in 0..upTo) s = logAll(s, e)
        s
    }

    private fun onlyPullover(loads: List<Pair<Int, Double>>): WorkoutSession = x.prepare {
        var s = sessions.goTo(start(PULL1), pullover)
        loads.forEachIndexed { i, (reps, kg) -> s = sessions.edit(s, pullover, i, reps, kg) }
        logAll(s, pullover)
    }

    private fun save() {
        x.tap("Salvar treino")
        if (x.summary.ui!!.dialog != null) x.tap("Salvar assim")
    }

    /** The highlights the muscle map draws on its two figures: the primary groups and the secondary ones. */
    private fun mapHighlights(): Set<String> {
        val levels = mapOf(x.colors.moduleSaudeFg.toArgb() to "primary", lerp(x.colors.moduleSaudeFg, x.colors.bgSurface, 0.5f).toArgb() to "secondary")
        return listOf("Frente", "Costas").flatMap { figure ->
            val pixels = compose.onNodeWithContentDescription(figure).captureToImage().toPixelMap()
            (0 until pixels.height).flatMap { row -> (0 until pixels.width).mapNotNull { levels[pixels[it, row].toArgb()] } }
        }.toSet()
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXERCICIO-003

    @Test
    fun `(RF-SAU-EXERCICIO-003) C03 Sem grupo muscular não aparece no mapa do resumo`() {
        x.summary(x.prepare { withoutMuscles() })
        x.sees("Músculos trabalhados", "1 exercício", "Corrida na areia")
        assertEquals(emptySet(), mapHighlights(), "no muscle is highlighted")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C03 Sem grupo muscular ao lado de um exercício com grupo`() {
        x.summary(x.prepare { withoutMuscles(PULLOVER) })
        x.sees("2 exercícios", "Corrida na areia", name)
        assertEquals(setOf("primary", "secondary"), mapHighlights())
        val pulloverItem = x.w.store.exercise(PULLOVER)!!
        val summary = x.summary.ui!!.summary
        assertEquals(pulloverItem.primaryMuscles.toSet() to pulloverItem.secondaryMuscles.toSet(), summary.primaryMuscles to summary.secondaryMuscles, "only the pullover lights the map")
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-006

    @Test
    fun `(RF-SAU-EXECUCAO-006) C02 Nota da sessão`() {
        x.summary(worked())
        compose.onNodeWithText("Nota do treino", substring = true).assertExists()
        compose.runOnIdle { x.summary.setNote("dormi mal") }
        x.sees("dormi mal")
        save()
        assertEquals("dormi mal", x.w.archive.saved.values.single().note, "the note goes with the saved session")
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-007

    @Test
    fun `(RF-SAU-EXECUCAO-007) C01 Resumo`() {
        x.session(x.prepare {
            var s = start(PULL1)
            for (e in 0..5) s = logAll(s, e)
            s = sessions.goTo(s, 6)
            repeat(s.exercises[6].sets.size - 1) { s = sessions.skipRest(sessions.log(s, 6, s.exercises[6].pendingSet!!)) }
            s
        })
        x.tap("Registrar série")
        assertIs<MfpRoute.WorkoutSummary>(x.replaced.last(), "the last set of the workout leads to the summary")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C01 Resumo com os números, os músculos e os exercícios`() {
        x.summary(worked())
        x.sees("Treino concluído", "58 min", "Volume", "Séries", "Recordes", "Músculos trabalhados", "Principal", "Auxiliar", "7 exercícios", name, "Ver os outros 3 exercícios")
        assertEquals(x.summary.ui!!.session.exercises.sumOf { it.doneSets }, x.summary.ui!!.summary.doneSets)
        x.tap("Ver os outros 3 exercícios")
        x.doesNotSee("Ver os outros")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C02 Recordes em destaque`() {
        x.summary(onlyPullover(listOf(12 to 18.0, 10 to 10.0, 10 to 10.0)))
        assertEquals(1, x.summary.ui!!.summary.records)
        x.sees("Recorde", "18 kg × 12")
    }

    @Test
    @Config(qualifiers = "pt-rBR-w1024dp-h3000dp-land-xhdpi")
    fun `(RF-SAU-EXECUCAO-007) C02 Recordes em destaque - o selo inteiro embaixo da serie na tela larga`() {
        val s = x.prepare { logAll(sessions.edit(start(PULL1), 0, 2, 7, null), 0) }
        x.summary(s.copy(exercises = s.exercises.mapIndexed { i, e -> if (i > 0) e else e.copy(sets = e.sets.mapIndexed { j, set -> set.copy(record = j == 2) }) }).also { x.prepare { drafts.put(it); it } })
        val pill = compose.onNodeWithText("Recorde", useUnmergedTree = true)
        val set = compose.onNodeWithText("7 repetições", useUnmergedTree = true).getUnclippedBoundsInRoot()
        assertTrue(pill.getUnclippedBoundsInRoot().top >= set.bottom, "below the set")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C03 Séries não feitas`() {
        x.summary(worked(upTo = 5))
        val sum = x.summary.ui!!.summary
        assertEquals(3, sum.totalSets - sum.doneSets)
        x.tap("Salvar treino")
        x.sees("Concluir com ${sum.doneSets} de ${sum.totalSets} séries?", "Salvar assim")
        x.summary.backToWorkout()
        compose.waitForIdle()
        assertIs<MfpRoute.WorkoutSession>(x.replaced.last())
        assertTrue(x.w.archive.saved.isEmpty(), "nothing is saved before the answer")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C04 Volume com halteres`() {
        x.summary(onlyPullover(List(3) { 12 to 14.0 }))
        x.sees("1.008 kg")
        x.seesPart("por halter")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C05 Ir ao resumo e voltar`() {
        x.session(x.prepare { sessions.goTo(start(PULL1), 6) })
        compose.onRoot().performTouchInput { swipeLeft() }
        compose.waitForIdle()
        assertIs<MfpRoute.WorkoutSummary>(x.replaced.last())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C05 Ir ao resumo e voltar, deslizando para a direita`() {
        val s = worked()
        x.summary(s)
        compose.runOnIdle { x.summary.setNote("dormi mal") }
        compose.onRoot().performTouchInput { swipeRight() }
        compose.waitForIdle()
        assertIs<MfpRoute.WorkoutSession>(x.replaced.last())
        assertEquals("dormi mal", x.prepare { reload(s) }.note, "what was written is kept")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C05 Ir ao resumo e voltar, com o voltar do aparelho`() {
        x.summary(worked())
        compose.runOnIdle { compose.activity.onBackPressedDispatcher.onBackPressed() }
        compose.waitForIdle()
        assertIs<MfpRoute.WorkoutSession>(x.replaced.last())
        assertEquals(0, x.backs)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C06 Corrigir uma série no resumo`() {
        x.summary(onlyPullover(List(3) { 12 to 14.0 }))
        x.sees("1.008 kg")
        compose.runOnIdle { x.summary.editSet(pullover, 0) }
        x.type("Série 1 · kg", "16")
        x.tap("Pronto")
        x.sees("16 kg × 12", "1.056 kg")
        assertNull(x.summary.ui!!.editing)
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-008

    @Test
    fun `(RF-SAU-EXECUCAO-008) C01 Salvar`() {
        x.summary(worked())
        save()
        assertEquals(1, x.w.archive.saved.size)
        assertEquals(LocalDate.of(2026, 12, 8), x.w.store.workouts.getValue(PULL1).lastSessionOn, "\"feito hoje\"")
        x.seesPart("Treino salvo. Próximo: Dia 3")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C02 Atualizar o treino com as mudanças`() {
        x.summary(x.prepare {
            var s = start(PULL1)
            s = sessions.swap(s, 1, store.exercise("seated-cable-row")!!)
            s = sessions.addSet(sessions.goTo(s, pullover), pullover)
            logAll(s, pullover)
        })
        x.tap("Atualizar o treino com essas mudanças")
        save()
        val workout = x.w.store.workouts.getValue(PULL1)
        assertEquals("seated-cable-row", workout.exercises[1].exerciseId)
        assertEquals(4, workout.exercises[pullover].sets.size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C03 Atualizar as cargas alvo`() {
        x.summary(onlyPullover(List(3) { 12 to 16.0 }))
        x.tap("Usar as cargas de hoje como alvo")
        save()
        assertTrue(x.w.store.workouts.getValue(PULL1).exercises[pullover].sets.all { it.loadKg == 16.0 })
    }

    /** Puxar 1 with a swap and another load, so that the summary has the two options to offer. */
    private fun changed(): WorkoutSession = x.prepare {
        var s = sessions.swap(start(PULL1), 1, store.exercise("seated-cable-row")!!)
        s = sessions.goTo(s, pullover)
        for (i in 0..2) s = sessions.edit(s, pullover, i, 12, 16.0)
        clock.advance(60)
        logAll(s, pullover)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão`() {
        val s = changed()
        x.w.editWorkout()
        val before = x.w.store.workouts.getValue(PULL1).exercises
        x.summary(s)
        x.doesNotSee("Atualizar o treino com essas mudanças", "Usar as cargas de hoje como alvo")
        save()
        assertEquals(1, x.w.archive.saved.size, "the session is saved")
        assertEquals(before, x.w.store.workouts.getValue(PULL1).exercises)
        x.seesPart("Treino salvo. Próximo: Dia 3")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão - a edição chega com a opção já marcada`() {
        x.summary(changed())
        x.tap("Atualizar o treino com essas mudanças")
        x.tap("Usar as cargas de hoje como alvo")
        x.w.editWorkout()
        val before = x.w.store.workouts.getValue(PULL1).exercises
        save()
        assertEquals(1, x.w.archive.saved.size, "the session is saved")
        assertEquals(before, x.w.store.workouts.getValue(PULL1).exercises)
        x.sees("Treino salvo. O treino mudou depois que esta sessão começou. Nada foi atualizado.")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C04 Descartar`() {
        val plan = x.w.store.plans.getValue(GUILHERME)
        x.summary(worked())
        x.tapLabel("Descartar treino")
        x.sees("Descartar este treino?")
        x.tap("Descartar")
        assertTrue(x.w.archive.saved.isEmpty())
        assertEquals(plan, x.w.store.plans.getValue(GUILHERME), "the plan does not move")
        assertEquals(1, x.backs)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C05 Sem séries`() {
        x.summary(x.prepare { start(PULL1) })
        x.sees("Nenhuma série registrada")
        compose.onNodeWithText("Salvar treino").assertIsNotEnabled()
        x.label("Descartar treino").assertIsEnabled()
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C06 Voltar depois de salvar`() {
        val s = worked()
        x.summary(s)
        save()
        compose.mainClock.advanceTimeBy(10_000)
        compose.waitForIdle()
        assertEquals(1, x.backs, "the summary leaves the back stack by itself")
        assertTrue(x.replaced.none { it is MfpRoute.WorkoutSession })
        assertEquals(listOf(null, null), runBlocking { listOf(x.w.drafts.byId(s.id), x.w.sessions.open(GUILHERME)) }, "there is nothing left to reopen")
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-009

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 Salvar sem rede`() {
        x.w.archive.online = false
        x.summary(worked())
        save()
        x.seesPart("Sessão salva no aparelho.")
        assertNotNull(x.summary.ui!!.saved)
        x.tap("Pronto")
        assertEquals(1, x.backs)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C08 Uma linha para cada mudança`() {
        x.summary(x.prepare {
            var s = sessions.addSet(start(PULL1), pullover)
            sessions.addAfter(s, pullover, store.exercise("plank")!!)
            s = reload(s)
            s = sessions.removeSet(sessions.removeSet(s, 0, 2), 0, 1)
            logAll(s, pullover)
        })
        val first = x.summary.ui!!.session.exercises[0].item.name
        val plank = x.w.store.exercise("plank")!!.name
        x.seesPart("$plank entra em “Puxar 1”\n$first · 1 série\n$name · 4 séries")
    }

    // ------------------------------------------------------------------------------------ Snackbar over the dock

    private fun noticeStaysAboveTheButtons() {
        x.summary(worked())
        val dock = minOf(compose.onNodeWithText("Salvar treino").getUnclippedBoundsInRoot().top, x.label("Descartar treino").getUnclippedBoundsInRoot().top)
        compose.mainClock.autoAdvance = false
        compose.onNodeWithText("Salvar treino").performClick()
        compose.mainClock.advanceTimeBy(600)
        val notice = compose.onNodeWithText("Treino salvo", substring = true, useUnmergedTree = true).getUnclippedBoundsInRoot()
        assertTrue(notice.bottom < dock, "the notice ends at ${notice.bottom}, the buttons start at $dock")
    }

    @Test
    fun `DIV-2736 the notice of the save stays above the fixed buttons`() = noticeStaysAboveTheButtons()

    @Test
    @Config(qualifiers = "pt-rBR-w673dp-h841dp")
    fun `DIV-2736 on the foldable the notice of the save stays above the fixed buttons`() = noticeStaysAboveTheButtons()

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp", fontScale = 2f)
    fun `DIV-2736 with the 200 percent font the notice of the save stays above the fixed buttons`() = noticeStaysAboveTheButtons()
}
