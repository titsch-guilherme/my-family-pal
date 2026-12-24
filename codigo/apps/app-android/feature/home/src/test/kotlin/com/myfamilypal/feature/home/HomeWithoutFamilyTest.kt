package com.myfamilypal.feature.home

import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.home.adapters.inbound.HomeLaunched
import com.myfamilypal.feature.home.adapters.inbound.HomeViewModel
import com.myfamilypal.feature.home.adapters.inbound.Load
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.fake.FakeHomeGateway
import java.time.Instant
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Rule

/** The Home of a family just created, whose first read still says "no family" (DIV-1380). */
class HomeWithoutFamilyTest {
    @get:Rule val main = MainDispatcherRule()

    private val noFamily = MfpResult.Success(HomeContext("Guilherme", null, null, isAdmin = false))

    /** Answers the context by the number of the read, from 1; `null` is the sample family. */
    private class Late(private val inner: FakeHomeGateway, private val answer: (Int) -> MfpResult<HomeContext>?) : HomeGateway by inner {
        var reads = 0
        override suspend fun myContext(): MfpResult<HomeContext> = answer(++reads) ?: inner.myContext()
    }

    private fun home(gateway: HomeGateway, state: String = "familiaNova") = HomeViewModel(
        gateway,
        MemberPreferencesStore { Instant.parse("2026-12-08T22:30:00Z") },
        FixedConnectivity(true),
        HomeClock { FakeHomeGateway.timeOf(state) },
        FakeSessionProvider(Session("U-GUILHERME", null, null, displayName = "Guilherme Silva")),
    ).also { it.setLaunched(HomeLaunched()) }

    @Test
    fun `(RF-ONB-MODULOS-001) (RF-INI-PASSOS-001) C01 família recém-criada que a primeira leitura não traz aparece sem recarregar`() = runTest(main.dispatcher) {
        val gateway = Late(FakeHomeGateway("familiaNova")) { read -> noFamily.takeIf { read == 1 } }
        val vm = home(gateway)
        runCurrent()
        assertTrue(vm.uiState.value.withoutFamily)
        assertFalse(vm.uiState.value.answered)

        backgroundScope.launch { vm.followFamily() }
        advanceTimeBy(500)
        runCurrent()
        assertEquals(2, gateway.reads)
        assertTrue(vm.uiState.value.answered)
        assertEquals(4, assertIs<Load.Ready<List<*>?>>(vm.uiState.value.steps).value?.size)

        advanceTimeBy(120_000)
        runCurrent()
        assertEquals(2, gateway.reads)
    }

    @Test
    fun `spaces the reads out, failures included, and starts again at each opening`() = runTest(main.dispatcher) {
        val gateway = Late(FakeHomeGateway("familiaNova")) { read -> if (read == 1) noFamily else MfpResult.Failure(MfpError.Network()) }
        val vm = home(gateway)
        runCurrent()
        val opening = backgroundScope.launch { vm.followFamily() }
        advanceTimeBy(6_100)
        runCurrent()
        // 400, 800, 1,600 and 3,200 ms, then every 30 s.
        assertEquals(5, gateway.reads)
        advanceTimeBy(20_000)
        runCurrent()
        assertEquals(5, gateway.reads)
        assertFalse(vm.uiState.value.refreshFailed)
        assertFalse(vm.uiState.value.refreshing)

        opening.cancel()
        backgroundScope.launch { vm.followFamily() }
        advanceTimeBy(500)
        runCurrent()
        assertEquals(6, gateway.reads)
    }

    @Test
    fun `a card that fails when the family arrives shows its error, not an empty place`() = runTest(main.dispatcher) {
        val vm = home(Late(FakeHomeGateway("erroTreino")) { read -> noFamily.takeIf { read == 1 } }, "erroTreino")
        runCurrent()
        assertNull(assertIs<Load.Ready<*>>(vm.uiState.value.workout).value)
        backgroundScope.launch { vm.followFamily() }
        advanceTimeBy(500)
        runCurrent()
        assertIs<Load.Failed>(vm.uiState.value.workout)
    }
}
