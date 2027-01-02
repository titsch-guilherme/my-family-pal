package com.myfamilypal.feature.workouts

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.EquipmentChip
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.HealthEffect
import com.myfamilypal.feature.workouts.adapters.inbound.LibraryUi
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.MuscleChip
import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseQuery
import com.myfamilypal.feature.workouts.domain.ExerciseRelevance
import com.myfamilypal.feature.workouts.domain.ExerciseSearch
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNotEquals
import kotlin.test.assertNull
import kotlin.test.assertSame
import kotlin.test.assertTrue

/** RF-SAU-EXERCICIO-001: search and filter the library (BibliotecaExercicios · lista, filtro, vazio). */
class RfSauExercicio001Test {
    @get:Rule val portuguese = PortugueseRule()
    @get:Rule val main = MainDispatcherRule()

    private fun library(world: HealthWorld, route: MfpRoute.ExerciseLibrary = MfpRoute.ExerciseLibrary()) =
        ExerciseLibraryViewModel(world.exercises, world.workouts).also { it.load(route) }

    private fun ui(vm: ExerciseLibraryViewModel) = assertIs<Load.Ready<LibraryUi>>(vm.state.value).value

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 Buscar por nome`() = runTest(main.dispatcher) {
        val vm = library(HealthWorld())
        advanceUntilIdle()
        vm.setQuery("remada")
        val rows = ui(vm).rows
        assertTrue(rows.isNotEmpty())
        assertTrue(rows.all { (listOf(it.name) + it.synonyms).any { n -> "remada" in ExerciseRelevance.normalize(n) } }, "every row has \"remada\" in the name or a synonym")
        assertTrue(rows.any { it.origin == ExerciseOrigin.Base } && rows.any { it.origin == ExerciseOrigin.Family }, "base and family exercises")
        assertTrue(FakeHealthStore.INVERTED_ROW in rows.map { it.id })
        assertTrue(rows.first().name.startsWith("Remada"), "by relevance: the names that start with the word first")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C06 Buscar com erro de digitacao`() = runTest(main.dispatcher) {
        val vm = library(HealthWorld())
        advanceUntilIdle()
        vm.setQuery("agachameto")
        assertTrue("back-squat" in ui(vm).rows.take(3).map { it.id })
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C02 Filtrar por grupo muscular e equipamento`() = runTest(main.dispatcher) {
        val vm = library(HealthWorld())
        advanceUntilIdle()
        vm.selectMuscle(MuscleChip.Back)
        vm.toggleEquipment(EquipmentChip.Dumbbells)
        val rows = ui(vm).rows
        assertTrue(rows.isNotEmpty())
        rows.forEach {
            assertTrue(Muscles.BACK in it.primaryMuscles + it.secondaryMuscles, it.id)
            assertTrue(it.equipment in Equipment.DUMBBELLS, it.id)
        }
        // The active chips come off with a second touch (removable filters).
        vm.toggleEquipment(EquipmentChip.Dumbbells)
        vm.selectMuscle(MuscleChip.All)
        assertNull(ui(vm).equipment)
        assertEquals(MuscleChip.All, ui(vm).muscle)
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C03 Busca no idioma do app`() {
        val pt = ExerciseCatalogSource.load("pt-BR")
        val en = ExerciseCatalogSource.load("en-US")
        val found = ExerciseSearch.search(en.exercises, ExerciseQuery("row"), emptyMap()).map { it.id }
        assertTrue(found.containsAll(listOf("barbell-bent-over-row", "one-arm-dumbbell-row", "seated-cable-row")))
        val ptNames = pt.exercises.associate { it.id to it.name }
        en.exercises.filter { it.id in found }.forEach { assertTrue(it.name != ptNames[it.id], "${it.id} named in English: ${it.name}") }
        assertEquals(pt.exercises.map { it.id }.toSet(), en.exercises.map { it.id }.toSet(), "the same base exercises")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C04 Nada encontrado`() = runTest(main.dispatcher) {
        val vm = library(HealthWorld())
        advanceUntilIdle()
        vm.setQuery("Pular no trampolim")
        assertTrue(ui(vm).rows.isEmpty())
        vm.create()
        val effect = assertIs<HealthEffect.Navigate>(vm.effect.first())
        assertEquals(MfpRoute.ExerciseCreate(name = "Pular no trampolim"), effect.route, "the name is filled in")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C07 Filtros recolhidos`() = runTest(main.dispatcher) {
        val vm = library(HealthWorld())
        advanceUntilIdle()
        assertFalse(ui(vm).filtersOpen, "the filters start folded")
        assertEquals(0, ui(vm).activeFilters)
        vm.openFilters()
        vm.selectMuscle(MuscleChip.Back)
        vm.toggleEquipment(EquipmentChip.Dumbbells)
        assertTrue(ui(vm).filtersOpen, "choosing does not close the sheet")
        assertEquals(2, ui(vm).activeFilters)
        // A second touch on the group goes back to "Todos".
        vm.selectMuscle(MuscleChip.Back)
        assertEquals(MuscleChip.All, ui(vm).muscle)
        vm.clearFilters()
        assertEquals(0, ui(vm).activeFilters)
        assertTrue(ui(vm).filtersOpen, "\"Limpar\" keeps the sheet open")
        vm.closeFilters()
        assertFalse(ui(vm).filtersOpen)
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C05 Escolher varios para o treino`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val before = world.workout(FakeHealthStore.PULL1).exercises.size
        val vm = library(world, MfpRoute.ExerciseLibrary(mode = "pick", workoutId = FakeHealthStore.PULL1, memberId = FakeHealthStore.GUILHERME))
        advanceUntilIdle()
        assertEquals(2, ui(vm).dayNumber, "\"Adicionar 3 ao Dia 2\"")
        listOf("face-pull", "dumbbell-curl", "plank").forEach(vm::toggle)
        vm.addSelected()
        advanceUntilIdle()
        val after = world.workout(FakeHealthStore.PULL1).exercises
        assertEquals(before + 3, after.size)
        val added = after.takeLast(3)
        assertEquals(listOf("face-pull", "dumbbell-curl", "plank"), added.map { it.exerciseId }, "at the end, in the chosen order")
        added.forEach {
            assertEquals(3, it.sets.size)
            assertEquals(Workouts.DEFAULT_REST_SECONDS, it.restSeconds)
        }
        assertIs<HealthEffect.Back>(vm.effect.first())
    }

    private suspend fun TestScope.addFromDetail(world: HealthWorld, id: String) {
        val detail = ExerciseDetailViewModel(world.exercises)
        detail.load(id, FakeHealthStore.GUILHERME)
        advanceUntilIdle()
        detail.addToWorkout()
        assertIs<HealthEffect.Back>(detail.effect.first())
    }

    /** The one added in the detail joins the others chosen, and is written with them, in the workout being edited. */
    @Test
    fun `DIV-2309 Adicionar ao treino no detalhe deixa o exercicio escolhido na biblioteca`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val before = world.workout(FakeHealthStore.PULL1).exercises.map { it.exerciseId }
        val route = MfpRoute.ExerciseLibrary(mode = "pick", workoutId = FakeHealthStore.PULL1, memberId = FakeHealthStore.GUILHERME)
        val vm = library(world, route)
        advanceUntilIdle()
        vm.toggle("face-pull")
        repeat(2) {
            addFromDetail(world, "plank")
            vm.load(route)
            advanceUntilIdle()
            assertEquals(listOf("face-pull", "plank"), ui(vm).selected, "marked once")
        }
        vm.toggle("plank")
        vm.load(route)
        advanceUntilIdle()
        assertEquals(listOf("face-pull"), ui(vm).selected, "taken once: unmarked, it stays so")
        addFromDetail(world, "plank")
        vm.load(route)
        advanceUntilIdle()
        vm.addSelected()
        advanceUntilIdle()
        assertEquals(before + listOf("face-pull", "plank"), world.workout(FakeHealthStore.PULL1).exercises.map { it.exerciseId })
    }

    @Test
    fun `DIV-2309 Adicionar ao treino no detalhe serve ao treino novo`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val known = world.store.workouts.keys.toSet()
        val route = MfpRoute.ExerciseLibrary(mode = "pick", memberId = FakeHealthStore.GUILHERME, newName = "Core")
        val vm = library(world, route)
        advanceUntilIdle()
        addFromDetail(world, "plank")
        vm.load(route)
        advanceUntilIdle()
        vm.addSelected()
        advanceUntilIdle()
        val created = world.store.workouts.values.single { it.id !in known }
        assertEquals(listOf("plank"), created.exercises.map { it.exerciseId })
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 Buscar por nome - the results are searched once for each state, however often the screen reads them (DIV-2411)`() = runTest(main.dispatcher) {
        val vm = library(HealthWorld())
        advanceUntilIdle()
        vm.setQuery("remada")
        val state = ui(vm)
        val rows = state.rows
        assertSame(rows, state.rows)
        vm.setQuery("agachamento")
        assertNotEquals(rows, ui(vm).rows)
    }

    /** "Usados recentemente" names what the member did, and nothing else (RN-SAU-EXERCICIO-004, DIV-2913). */
    @Test
    fun `(RF-SAU-EXERCICIO-001) DIV-2913 quem nunca treinou ve a biblioteca sem o titulo de usados recentemente`() = runTest(main.dispatcher) {
        val world = HealthWorld().apply { store.lastUsed.clear() }
        val vm = library(world, MfpRoute.ExerciseLibrary(mode = "pick"))
        advanceUntilIdle()
        assertTrue(ui(vm).rows.isNotEmpty())
        assertFalse(ui(vm).recentOverline)
        vm.setQuery("remada")
        assertTrue(ui(vm).rows.isNotEmpty())
        assertFalse(ui(vm).recentOverline)
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) DIV-2913 o titulo segue o primeiro resultado e nao muda com a escolha`() = runTest(main.dispatcher) {
        val vm = library(HealthWorld(), MfpRoute.ExerciseLibrary(mode = "pick"))
        advanceUntilIdle()
        assertTrue(ui(vm).recentOverline)
        val unused = ui(vm).rows.last { it.id !in ui(vm).data.lastUsed }
        vm.toggle(unused.id)
        assertEquals(unused, ui(vm).rows.first())
        assertTrue(ui(vm).recentOverline)
        ui(vm).data.lastUsed.keys.forEach(vm::toggle)
        assertTrue(ui(vm).recentOverline)
        vm.setQuery(unused.name)
        assertFalse(ui(vm).recentOverline, "the first result was never done by the member")
        vm.setQuery("")
        vm.selectMuscle(MuscleChip.Back)
        assertFalse(ui(vm).recentOverline)
    }
}
