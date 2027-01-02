package com.myfamilypal.feature.account

import com.myfamilypal.core.auth.PasswordChange
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordOutcome
import com.myfamilypal.core.auth.PasswordRefusal
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.StoredFamily
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.account.adapters.inbound.AccountBaseViewModel
import com.myfamilypal.feature.account.adapters.inbound.AccountNav
import com.myfamilypal.feature.account.adapters.inbound.AccountStartViewModel
import com.myfamilypal.feature.account.adapters.inbound.ChangePasswordViewModel
import com.myfamilypal.feature.account.adapters.inbound.ConfirmEmailViewModel
import com.myfamilypal.feature.account.adapters.inbound.CreateAccountViewModel.EmailError
import com.myfamilypal.feature.account.adapters.inbound.NewPasswordViewModel
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.application.CodeFor
import com.myfamilypal.feature.account.application.PasswordFlow
import com.myfamilypal.feature.account.application.PasswordNotice
import com.myfamilypal.feature.account.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.account.domain.PasswordProblem
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import org.junit.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** What the e-mail and password screens do with each answer (RF-IDF-SENHA-001 to -006). */
@OptIn(ExperimentalCoroutinesApi::class)
class PasswordViewModelsTest {
    @get:Rule val main = MainDispatcherRule()

    private fun TestScope.navsOf(vm: AccountBaseViewModel): List<AccountNav> {
        val navs = mutableListOf<AccountNav>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.navigation.collect { navs += it } }
        return navs
    }

    @Test
    fun `(RF-IDF-SENHA-001) C02 a new account asks for the code with the terms accepted`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.create()
        val navs = navsOf(vm)
        vm.setName("Ana Lima")
        vm.setEmail(" $ANA ")
        vm.setPassword(GOOD_PASSWORD)
        vm.submit("pt-BR")
        advanceUntilIdle()
        assertTrue(w.calls.isEmpty(), "terms not accepted (C06)")
        vm.setAccepted(true)
        vm.submit("pt-BR")
        vm.submit("pt-BR")
        advanceUntilIdle()
        assertEquals(listOf("signUp Ana Lima  $ANA  $GOOD_PASSWORD pt-BR"), w.calls)
        assertEquals(listOf(AccountNav(MfpRoute.PasswordConfirmEmail, push = true)), navs)
        val state = w.flow.state.value
        assertEquals(PasswordFlow.State("Ana Lima", ANA, GOOD_PASSWORD, termsAccepted = true, CodeFor.SignUp, codeSentAt = w.time), state)
    }

    @Test
    fun `(RF-IDF-SENHA-001) C07-C08 every field that is wrong is told at once, and nothing is sent`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.create()
        vm.setAccepted(true)
        vm.submit("pt-BR")
        assertTrue(vm.form.value.missingName)
        assertEquals(EmailError.Missing, vm.form.value.emailError)
        assertEquals(PasswordProblem.PasswordLength, vm.problem.value)
        vm.setName("Ana")
        vm.setEmail("ana@exemplo")
        assertFalse(vm.form.value.missingName)
        assertNull(vm.form.value.emailError)
        vm.submit("pt-BR")
        assertEquals(EmailError.Invalid, vm.form.value.emailError)
        advanceUntilIdle()
        assertTrue(w.calls.isEmpty())
    }

    @Test
    fun `(RF-IDF-SENHA-001) what the service refuses is told, and the form stays`() = runTest(main.dispatcher) {
        for (refused in listOf(PasswordProblem.PasswordCommon, PasswordProblem.EmailInvalid, PasswordProblem.TooManyAttempts, PasswordProblem.NotInvited, PasswordProblem.Failed)) {
            val w = PasswordWorld().apply { answering = refused }
            val vm = w.create()
            val navs = navsOf(vm)
            vm.setName("Ana Lima")
            vm.setEmail(ANA)
            vm.setPassword(GOOD_PASSWORD)
            vm.setAccepted(true)
            vm.submit("en-US")
            assertTrue(vm.busy.value)
            advanceUntilIdle()
            assertFalse(vm.busy.value)
            assertEquals(refused, vm.problem.value)
            assertEquals(EmailError.Invalid.takeIf { refused == PasswordProblem.EmailInvalid }, vm.form.value.emailError)
            assertTrue(navs.isEmpty())
            assertEquals(GOOD_PASSWORD, vm.form.value.password)
        }
    }

    @Test
    fun `(RF-IDF-SENHA-002) C01 the code confirms, signs in without the password again and registers the account with its terms`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.confirm()
        val navs = navsOf(vm)
        vm.setCode("482 913")
        vm.submit()
        advanceUntilIdle()
        assertEquals(listOf("confirm $ANA 482913", "enter $ANA $GOOD_PASSWORD"), w.calls)
        assertEquals(listOf(AccountNav(MfpRoute.AccountStart, reset = true)), navs)
        assertEquals(PasswordFlow.State(), w.flow.state.value, "nothing of what was typed is left")

        val gateway = FakeAccountGateway(context = null).apply { failNext = null }
        val start = AccountStartViewModel(AccountUseCases(gateway), StoredFamily.None, w.flow, w.entered)
        val opened = navsOf(start)
        advanceUntilIdle()
        assertEquals(CURRENT_TERMS_VERSION, gateway.acceptedVersion)
        assertEquals(listOf(AccountNav(MfpRoute.FamilyCreate, reset = true)), opened)
        assertFalse(w.flow.registersAccount("u-ana"))
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 another version in force before the code was confirmed is asked, never registered unseen (DIV-2765)`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        w.confirm()
        w.flow.signedIn("u-ana")
        val gateway = FakeAccountGateway(context = null).apply { termsWithoutAccount = "terms-0.2+privacy-0.1" }
        val start = AccountStartViewModel(AccountUseCases(gateway), StoredFamily.None, w.flow, FakeSessionProvider(Session("u-ana", null, null)))
        val opened = navsOf(start)
        advanceUntilIdle()
        assertEquals(null, gateway.acceptedVersion)
        assertFalse(start.failed.value)
        assertEquals(listOf(AccountNav(MfpRoute.AccountTerms, reset = true)), opened)
        assertFalse(w.flow.registersAccount("u-ana"))
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 the terms accepted by who came from an invite are not of the next account on the device`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.confirm()
        vm.setCode("482913")
        vm.submit()
        advanceUntilIdle()
        assertTrue(w.flow.registersAccount("u-ana"))
        // The invite registers her account, without the account start. She signs out, and someone else signs in.
        val gateway = FakeAccountGateway(context = null)
        val start = AccountStartViewModel(AccountUseCases(gateway), StoredFamily.None, w.flow, FakeSessionProvider(Session("u-bia", null, null)))
        val opened = navsOf(start)
        advanceUntilIdle()
        assertNull(gateway.acceptedVersion)
        assertEquals(listOf(AccountNav(MfpRoute.AccountTerms, reset = true)), opened)
    }

    @Test
    fun `(RF-IDF-SENHA-002) C01 who confirmed without accepting the terms here sees them, and so does whoever signs in some other way`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.confirm(terms = false)
        vm.setCode("482913")
        vm.submit()
        advanceUntilIdle()
        assertFalse(w.flow.registersAccount("u-ana"))
        // "Criar conta" left halfway, and then Google: that account did not accept anything.
        w.confirm()
        w.intro().signIn()
        advanceUntilIdle()
        val gateway = FakeAccountGateway(context = null)
        val start = AccountStartViewModel(AccountUseCases(gateway), StoredFamily.None, w.flow, FakeSessionProvider())
        val opened = navsOf(start)
        advanceUntilIdle()
        assertNull(gateway.acceptedVersion)
        assertEquals(listOf(AccountNav(MfpRoute.AccountTerms, reset = true)), opened)
    }

    @Test
    fun `(RF-IDF-SENHA-002) C02-C03 a code that is wrong, expired or incomplete is told beside the field`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.confirm()
        vm.setCode("4829")
        vm.submit()
        advanceUntilIdle()
        assertEquals(PasswordProblem.CodeMismatch, vm.problem.value)
        assertTrue(w.calls.isEmpty())
        for ((refusal, problem) in listOf(
            PasswordRefusal.CodeMismatch to PasswordProblem.CodeMismatch,
            PasswordRefusal.CodeExpired to PasswordProblem.CodeExpired,
            PasswordRefusal.TooManyAttempts to PasswordProblem.TooManyAttempts,
            PasswordRefusal.Failed to PasswordProblem.Failed,
        )) {
            w.confirming = refusal
            vm.setCode("482913")
            assertNull(vm.problem.value)
            vm.submit()
            advanceUntilIdle()
            assertEquals(problem, vm.problem.value)
        }
        assertTrue(w.calls.none { it.startsWith("enter") })
    }

    @Test
    fun `(RF-IDF-SENHA-002) C01 the code is used once, and trying again only signs in`() = runTest(main.dispatcher) {
        val w = PasswordWorld().refusing(PasswordRefusal.Failed)
        val vm = w.confirm()
        vm.setCode("482913")
        vm.submit()
        advanceUntilIdle()
        assertEquals(PasswordProblem.Failed, vm.problem.value)
        w.entering = PasswordOutcome.Success
        vm.submit()
        advanceUntilIdle()
        assertEquals(1, w.calls.count { it.startsWith("confirm") })
        assertEquals(2, w.calls.count { it.startsWith("enter") })
    }

    @Test
    fun `(RF-IDF-SENHA-001) C04 confirmed over someone else's sign-up, the owner of the e-mail makes a password`() = runTest(main.dispatcher) {
        val w = PasswordWorld().refusing(PasswordRefusal.WrongCredentials)
        val vm = w.confirm()
        val navs = navsOf(vm)
        vm.setCode("482913")
        vm.submit()
        advanceUntilIdle()
        assertEquals(listOf(AccountNav(MfpRoute.PasswordForgot, push = true, over = MfpRoute.Intro)), navs)
        val state = w.flow.state.value
        assertEquals(PasswordNotice.ConfirmedNoMatch, state.notice)
        assertEquals(ANA, state.email)
        assertEquals("", state.password)
        assertFalse(state.termsAccepted)
    }

    @Test
    fun `(RF-IDF-SENHA-002) C04 another code only after 60 seconds, and then the wait starts over`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.confirm(sentSecondsAgo = 59)
        vm.resend()
        advanceUntilIdle()
        assertTrue(w.calls.isEmpty())
        w.time += 1_000
        vm.resend()
        advanceUntilIdle()
        assertEquals(listOf("resend $ANA"), w.calls)
        assertTrue(w.flow.state.value.codeResent)
        assertEquals(w.time, w.flow.state.value.codeSentAt)
        w.time += 60_000
        w.answering = PasswordProblem.TooManyAttempts
        vm.resend()
        advanceUntilIdle()
        assertEquals(PasswordProblem.TooManyAttempts, vm.problem.value)
        assertTrue(vm.resendRefused.value)
        assertFalse(vm.resending.value)
    }

    @Test
    fun `(RF-IDF-SENHA-002) C05 signing in without the e-mail confirmed sends a code and opens its screen`() = runTest(main.dispatcher) {
        for ((answer, resent) in listOf(null to true, PasswordProblem.TooManyAttempts to false)) {
            val w = PasswordWorld().refusing(PasswordRefusal.NotConfirmed).apply { answering = answer }
            val vm = w.intro()
            val navs = navsOf(vm)
            vm.setEmail(ANA)
            vm.setPassword(GOOD_PASSWORD)
            vm.signInWithPassword()
            advanceUntilIdle()
            assertEquals(listOf(AccountNav(MfpRoute.PasswordConfirmEmail, push = true)), navs)
            assertEquals(PasswordFlow.State("", ANA, GOOD_PASSWORD, false, CodeFor.SignUp, if (resent) w.time else 0, resent), w.flow.state.value)
        }
        val offline = PasswordWorld().refusing(PasswordRefusal.NotConfirmed).apply { answering = PasswordProblem.Failed }
        val vm = offline.intro()
        vm.setEmail(ANA)
        vm.setPassword(GOOD_PASSWORD)
        vm.signInWithPassword()
        advanceUntilIdle()
        assertEquals(SignInOutcome.Failed, vm.outcome.value)
    }

    @Test
    fun `(RF-IDF-SENHA-003) C01 the right e-mail and password go to the account destination, like the Google sign-in`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.intro()
        val navs = navsOf(vm)
        vm.setEmail(ANA)
        vm.signInWithPassword()
        vm.setPassword(GOOD_PASSWORD)
        vm.signInWithPassword()
        vm.signInWithPassword()
        advanceUntilIdle()
        assertEquals(listOf("enter $ANA $GOOD_PASSWORD"), w.calls)
        assertEquals(listOf(AccountNav(MfpRoute.AccountStart, reset = true)), navs)
        assertFalse(vm.passwordBusy.value)
    }

    @Test
    fun `(RF-IDF-SENHA-003, RF-IDF-SENHA-006) C03-C01-C08 each refusal has its own notice and keeps the e-mail`() = runTest(main.dispatcher) {
        for ((reason, notice, outcome) in listOf(
            Triple(PasswordRefusal.WrongCredentials, PasswordRefusal.WrongCredentials, null),
            Triple(PasswordRefusal.TooManyAttempts, PasswordRefusal.TooManyAttempts, null),
            Triple(PasswordRefusal.NotInvited, null, SignInOutcome.Restricted),
            Triple(PasswordRefusal.Failed, null, SignInOutcome.Failed),
        )) {
            val w = PasswordWorld().refusing(reason)
            val vm = w.intro()
            vm.setEmail(ANA)
            vm.setPassword("errada")
            vm.signInWithPassword()
            advanceUntilIdle()
            assertEquals(notice, vm.passwordRefusal.value)
            assertEquals(outcome, vm.outcome.value)
            assertEquals(ANA, w.flow.state.value.email)
            vm.leaveForm()
            assertNull(vm.passwordRefusal.value)
            assertNull(vm.outcome.value)
        }
    }

    @Test
    fun `(RF-IDF-SENHA-004) C01-C02 asking for a code opens the new password, whatever the e-mail`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.forgot()
        val navs = navsOf(vm)
        vm.setEmail("ana@")
        vm.submit()
        assertEquals(PasswordProblem.EmailInvalid, vm.problem.value)
        vm.setEmail(" $ANA ")
        assertNull(vm.problem.value)
        vm.submit()
        advanceUntilIdle()
        assertEquals(listOf("request  $ANA "), w.calls)
        assertEquals(listOf(AccountNav(MfpRoute.PasswordNew, push = true)), navs)
        assertEquals(PasswordFlow.State(email = ANA, codeFor = CodeFor.Reset, codeSentAt = w.time), w.flow.state.value)
    }

    @Test
    fun `(RF-IDF-SENHA-004) C03-C04 the code and the new password sign in, and a refusal changes nothing`() = runTest(main.dispatcher) {
        val w = PasswordWorld().apply { answering = PasswordProblem.CodeExpired }
        val vm = w.newPassword()
        val navs = navsOf(vm)
        vm.setCode("48")
        vm.setPassword("curta")
        vm.submit()
        assertEquals(PasswordProblem.CodeMismatch, vm.problem.value)
        vm.setCode("482913")
        vm.submit()
        assertEquals(PasswordProblem.PasswordLength, vm.problem.value)
        vm.setPassword(GOOD_PASSWORD)
        vm.submit()
        advanceUntilIdle()
        assertEquals(PasswordProblem.CodeExpired, vm.problem.value)
        assertTrue(navs.isEmpty())
        w.answering = null
        vm.submit()
        advanceUntilIdle()
        assertEquals("enter $ANA $GOOD_PASSWORD", w.calls.last())
        assertEquals(listOf(AccountNav(MfpRoute.AccountStart, reset = true)), navs)
        assertFalse(w.flow.registersAccount("u-ana"))
    }

    @Test
    fun `(RF-IDF-SENHA-004) C03 the new password is saved but the sign-in fails, and the entry screen says so`() = runTest(main.dispatcher) {
        val w = PasswordWorld().refusing(PasswordRefusal.Failed)
        val vm = w.newPassword()
        val navs = navsOf(vm)
        vm.setCode("482913")
        vm.setPassword(GOOD_PASSWORD)
        vm.submit()
        advanceUntilIdle()
        assertEquals(listOf(AccountNav(MfpRoute.Intro, reset = true)), navs)
        assertEquals(PasswordNotice.PasswordCreated, w.flow.state.value.notice)
        assertEquals(ANA, w.flow.state.value.email)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C05 a password forgotten in Excluir conta is made over the profile, without switching the account`() = runTest(main.dispatcher) {
        for (answer in listOf(PasswordConfirmation.Confirmed, PasswordConfirmation.Refused)) {
            val w = PasswordWorld().apply { current = answer }
            assertEquals("", w.flow.state.value.email)
            val forgot = w.forgot(w.account)
            assertEquals(ANA, w.flow.state.value.email)
            assertFalse(forgot.finished.value)
            val vm = w.newPassword(session = w.account)
            val navs = navsOf(vm)
            vm.setCode("482913")
            vm.setPassword(GOOD_PASSWORD)
            vm.submit()
            advanceUntilIdle()
            assertEquals(listOf("reset $ANA 482913 $GOOD_PASSWORD", "check $GOOD_PASSWORD"), w.calls)
            assertTrue(vm.finished.value)
            assertTrue(navs.isEmpty())
            assertEquals(PasswordFlow.State(), w.flow.state.value)
        }
        // The toggle went off: back to the profile, never to the entry screen.
        val off = PasswordWorld(on = false)
        val closed = off.forgot(off.account)
        assertTrue(closed.finished.value)
        assertTrue(navsOf(closed).isEmpty())
    }

    @Test
    fun `(RF-IDF-SENHA-002, RF-IDF-SENHA-009) C01 a screen opened again without its code, or with the toggle off, starts over`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        assertEquals(listOf(AccountNav(MfpRoute.Intro, reset = true)), navsOf(ConfirmEmailViewModel(w, w, w.flow, FakeSessionProvider(session = null))))
        assertEquals(listOf(AccountNav(MfpRoute.PasswordForgot)), navsOf(NewPasswordViewModel(w, w, w.flow, FakeSessionProvider(session = null))))
        val off = PasswordWorld(on = false)
        assertEquals(listOf(AccountNav(MfpRoute.Intro, reset = true)), navsOf(off.create()))
        assertEquals(listOf(AccountNav(MfpRoute.Intro, reset = true)), navsOf(off.forgot()))
    }

    @Test
    fun `(RF-IDF-SENHA-002) C01 without a connection the new account is registered on the next try`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        w.confirm()
        w.flow.signedIn("u-ana")
        val gateway = FakeAccountGateway(context = null).apply { failNext = MfpError.Network() }
        val start = AccountStartViewModel(AccountUseCases(gateway), StoredFamily.None, w.flow, FakeSessionProvider(Session("u-ana", null, null)))
        val opened = navsOf(start)
        advanceUntilIdle()
        assertTrue(start.failed.value)
        start.retry()
        advanceUntilIdle()
        assertEquals(CURRENT_TERMS_VERSION, gateway.acceptedVersion)
        assertEquals(listOf(AccountNav(MfpRoute.FamilyCreate, reset = true)), opened)
    }

    @Test
    fun `(RF-IDF-SENHA-007) C03 checks the current password, changes it and signs in with the new one, once`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.changePassword()
        vm.setCurrent("senha antiga")
        vm.setPassword(GOOD_PASSWORD)
        vm.submit()
        vm.submit()
        advanceUntilIdle()
        vm.submit()
        advanceUntilIdle()
        assertEquals(listOf("check senha antiga", "change senha antiga $GOOD_PASSWORD", "enter $ANA $GOOD_PASSWORD"), w.calls)
        assertTrue(vm.finished.value && w.change.changed.value && !vm.busy.value)
    }

    @Test
    fun `(RF-IDF-SENHA-007) C03 the password changed even when the sign-in with the new one fails`() = runTest(main.dispatcher) {
        val w = PasswordWorld().refusing(PasswordRefusal.Failed)
        val vm = w.changePassword()
        vm.setCurrent("senha antiga")
        vm.setPassword(GOOD_PASSWORD)
        vm.submit()
        advanceUntilIdle()
        assertTrue(vm.finished.value && w.change.changed.value)
        assertNull(vm.problem.value)
    }

    @Test
    fun `(RF-IDF-SENHA-007) C04 a wrong or empty current password is told on the field, and nothing changes`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.changePassword()
        vm.setPassword(GOOD_PASSWORD)
        vm.submit()
        assertEquals(PasswordProblem.CurrentWrong, vm.problem.value)
        assertTrue(w.calls.isEmpty())
        vm.setCurrent("errada")
        assertNull(vm.problem.value)
        val told = listOf(
            PasswordConfirmation.Wrong to PasswordProblem.CurrentWrong,
            PasswordConfirmation.TooManyAttempts to PasswordProblem.TooManyAttempts,
            PasswordConfirmation.Failed to PasswordProblem.Failed,
        )
        for ((answer, problem) in told) {
            w.current = answer
            vm.submit()
            advanceUntilIdle()
            assertEquals(problem, vm.problem.value)
        }
        assertTrue(w.calls.all { it.startsWith("check") })
        assertFalse(vm.finished.value || w.change.changed.value)
    }

    @Test
    fun `(RF-IDF-SENHA-005, RF-IDF-SENHA-007) C04 a new password that is short, the e-mail or common is refused`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        val vm = w.changePassword()
        vm.setCurrent("senha antiga")
        for ((typed, problem) in listOf("curta" to PasswordProblem.PasswordLength, ANA to PasswordProblem.PasswordEqualsEmail)) {
            vm.setPassword(typed)
            vm.submit()
            assertEquals(problem, vm.problem.value)
        }
        assertTrue(w.calls.isEmpty())
        vm.setPassword(GOOD_PASSWORD)
        for (problem in listOf(PasswordProblem.PasswordCommon, PasswordProblem.CurrentWrong, PasswordProblem.Failed)) {
            w.answering = problem
            vm.submit()
            advanceUntilIdle()
            assertEquals(problem, vm.problem.value)
        }
        assertFalse(vm.finished.value)
    }

    @Test
    fun `(RF-IDF-SENHA-007) C02 the screen closes for an account without a password, or with the sign-in with it off`() = runTest(main.dispatcher) {
        val w = PasswordWorld()
        assertFalse(w.changePassword().finished.value)
        assertTrue(PasswordWorld(on = false).changePassword().finished.value)
        val google = FakeSessionProvider(Session("u-ana", null, null, email = ANA))
        assertTrue(ChangePasswordViewModel(google, w, w, PasswordChange(google, w)).finished.value)
    }
}
