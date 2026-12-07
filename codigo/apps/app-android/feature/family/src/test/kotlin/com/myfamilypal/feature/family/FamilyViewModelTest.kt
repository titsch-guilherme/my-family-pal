package com.myfamilypal.feature.family

import app.cash.turbine.test
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.family.adapters.inbound.FamilyUiState
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.outbound.FakeFamilyRepository
import com.myfamilypal.feature.family.application.ListFamilyMembers
import com.myfamilypal.feature.family.domain.FamilyMember
import com.myfamilypal.feature.family.domain.FamilyRepository
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class FamilyViewModelTest {
    @get:Rule
    val mainRule = MainDispatcherRule()

    @Test
    fun `carrega membros emitindo Loading e depois Content`() = runTest(mainRule.dispatcher) {
        val viewModel = FamilyViewModel(ListFamilyMembers(FakeFamilyRepository()))

        viewModel.uiState.test {
            assertEquals(FamilyUiState.Loading, awaitItem())
            val content = assertIs<FamilyUiState.Content>(awaitItem())
            assertEquals(listOf("Alice", "Marina", "Caio"), content.members.map { it.displayName })
        }
    }

    @Test
    fun `falha de rede vira Error e refresh recupera`() = runTest(mainRule.dispatcher) {
        val repository = SwitchableRepository(MfpResult.Failure(MfpError.Network()))
        val viewModel = FamilyViewModel(ListFamilyMembers(repository))

        viewModel.uiState.test {
            assertEquals(FamilyUiState.Loading, awaitItem())
            assertEquals(FamilyUiState.Error(MfpError.Network()), awaitItem())

            repository.result = MfpResult.Success(FakeFamilyRepository.sampleMembers)
            viewModel.refresh()

            assertEquals(FamilyUiState.Loading, awaitItem())
            assertIs<FamilyUiState.Content>(awaitItem())
        }
    }

    private class SwitchableRepository(var result: MfpResult<List<FamilyMember>>) : FamilyRepository {
        override suspend fun listMembers(): MfpResult<List<FamilyMember>> = result
    }
}
