package com.myfamilypal.feature.account

import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.Reauthentication
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.auth.TestSignIn
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.account.adapters.inbound.ProfileViewModel
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import org.junit.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** "Excluir conta" of an account with a password, without a family (RF-IDF-AUTH-010 C05 to C08, DIV-2194). */
@OptIn(ExperimentalCoroutinesApi::class)
class RfIdfAuth010PasswordTest {
    @get:Rule val main = MainDispatcherRule()
    private val noFamily = AccountContext("u-1", "Marina Costa", null, null)

    private inner class World(hasPassword: Boolean = true, hasGoogle: Boolean = false, on: Boolean = true, var answer: PasswordConfirmation = PasswordConfirmation.Confirmed) {
        val gateway = FakeAccountGateway(noFamily, recentSignIn = false)
        val session = FakeSessionProvider(Session("u-1", null, null, email = "marina@example.test", hasPassword = hasPassword, hasGoogle = hasGoogle))
        val asked = mutableListOf<String>()
        private val passwords = object : TestSignIn {
            override val available = MutableStateFlow(on)
            override suspend fun signIn(email: String, password: String) = SignInOutcome.Failed
            override suspend fun confirm(password: String): PasswordConfirmation {
                asked += password
                if (answer == PasswordConfirmation.Confirmed) gateway.recentSignIn = true
                return answer
            }
        }
        val vm = ProfileViewModel(AccountUseCases(gateway), session, reauthentication = Reauthentication(session, passwords))
    }

    private fun TestScope.askedToDelete(world: World): ProfileViewModel {
        advanceUntilIdle()
        world.vm.deleteAccount()
        advanceUntilIdle()
        return world.vm
    }

    @Test
    fun `(RF-IDF-AUTH-010) C05 an account with a password is asked for it and deleted at once`() = runTest(main.dispatcher) {
        val w = World()
        val vm = askedToDelete(w)
        assertNotNull(vm.passwordPrompt.value)
        assertFalse(vm.needsReauth.value)
        assertEquals(noFamily, w.gateway.context)
        vm.deleteWithPassword("a-certa")
        assertTrue(vm.passwordPrompt.value!!.busy)
        vm.deleteWithPassword("de-novo")
        advanceUntilIdle()
        assertEquals(listOf("a-certa"), w.asked)
        assertNull(w.gateway.context)
        assertNull(vm.passwordPrompt.value)
        assertEquals(1, w.session.signOuts)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C06 a wrong password or too many attempts keep the dialog and delete nothing`() = runTest(main.dispatcher) {
        for (problem in listOf(PasswordConfirmation.Wrong, PasswordConfirmation.TooManyAttempts)) {
            val w = World(answer = problem)
            val vm = askedToDelete(w)
            vm.deleteWithPassword("errada")
            advanceUntilIdle()
            assertEquals(problem, vm.passwordPrompt.value?.problem)
            assertFalse(vm.passwordPrompt.value!!.busy)
            assertEquals(noFamily, w.gateway.context)
            assertEquals(0, w.session.signOuts)
            vm.editPassword()
            assertNull(vm.passwordPrompt.value?.problem)
        }
    }

    @Test
    fun `(RF-IDF-AUTH-010) C07 an account with both may choose Google, and one with the sign-in off only has Google`() = runTest(main.dispatcher) {
        val both = askedToDelete(World(hasGoogle = true))
        assertTrue(both.passwordPrompt.value!!.withGoogleToo)
        both.confirmWithGoogle()
        assertNull(both.passwordPrompt.value)
        assertTrue(both.needsReauth.value)
        assertFalse(askedToDelete(World()).passwordPrompt.value!!.withGoogleToo)
        for (w in listOf(World(on = false), World(hasPassword = false))) {
            val vm = askedToDelete(w)
            assertNull(vm.passwordPrompt.value)
            assertTrue(vm.needsReauth.value)
        }
    }

    @Test
    fun `(RF-IDF-AUTH-010) C08 a refusal says that nothing was deleted, and a failure asks to check the connection`() = runTest(main.dispatcher) {
        for ((outcome, refused) in listOf(SignInOutcome.Refused to true, SignInOutcome.Failed to false)) {
            val w = World(hasPassword = false)
            w.session.nextSignIn = outcome
            val vm = askedToDelete(w)
            vm.reauthenticate()
            advanceUntilIdle()
            assertEquals(refused, vm.refused.value)
            assertEquals(!refused, vm.error.value)
            assertEquals(noFamily, w.gateway.context)
            assertEquals(0, w.session.signOuts)
        }
        for ((answer, refused) in listOf(PasswordConfirmation.Refused to true, PasswordConfirmation.Failed to false)) {
            val vm = askedToDelete(World(answer = answer))
            vm.deleteWithPassword("a-certa")
            advanceUntilIdle()
            assertNull(vm.passwordPrompt.value)
            assertEquals(refused, vm.refused.value)
            assertEquals(!refused, vm.error.value)
        }
    }
}
