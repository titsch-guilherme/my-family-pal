package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentViewModel
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.HealthViewModel
import com.myfamilypal.feature.goals.adapters.inbound.Load
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.ProgressViewModel
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull

/**
 * DIV-2095: a screen of Saúde opened for a member never shows, nor changes, the data of whoever uses the app in their
 * place, when the family it has does not include that member.
 */
class MembroPedidoTest {
    @get:Rule val main = MainDispatcherRule()

    private var offline = false

    // Made inside the test: it clears the member chosen, which screens of earlier tests may still follow on the main dispatcher.
    private val world by lazy {
        World(service = { real ->
            object : HealthGateway by real {
                override suspend fun snapshot(): MfpResult<HealthSnapshot> = if (offline) MfpResult.Failure(MfpError.Network()) else real.snapshot()
            }
        })
    }

    private fun join(id: String) {
        world.state.members += world.state.members.first { it.id == "theo" }.copy(id = id, name = "Leo")
    }

    private fun leave(id: String) {
        world.state.members.removeAll { it.id == id }
    }

    /** Opened before the member joined, chosen in another section, and shown again without network. */
    private fun shownAgainOffline(vm: HealthViewModel, start: () -> Unit) = runTest(main.dispatcher) {
        start()
        advanceUntilIdle()
        join("leo")
        offline = true
        MfpDestinationMember.select("leo")
        advanceUntilIdle()
        start()
        advanceUntilIdle()
        assertIs<Load.Failed>(vm.snapshot.value)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) Objetivos sem a familia nova nao mostra nem cria objetivo de quem usa o app`() {
        val vm = GoalsViewModel(world.useCases)
        shownAgainOffline(vm) { vm.start(null) }
        vm.startCreate()
        assertNull(vm.create.value)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) Medidas sem a familia nova nao mostra as medidas de quem usa o app`() {
        val vm = MeasurementsViewModel(world.useCases)
        shownAgainOffline(vm) { vm.start(null) }
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) Objetivos le a familia de novo e mostra quem acabou de entrar`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(world.useCases)
        vm.start(null)
        advanceUntilIdle()
        join("leo")
        MfpDestinationMember.select("leo")
        advanceUntilIdle()
        assertEquals("leo", vm.selectedMember(vm.snapshotNow()).id)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) a medida de quem saiu da familia nao abre a de quem usa o app, e nada e registrado`() = runTest(main.dispatcher) {
        leave("theo")
        val before = world.state.entries.size
        val vm = ProgressViewModel(world.useCases)
        vm.startMeasure("body-weight", "theo")
        advanceUntilIdle()
        assertIs<Load.Failed>(vm.snapshot.value)
        vm.openRecord()
        vm.saveRecord()
        advanceUntilIdle()
        assertEquals(before, world.state.entries.size)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) a avaliacao de quem saiu da familia nao vira a de quem usa o app`() = runTest(main.dispatcher) {
        leave("theo")
        val before = world.state.assessments.size
        val vm = AssessmentViewModel(world.useCases)
        vm.start("theo")
        advanceUntilIdle()
        assertIs<Load.Failed>(vm.snapshot.value)
        vm.save()
        advanceUntilIdle()
        assertEquals(before, world.state.assessments.size)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) sem rede, a tela que ja tinha a pessoa continua com os dados dela`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(world.useCases)
        vm.start("theo")
        advanceUntilIdle()
        offline = true
        vm.start(null)
        advanceUntilIdle()
        assertEquals("theo", vm.selectedMember(vm.snapshotNow()).id)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) o objetivo que estava sendo criado para quem saiu da familia nao vira o de quem usa o app`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(world.useCases)
        vm.start("theo")
        advanceUntilIdle()
        vm.startCreate()
        vm.acceptWarning()
        vm.next()
        vm.updateCreate { it.copy(initial = "30", target = "28") }
        leave("theo")
        val before = world.state.goals.size
        vm.start(null)
        advanceUntilIdle()
        vm.submitCreate("Peso do Theo")
        advanceUntilIdle()
        assertEquals(before, world.state.goals.size)
        assertNull(vm.create.value)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) o aviso aberto para quem saiu da familia nao abre a criacao para quem usa o app`() = runTest(main.dispatcher) {
        val vm = GoalsViewModel(world.useCases)
        vm.start("theo")
        advanceUntilIdle()
        vm.startCreate()
        leave("theo")
        vm.start(null)
        advanceUntilIdle()
        vm.acceptWarning()
        assertNull(vm.create.value)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) criar objetivo da medida de quem saiu da familia nao abre a criacao para quem usa o app`() = runTest(main.dispatcher) {
        val progress = ProgressViewModel(world.useCases)
        progress.startMeasure("body-weight", "theo")
        advanceUntilIdle()
        progress.createGoalFromMeasure()
        leave("theo")
        val goals = GoalsViewModel(world.useCases)
        goals.start("theo")
        advanceUntilIdle()
        assertNull(goals.create.value)
    }
}
