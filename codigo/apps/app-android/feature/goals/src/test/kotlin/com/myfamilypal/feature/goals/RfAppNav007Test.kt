package com.myfamilypal.feature.goals

import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsViewModel
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-APP-NAV-007 in Saúde: the member chosen in one section is the one the other sections show (RN-APP-NAV-008). */
class RfAppNav007Test {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-APP-NAV-007) C02 O membro escolhido acompanha a troca de secao`() = runTest(main.dispatcher) {
        val world = World()
        val goals = GoalsViewModel(world.useCases)
        goals.start(null)
        advanceUntilIdle()
        assertEquals("m-guilherme", goals.selectedMember(goals.snapshotNow()).id)

        // Chosen in Objetivos: Medidas opens with the same member.
        goals.selectMember("m-theo")
        val measures = MeasurementsViewModel(world.useCases)
        measures.start(null)
        advanceUntilIdle()
        assertEquals("m-theo", measures.member(measures.snapshotNow()).id)

        // Chosen in Medidas: Objetivos, still open behind, follows.
        measures.selectMember("m-marina1")
        advanceUntilIdle()
        assertEquals("m-marina1", goals.selectedMember(goals.snapshotNow()).id)
        assertEquals("m-marina1", MfpDestinationMember.selected.value)
    }

    @Test
    fun `(RF-APP-NAV-007) C02 Um membro que entrou depois de a tela abrir tambem acompanha`() = runTest(main.dispatcher) {
        // E2E journey of module 00 against dev (2026-12-14): Medidas, opened before the dependent existed, showed "Você".
        val world = World()
        val measures = MeasurementsViewModel(world.useCases)
        measures.start(null)
        advanceUntilIdle()
        val leo = world.state.members.first { it.id == "m-theo" }.copy(id = "leo", name = "Leo")
        world.state.members += leo
        MfpDestinationMember.select("leo")
        advanceUntilIdle()
        // Medidas shows again: it reads the family again.
        measures.start(null)
        advanceUntilIdle()
        assertEquals("leo", measures.member(measures.snapshotNow()).id)
    }

    @Test
    fun `(RF-APP-NAV-007) C02 Um membro pedido pela rota passa a ser o escolhido`() = runTest(main.dispatcher) {
        val world = World()
        MfpDestinationMember.select("m-marina1")
        val goals = GoalsViewModel(world.useCases)
        goals.start("m-theo")
        advanceUntilIdle()
        assertEquals("m-theo", goals.selectedMember(goals.snapshotNow()).id)
        assertEquals("m-theo", MfpDestinationMember.selected.value)
    }
}
