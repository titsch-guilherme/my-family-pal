package com.myfamilypal.feature.workouts

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.hasScrollToIndexAction
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performScrollToIndex
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.SimulatedKeyboard
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.LibraryUi
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.util.Locale

/**
 * RF-SAU-EXERCICIO-001, mocked layer (DEC-261): the exercise library drawn over the in-memory store, in Portuguese, on a
 * phone, with the search typed in its field. The rule alone is in [RfSauExercicio001Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauExercicio001ScreenTest {
    @get:Rule val compose = createComposeRule()

    private val navigated = mutableListOf<MfpRoute>()
    private var wentBack = false
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { navigated += route }
        override fun back() { wentBack = true }
    }

    private lateinit var world: HealthWorld
    private lateinit var vm: ExerciseLibraryViewModel
    private val rows get() = (vm.state.value as Load.Ready<LibraryUi>).value.rows

    private fun open(route: MfpRoute.ExerciseLibrary = MfpRoute.ExerciseLibrary(), locale: String = "pt-BR", seed: HealthWorld.() -> Unit = {}) {
        Locale.setDefault(Locale.forLanguageTag(locale))
        world = HealthWorld().apply(seed)
        vm = ExerciseLibraryViewModel(world.exercises, world.workouts)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) {
                MfpTheme { Surface(Modifier.fillMaxSize()) { ExerciseLibraryRoute(route, vm) } }
            }
        }
        compose.waitForIdle()
    }

    private fun type(text: String) {
        compose.onNode(hasSetTextAction()).performTextInput(text)
        compose.waitForIdle()
    }

    private fun described(label: String) = compose.onNodeWithContentDescription(label)

    private fun undescribed(label: String) = assertTrue(compose.onAllNodesWithContentDescription(label).fetchSemanticsNodes().isEmpty())

    private fun openFilters() {
        compose.onNode(hasContentDescription("Filtros", substring = true) and hasClickAction() and !hasContentDescription("Tirar", substring = true)).performClick()
        compose.waitForIdle()
    }

    /** "Ver N exercícios": the choices are already applied, it only closes the sheet. */
    private fun closeFilters() = action(if (rows.size == 1) "Ver 1 exercício" else "Ver ${rows.size} exercícios")

    /** A button of the foot of the sheet, which does not scroll. */
    private fun action(text: String) {
        compose.onNodeWithText(text, useUnmergedTree = true).performClick()
        compose.waitForIdle()
    }

    /** The library opened by "Trocar" on the first back exercise of "Dia 2 · Puxar 1". */
    private fun swap() {
        val pull = HealthWorld().workout(FakeHealthStore.PULL1)
        val row = pull.exercises.first { it.exerciseId == "barbell-bent-over-row" }
        open(MfpRoute.ExerciseLibrary(mode = "swap", workoutId = FakeHealthStore.PULL1, workoutExerciseId = row.id, memberId = FakeHealthStore.GUILHERME))
    }

    private fun tap(text: String) {
        compose.onNodeWithText(text, useUnmergedTree = true).performScrollTo().performClick()
        compose.waitForIdle()
    }

    /** Opens the library, types [text] in the search field and returns the names of the result, in order. */
    private fun search(text: String): List<String> {
        open()
        type(text)
        return rows.map { it.name }
    }

    private fun top(name: String) = compose.onNodeWithText(name, useUnmergedTree = true).assertIsDisplayed().getUnclippedBoundsInRoot().top

    private fun absent(name: String) = assertTrue(compose.onAllNodesWithText(name, useUnmergedTree = true).fetchSemanticsNodes().isEmpty())

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 Buscar por nome na tela`() {
        val names = search("remada")
        // The screen shows the results of the rule, in its order: the names that start with the word first.
        val tops = names.take(5).map { top(it) }
        assertEquals(tops.sorted(), tops)
        assertTrue(names.take(5).all { it.startsWith("Remada") })
        compose.onNodeWithText("Remada curvada com barra", useUnmergedTree = true).performScrollTo().assertIsDisplayed()
        absent("Agachamento livre")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 o exercicio unilateral termina a linha com por lado`() {
        search("remada")
        // RN-SAU-EXERCICIO-002: the unilateral base exercise says "por lado"; the bilateral one does not.
        compose.onNodeWithText("Costas · bíceps · halter único · por lado", useUnmergedTree = true).assertIsDisplayed()
        compose.onNodeWithText("Costas · bíceps, lombar · barra", useUnmergedTree = true).assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) DIV-2913 quem ja treinou ve Usados recentemente na tela`() {
        open()
        compose.onNodeWithText("Usados recentemente", ignoreCase = true).assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) DIV-2913 quem nunca treinou nao ve Usados recentemente na tela`() {
        open(seed = { store.lastUsed.clear() })
        assertTrue(rows.size > 500)
        assertTrue(compose.onAllNodesWithText("Usados recentemente", ignoreCase = true).fetchSemanticsNodes().isEmpty())
    }

    /** The base catalog has over a thousand exercises: composed at once, they froze the screen for seconds. */
    @Test
    fun `(RF-SAU-EXERCICIO-001) a biblioteca monta so as linhas da tela`() {
        open()
        assertTrue("${rows.size}", rows.size > 500)
        absent(rows.last().name)
        compose.onNode(hasScrollToIndexAction()).performScrollToIndex(rows.size)
        compose.waitForIdle()
        top(rows.last().name)
        absent(rows.first().name)
    }

    /** The row goes to the top of the results when it is picked, and back when it is not: the list does not go with it. */
    @Test
    fun `(RF-SAU-EXERCICIO-001) C05 escolher a primeira linha da tela mantem o lugar na lista`() {
        open(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = FakeHealthStore.PULL1, memberId = FakeHealthStore.GUILHERME))
        val list = compose.onNode(hasScrollToIndexAction())
        val first = rows[59]
        val near = rows[61]
        list.performScrollToIndex(60)
        compose.waitForIdle()
        described("Escolher ${first.name}").performClick()
        compose.waitForIdle()
        assertEquals("picked, on top of the results", first.id, rows.first().id)
        top(near.name)
        list.performScrollToIndex(1)
        compose.waitForIdle()
        described("Escolher ${first.name}").performClick()
        compose.waitForIdle()
        assertEquals("back in its place", first.id, rows[59].id)
        top(rows.first().name)
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C06 Buscar com erro de digitacao na tela`() {
        val names = search("agachameto")
        assertTrue("$names", "Agachamento livre" in names.take(3))
        val tops = names.take(3).map { top(it) }
        assertEquals(tops.sorted(), tops)
        absent("Remada curvada com barra")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C02 Filtrar por grupo muscular e equipamento na tela`() {
        open()
        openFilters()
        tap("Costas")
        tap("Halteres")
        closeFilters()
        top("Pullover com halter")
        absent("Remada curvada com barra")
        assertTrue(rows.isNotEmpty() && rows.all { Muscles.BACK in it.primaryMuscles + it.secondaryMuscles && it.equipment in Equipment.DUMBBELLS })
        // The active filter is a chip that takes it off.
        described("Tirar o filtro Halteres").performClick()
        compose.waitForIdle()
        assertTrue(rows.any { it.equipment !in Equipment.DUMBBELLS })
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C07 Filtros recolhidos na tela`() {
        open(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = FakeHealthStore.LEGS1, memberId = FakeHealthStore.GUILHERME))
        described("Filtros").assertIsDisplayed()
        undescribed("Filtrar por grupo muscular")
        undescribed("Filtros ativos")

        openFilters()
        described("Filtrar por grupo muscular").assertIsDisplayed()
        described("Filtrar por equipamento").assertIsDisplayed()
        tap("Costas")
        tap("Halteres")
        closeFilters()

        // Folded again: only the chosen ones, each one a chip that takes it off.
        undescribed("Filtrar por grupo muscular")
        described("Filtros, 2 ativos").assertIsDisplayed()
        described("Tirar o filtro Costas").performClick()
        compose.waitForIdle()
        described("Filtros, 1 ativo").assertIsDisplayed()
        described("Tirar o filtro Halteres").performClick()
        compose.waitForIdle()
        undescribed("Filtros ativos")
        described("Filtros").assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C07 Limpar tira os filtros sem fechar a folha`() {
        open()
        openFilters()
        tap("Costas")
        tap("Halteres")
        action("Limpar")
        described("Filtrar por grupo muscular").assertIsDisplayed()
        compose.onNodeWithText("Ver ${rows.size} exercícios", useUnmergedTree = true).assertIsDisplayed()
        closeFilters()
        undescribed("Filtros ativos")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C07 na troca o grupo do exercicio ja vem escolhido e pode ser tirado`() {
        swap()
        // A swap chooses among the exercises that exist: no shortcut to create one.
        absent("Criar exercício da família")
        val suggestions = rows.size
        openFilters()
        compose.onNodeWithText("Ver $suggestions exercícios", useUnmergedTree = true).assertIsDisplayed()
        closeFilters()
        described("Tirar o filtro Costas").performClick()
        compose.waitForIdle()
        undescribed("Filtros ativos")
    }

    @Test
    @Config(qualifiers = "en-rUS-w390dp-h2000dp")
    fun `(RF-SAU-EXERCICIO-001) C03 Busca no idioma do app na tela`() {
        open(locale = "en-US")
        type("row")
        val english = ExerciseCatalogSource.load("en-US").exercises.associate { it.id to it.name }
        val base = rows.filter { it.origin == ExerciseOrigin.Base }
        assertTrue("barbell-bent-over-row" in base.map { it.id })
        base.take(5).forEach { assertEquals(english[it.id], it.name); compose.onNodeWithText(it.name, useUnmergedTree = true).performScrollTo().assertIsDisplayed() }
        absent("Remada curvada com barra")
        compose.onNodeWithText("Back · biceps · single dumbbell · per side", useUnmergedTree = true).performScrollTo().assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C04 Nada encontrado na tela`() {
        search("Pular no trampolim")
        top("Nenhum exercício com esse nome")
        tap("Criar exercício da família")
        assertEquals(MfpRoute.ExerciseCreate(name = "Pular no trampolim"), navigated.single())
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C04 Atalho na busca na tela`() {
        open(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = FakeHealthStore.LEGS1, memberId = FakeHealthStore.GUILHERME))
        type("remada")
        top("Não achou? Crie um exercício da família.")
        tap("Criar exercício da família")
        assertEquals(MfpRoute.ExerciseCreate(name = "remada", workoutId = FakeHealthStore.LEGS1), navigated.single())
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C05 Escolher varios para o treino na tela`() {
        open(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = FakeHealthStore.PULL1, memberId = FakeHealthStore.GUILHERME))
        val before = world.workout(FakeHealthStore.PULL1).exercises.map { it.exerciseId }
        val chosen = rows.filter { it.id !in before }.take(3)
        chosen.forEach { compose.onNodeWithContentDescription("Escolher ${it.name}").performScrollTo().performClick(); compose.waitForIdle() }
        compose.onNodeWithText("Adicionar 3 ao Dia 2", useUnmergedTree = true).performClick()
        compose.waitForIdle()

        val after = world.workout(FakeHealthStore.PULL1).exercises
        assertEquals(before + chosen.map { it.id }, after.map { it.exerciseId })
        after.takeLast(3).forEach {
            assertEquals(3, it.sets.size)
            assertEquals(Workouts.DEFAULT_REST_SECONDS, it.restSeconds)
        }
        assertTrue("back to the workout", wentBack)
    }

    private fun keyboard(open: Boolean) {
        compose.runOnIdle { if (open) SimulatedKeyboard.show(LYING_KEYBOARD_PX) else SimulatedKeyboard.hide() }
        compose.waitForIdle()
    }

    @Test
    @Config(qualifiers = "pt-rBR-w800dp-h360dp-land-xhdpi")
    fun `(RF-SAU-EXERCICIO-001) C08 Buscar com o celular deitado`() {
        open(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = FakeHealthStore.LEGS1, memberId = FakeHealthStore.GUILHERME))
        described("Escolher ${rows.first().name}").performClick()
        type("remada")
        keyboard(open = true)
        val field = compose.onNode(hasSetTextAction()).assertIsFocused().getUnclippedBoundsInRoot()
        val result = described("Escolher ${rows.first().name}").assertIsDisplayed().getUnclippedBoundsInRoot()
        assertTrue("right below the field: $field $result", result.top - field.bottom < 24.dp)
        assertTrue("whole above the keyboard: $result", result.bottom < 160.dp)
        listOf("Exercícios", "Criar exercício da família", "Filtros", "Adicionar 1 ao Dia 3").forEach(::absent)

        keyboard(open = false)
        listOf("Exercícios", "Criar exercício da família", "Filtros", "Adicionar 1 ao Dia 3").forEach(::top)
        compose.onNode(hasSetTextAction()).assertIsFocused()

        keyboard(open = true)
        described("Voltar").performClick()
        assertTrue(wentBack)
    }

    @Test
    @Config(qualifiers = "pt-rBR-w800dp-h360dp-land-xhdpi")
    fun `(RF-SAU-EXERCICIO-001) C08 Buscar com o celular deitado - sem resultado, a mensagem e criar no lugar da lista`() {
        search("Pular no trampolim")
        keyboard(open = true)
        absent("Filtros")
        tap("Criar exercício da família")
        assertEquals(MfpRoute.ExerciseCreate(name = "Pular no trampolim"), navigated.single())
    }

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
    fun `(RF-SAU-EXERCICIO-001) C08 Buscar com o celular em pe guarda o titulo e os filtros`() {
        search("remada")
        keyboard(open = true)
        listOf("Exercícios", "Filtros").forEach(::top)
    }

    private companion object {
        /** 200 dp at 2x, the keyboard of a phone on its side. */
        const val LYING_KEYBOARD_PX = 400
    }
}
