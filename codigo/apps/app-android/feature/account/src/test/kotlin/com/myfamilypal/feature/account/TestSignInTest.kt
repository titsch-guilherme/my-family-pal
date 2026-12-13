package com.myfamilypal.feature.account

import com.myfamilypal.core.auth.NoTestSignIn
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.auth.TestSignIn
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.account.adapters.inbound.AccountNav
import com.myfamilypal.feature.account.adapters.inbound.IntroViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** E-mail and password of an E2E test account on the sign-in screen (RF-IDF-TESTE-002, ADR-0066). */
@OptIn(ExperimentalCoroutinesApi::class)
class TestSignInTest {
    @get:Rule val main = MainDispatcherRule()
    private val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)

    private class StubTestSignIn(on: Boolean, var outcome: SignInOutcome) : TestSignIn {
        override val available: StateFlow<Boolean> = MutableStateFlow(on)
        val calls = mutableListOf<Pair<String, String>>()
        override suspend fun signIn(email: String, password: String): SignInOutcome {
            calls += email to password
            return outcome
        }
    }

    @Test
    fun `(RF-IDF-TESTE-002) the form is hidden by default and shown only while the test sign-in is available`() {
        assertFalse(IntroViewModel(FakeSessionProvider(session = null), config).testSignInAvailable.value)
        assertFalse(IntroViewModel(FakeSessionProvider(session = null), config, NoTestSignIn).testSignInAvailable.value)
        assertTrue(IntroViewModel(FakeSessionProvider(session = null), config, StubTestSignIn(true, SignInOutcome.Success)).testSignInAvailable.value)
    }

    @Test
    fun `(RF-IDF-TESTE-002) signing in with the test account goes to the account destination, like the Google sign-in`() = runTest(main.dispatcher) {
        val stub = StubTestSignIn(true, SignInOutcome.Success)
        val vm = IntroViewModel(FakeSessionProvider(session = null), config, stub)
        val navs = mutableListOf<AccountNav>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.navigation.collect { navs += it } }
        vm.signInWithPassword(" e2e-x@e2e.my-family-pal.test ", "uma-senha-sorteada")
        advanceUntilIdle()
        assertEquals(AccountNav(MfpRoute.AccountStart, reset = true), navs.single())
        assertEquals("e2e-x@e2e.my-family-pal.test" to "uma-senha-sorteada", stub.calls.single())
        assertFalse(vm.testFailed.value)
        assertFalse(vm.testBusy.value)
    }

    @Test
    fun `(RF-IDF-TESTE-002) a wrong e-mail or password shows one notice, and empty fields never call the sign-in`() = runTest(main.dispatcher) {
        val stub = StubTestSignIn(true, SignInOutcome.Failed)
        val vm = IntroViewModel(FakeSessionProvider(session = null), config, stub)
        val navs = mutableListOf<AccountNav>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.navigation.collect { navs += it } }
        vm.signInWithPassword("  ", "x")
        vm.signInWithPassword("e2e-x@e2e.my-family-pal.test", "")
        advanceUntilIdle()
        assertTrue(stub.calls.isEmpty())
        assertFalse(vm.testFailed.value)
        vm.signInWithPassword("e2e-x@e2e.my-family-pal.test", "errada")
        advanceUntilIdle()
        assertTrue(vm.testFailed.value)
        assertTrue(navs.isEmpty())
        assertFalse(vm.testBusy.value)
    }
}
