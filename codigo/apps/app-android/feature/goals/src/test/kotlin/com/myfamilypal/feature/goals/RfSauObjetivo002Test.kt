package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.code
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.GoalDialog
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.HealthEffect
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import com.myfamilypal.feature.goals.domain.UpdateGoalCommand
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-OBJETIVO-002: create a goal. */
class RfSauObjetivo002Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-OBJETIVO-002) C01 Objetivo de peso`() = runTest(main.dispatcher) {
        val w = World { goals.removeAll { it.metric == FakeState.WEIGHT }; entries.removeAll { it.metric == FakeState.WEIGHT } }
        val id = w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.BodyWeight, FakeState.WEIGHT, "Chegar a 78 kg", 86.0, 78.0, LocalDate.of(2027, 6, 30))).ok()
        val goal = w.goal(id)
        assertEquals("Chegar a 78 kg", goal.title)
        assertEquals(GoalStatus.Active, goal.status)
        val first = w.state.entries.single { it.id == goal.initialEntryId }
        assertEquals(86.0, first.value)
        assertEquals(w.state.today, first.date)
    }

    @Test
    fun `(RF-INI-PASSOS-004) C04 o passo do Início abre a criação de um objetivo de quem está usando, uma vez`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start(null, create = true)
        advanceUntilIdle()
        assertEquals(1, vm.create.value?.step)
        assertEquals("guilherme", vm.selectedMember(vm.snapshotNow()).id)
        vm.back()
        vm.start(null, create = true)
        advanceUntilIdle()
        assertNull(vm.create.value)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C02 Medida corporal`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World { goals.removeAll { it.id == "g-waist" } }.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.startCreate()
        vm.updateCreate { it.copy(type = GoalType.BodyMeasure) }
        vm.next()
        vm.updateCreate { it.copy(measureId = "circumference-waist") }
        vm.next()
        vm.updateCreate { it.copy(initial = "96", target = "86") }
        vm.submitCreate("Reduzir a cintura para 86 cm")
        advanceUntilIdle()
        assertNull(vm.create.value)
        val goal = vm.snapshotNow().goals.single { it.title == "Reduzir a cintura para 86 cm" }
        assertEquals(CatalogMetric("circumference-waist"), goal.metric)
        assertEquals(96.0, goal.initialValue)
        assertEquals(86.0, goal.target)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C03 Desempenho`() = runTest(main.dispatcher) {
        val w = World()
        val metric = PerformanceMetric("Corrida 5 km", "min")
        val id = w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.Performance, metric, "Corrida 5 km em 28 min", 36.0, 28.0, null)).ok()
        assertEquals(metric, w.goal(id).metric)
        assertEquals(GoalStatus.Active, w.goal(id).status)
    }

    /** DIV-2415: 81,4 kg became 81,4 km. */
    @Test
    fun `(RF-SAU-OBJETIVO-002) C03 Desempenho depois de ver o peso nao leva os valores do peso`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.startCreate()
        vm.next()
        assertTrue(vm.create.value!!.initial.isNotEmpty(), "o peso sugere o último registro")
        vm.updateCreate { it.copy(target = "78") }
        vm.back()
        vm.next()
        assertEquals("78", vm.create.value!!.target, "a mesma medida guarda o que foi digitado")
        vm.back()
        vm.updateCreate { it.copy(type = GoalType.Performance) }
        vm.next()
        vm.updateCreate { it.copy(performanceName = "Correr", performanceUnit = "km") }
        vm.next()
        assertEquals("" to "", vm.create.value!!.run { initial to target })

        vm.updateCreate { it.copy(initial = "3", target = "5") }
        vm.back()
        vm.updateCreate { it.copy(performanceName = " correr ") }
        vm.next()
        assertEquals("3" to "5", vm.create.value!!.run { initial to target }, "o mesmo nome, escrito de outro jeito, guarda os valores")
        vm.back()
        vm.updateCreate { it.copy(performanceUnit = "min") }
        vm.next()
        assertEquals("" to "", vm.create.value!!.run { initial to target }, "a unidade nova pede valores novos")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C03 A sugestao de um desempenho nao passa para outro da mesma unidade`() = runTest(main.dispatcher) {
        val w = World()
        w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.Performance, PerformanceMetric("Supino", "kg"), "Supino 80", 60.0, 80.0, null)).ok()
        val vm = GoalsViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.startCreate()
        vm.updateCreate { it.copy(type = GoalType.Performance) }
        vm.next()
        vm.updateCreate { it.copy(performanceName = "Supino", performanceUnit = "kg") }
        vm.next()
        assertEquals("60", vm.create.value!!.initial)
        vm.back()
        vm.updateCreate { it.copy(performanceName = "Agachamento") }
        vm.next()
        assertEquals("", vm.create.value!!.initial)
        vm.updateCreate { it.copy(initial = "90", target = "100") }
        vm.back()
        vm.updateCreate { it.copy(performanceName = "Supino") }
        vm.next()
        assertEquals("60" to "", vm.create.value!!.run { initial to target })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C04 Alvo igual ao valor atual`() = runTest(main.dispatcher) {
        val w = World()
        val before = w.state.goals.size
        val error = w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.BodyWeight, FakeState.WEIGHT, "Manter 81,4 kg", 81.4, 81.4, null)).error()
        assertEquals(HealthErrors.TARGET_EQUALS_INITIAL, error.code)
        assertEquals(before, w.state.goals.size)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C05 Dependente com conta vinculada`() = runTest(main.dispatcher) {
        val w = World(viewer = "theo")
        val s = w.snapshot()
        assertEquals(listOf("theo"), HealthAccess.visibleMembers(s).map { it.id })
        val own = w.useCases.createGoal(CreateGoalCommand("theo", GoalType.Performance, FakeState.SWIM_CONTINUOUS, "Nadar 100 m", 35.0, 100.0, null))
        assertIs<com.myfamilypal.core.common.MfpResult.Success<String>>(own)
        val other = w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.BodyWeight, FakeState.WEIGHT, "Chegar a 75 kg", 81.4, 75.0, null))
        assertIs<com.myfamilypal.core.common.MfpError.Forbidden>(other.error())
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C06 Outro objetivo da mesma medida`() = runTest(main.dispatcher) {
        val w = World()
        val before = w.state.entries.size
        val other = w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.BodyWeight, FakeState.WEIGHT, "Chegar a 76 kg", 81.0, 76.0, null)).ok()
        assertEquals(before + 1, w.state.entries.size)
        val history = w.snapshot().history("guilherme", FakeState.WEIGHT)
        assertEquals(listOf(81.0, 81.0), listOf("g-weight", other).map { GoalRules.current(w.goal(it), history) })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C06 Outro objetivo da mesma medida - the value of the latest entry is not recorded again`() = runTest(main.dispatcher) {
        val w = World()
        val before = w.state.entries.toList()
        val other = w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.BodyWeight, FakeState.WEIGHT, "Chegar a 76 kg", 81.4, 76.0, null)).ok()
        assertEquals(before, w.state.entries.toList())
        assertEquals(81.4, before.single { it.id == w.goal(other).initialEntryId }.value)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C07 Voltar um passo guarda a medida, a partida e o alvo`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.startCreate()
        vm.updateCreate { it.copy(type = GoalType.BodyMeasure) }
        vm.next()
        vm.updateCreate { it.copy(measureId = "circumference-waist") }
        vm.next()
        assertTrue(vm.create.value!!.initial.isNotEmpty(), "sugere o último registro")
        vm.updateCreate { it.copy(initial = "99", target = "86") }
        vm.back()
        assertEquals(2 to "circumference-waist", vm.create.value!!.run { step to measureId })
        vm.next()
        assertEquals("99" to "86", vm.create.value!!.run { initial to target }, "o que a pessoa digitou, e não a sugestão")
        repeat(2) { vm.back() }
        assertEquals(1, vm.create.value!!.step)
        vm.back()
        assertNull(vm.create.value, "só sai no primeiro passo")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C07 Voltar dos valores do peso vai direto ao tipo`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.startCreate()
        vm.next()
        assertEquals(3, vm.create.value!!.step)
        vm.back()
        assertEquals(1, vm.create.value!!.step)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C08 Trocar a medida apaga a partida e o alvo`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(World().useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.startCreate()
        vm.updateCreate { it.copy(type = GoalType.Performance) }
        vm.next()
        vm.updateCreate { it.copy(performanceName = "Correr", performanceUnit = "min") }
        vm.next()
        vm.updateCreate { it.copy(initial = "36", target = "28") }
        vm.back()
        vm.updateCreate { it.copy(performanceName = "Correr na rua") }
        vm.next()
        assertEquals("" to "", vm.create.value!!.run { initial to target })
    }
}
