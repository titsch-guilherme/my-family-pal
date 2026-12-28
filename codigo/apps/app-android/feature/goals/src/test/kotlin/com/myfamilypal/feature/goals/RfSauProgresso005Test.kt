package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.code
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentChoice
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentStep
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentViewModel
import com.myfamilypal.feature.goals.adapters.inbound.GoalDialog
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.ProgressSheet
import com.myfamilypal.feature.goals.adapters.inbound.ProgressViewModel
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.RecordAssessmentCommand
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import com.myfamilypal.feature.goals.domain.Sex
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-PROGRESSO-005: record a measure without a goal. */
class RfSauProgresso005Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-SAU-PROGRESSO-005) C01 Registro só no histórico`() = runTest(main.dispatcher) {
        val w = World { goals.removeAll { it.metric == FakeState.WEIGHT } }
        val vm = ProgressViewModel(w.useCases)
        vm.startMeasure("body-weight", null)
        advanceUntilIdle()
        vm.openRecord()
        vm.updateForm { it.copy(value = "77,4") }
        vm.saveRecord()
        advanceUntilIdle()
        assertTrue(vm.activeGoals(vm.snapshotNow()).isEmpty())
        assertEquals(77.4, vm.history(vm.snapshotNow()).first().value)
        vm.dismissSuggestion()
        advanceUntilIdle()
        assertEquals(77.4, vm.history(vm.snapshotNow()).first().value)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C02 Objetivo criado depois`() = runTest(main.dispatcher) {
        val w = World { goals.removeAll { it.metric == FakeState.WEIGHT } }
        w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 77.4, w.state.today)).ok()
        val before = w.snapshot().history("guilherme", FakeState.WEIGHT).size
        val vm = GoalsViewModel(w.useCases)
        vm.start(null)
        advanceUntilIdle()
        vm.startCreate()
        vm.next()
        assertEquals("77,4", vm.create.value?.initial)
        vm.updateCreate { it.copy(target = "75") }
        vm.submitCreate("Chegar a 75 kg")
        advanceUntilIdle()
        val s = vm.snapshotNow()
        val goal = s.goals.single { it.title == "Chegar a 75 kg" }
        assertEquals(77.4, goal.initialValue)
        assertEquals(before, GoalRules.progress(goal, s).entries.size)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C03 Com objetivo ativo da mesma medida`() = runTest(main.dispatcher) {
        val w = World()
        val second = w.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.BodyWeight, FakeState.WEIGHT, "Chegar a 80 kg", 81.4, 80.0, null)).ok()
        w.useCases.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 77.4, w.state.today)).ok()
        val s = w.snapshot()
        assertEquals(77.4, GoalRules.progress(s.goal("g-weight")!!, s).current)
        assertEquals(77.4, GoalRules.progress(s.goal(second)!!, s).current)
    }

    /**
     * Another goal started at the latest weight (81,4), so its initial value counts only for it; corrected to 80 later, it
     * stays out of the first goal, as the service decided when it was recorded (RN-SAU-PROGRESSO-008).
     */
    @Test
    fun `DIV-2336 a partida de outro objetivo que nao conta para este nao muda o Atual dele`() = runTest(main.dispatcher) {
        val s = World().snapshot()
        val first = s.goal("g-weight")!!
        val start = s.history(first).first().copy(id = "e-other", value = 80.0, createdAt = s.now, goalIds = setOf("g-other"))
        val other = first.copy(id = "g-other", initialValue = 80.0, initialEntryId = start.id, target = 76.0)
        val after = s.copy(goals = s.goals + other, entries = s.entries.map { it.copy(goalIds = setOf(first.id)) } + start)
        assertEquals(listOf(81.4, 80.0), listOf(first, other).map { GoalRules.progress(it, after).current })
        assertEquals(3.4, GoalRules.progress(first, after).remaining)
        // An empty list says that the entry counts for no goal; no list, that the service is an older one.
        val none = after.copy(entries = after.entries.map { if (it.id == start.id) it.copy(goalIds = emptySet()) else it })
        assertEquals(81.4, GoalRules.progress(first, none).current)
        // It counts for both when the service says so, and a service that does not say keeps the newest of the measure.
        listOf(setOf(first.id, other.id), null).forEach { ids ->
            val counted = after.copy(entries = after.entries.map { if (it.id == start.id) it.copy(goalIds = ids) else it })
            assertEquals(80.0, GoalRules.progress(first, counted).current)
        }
    }

    /** The read of the goal's own history failed: its list and "Atual" still agree (review of PR 988). */
    @Test
    fun `(RF-SAU-PROGRESSO-005) without the goal's own read, its history leaves out what does not count for it`() = runTest(main.dispatcher) {
        val s = World().snapshot()
        val first = s.goal("g-weight")!!
        val own = s.history(first)
        val start = own.first { it.id == first.initialEntryId }
        val before = start.copy(id = "e-before", date = start.date.minusDays(3), goalIds = emptySet())
        val otherStart = own.first().copy(id = "e-other", value = 80.0, createdAt = s.now, goalIds = setOf("g-other"))
        val after = s.copy(entries = s.entries.map { it.copy(goalIds = setOf(first.id)) } + before + otherStart)
        assertEquals(own.map { it.id } + "e-before", after.history(first).map { it.id })
        assertEquals(GoalRules.progress(first, after).current, after.history(first).first().value)
        // The goal's own read, when there is one, decides.
        assertEquals(listOf("e-other"), after.copy(goalEntries = mapOf(first.id to setOf("e-other"))).history(first).map { it.id })
    }
}
