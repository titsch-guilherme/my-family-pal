package com.myfamilypal.feature.account

import com.myfamilypal.core.testing.EN_US
import com.myfamilypal.core.testing.PT_BR
import com.myfamilypal.core.testing.withLocale
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.config.LegalPage
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.StoredFamily
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.account.adapters.inbound.AccountBaseViewModel
import com.myfamilypal.feature.account.adapters.inbound.AccountNav
import com.myfamilypal.feature.account.adapters.inbound.AccountStartViewModel
import com.myfamilypal.feature.account.adapters.inbound.IntroViewModel
import com.myfamilypal.feature.account.adapters.inbound.ProfileViewModel
import com.myfamilypal.feature.account.adapters.inbound.TermsViewModel
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.account.domain.StartDestination
import com.myfamilypal.feature.account.domain.AccountRules
import com.myfamilypal.feature.account.domain.LegalVersions
import com.myfamilypal.feature.account.adapters.outbound.HttpAccountGateway
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import com.myfamilypal.feature.account.domain.AccountGateway
import com.myfamilypal.feature.account.domain.AccountReading
import com.myfamilypal.core.common.MfpResult
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

@OptIn(ExperimentalCoroutinesApi::class)
class AccountTest {
    private val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)

    @Test
    fun `(RF-LND-LEGAL-002) C02 os links do aceite abrem as páginas públicas do mesmo ambiente`() {
        val vm = withLocale(PT_BR) { TermsViewModel(AccountUseCases(FakeAccountGateway()), FakeSessionProvider(), config) }
        assertEquals("https://dev.my-family-pal.com/pt-br/terms/", vm.termsUrl)
        assertEquals("https://dev.my-family-pal.com/pt-br/privacy/", vm.policyUrl)
        assertEquals("https://dev.my-family-pal.com/pt-br/privacy/#dependents", config.legalUrl(LegalPage.Privacy, "dependents", PT_BR))
        // en-US is the primary language: no prefix (RNF-LANDING-I18N-001).
        val en = withLocale(EN_US) { TermsViewModel(AccountUseCases(FakeAccountGateway()), FakeSessionProvider(), config) }
        assertEquals("https://dev.my-family-pal.com/terms/", en.termsUrl)
        assertEquals("https://dev.my-family-pal.com/privacy/#dependents", config.legalUrl(LegalPage.Privacy, "dependents", EN_US))
    }

    @get:Rule val main = MainDispatcherRule()

    private val noFamily = AccountContext("u-1", "Casey Lima", null)

    private fun TestScope.navs(vm: AccountBaseViewModel): List<AccountNav> {
        val list = mutableListOf<AccountNav>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.navigation.collect { list += it } }
        return list
    }

    private fun TestScope.startWith(context: AccountContext?): AccountNav {
        val vm = AccountStartViewModel(AccountUseCases(FakeAccountGateway(context)))
        val navs = navs(vm)
        advanceUntilIdle()
        return navs.single()
    }

    @Test
    fun `(RF-IDF-AUTH-003) C01 entrar com Google segue para o destino da conta`() = runTest(main.dispatcher) {
        val vm = IntroViewModel(FakeSessionProvider(session = null), introConfig)
        val navs = navs(vm)
        vm.signIn()
        advanceUntilIdle()
        assertEquals(AccountNav(MfpRoute.AccountStart, reset = true), navs.single())
    }

    @Test
    fun `(RF-IDF-AUTH-007) C01 cancelar o login volta sem erro`() = runTest(main.dispatcher) {
        val session = FakeSessionProvider(session = null).apply { nextSignIn = SignInOutcome.Cancelled }
        val vm = IntroViewModel(session, introConfig)
        val navs = navs(vm)
        vm.signIn()
        advanceUntilIdle()
        assertTrue(navs.isEmpty())
        assertNull(vm.outcome.value)
    }

    @Test
    fun `(RF-IDF-AUTH-009) C01 conta não convidada no ambiente dev vê o aviso`() = runTest(main.dispatcher) {
        val session = FakeSessionProvider(session = null).apply { nextSignIn = SignInOutcome.Restricted }
        val vm = IntroViewModel(session, introConfig)
        vm.signIn()
        advanceUntilIdle()
        assertEquals(SignInOutcome.Restricted, vm.outcome.value)
    }

    @Test
    fun `(RF-IDF-AUTH-005) primeiro acesso vai para os termos`() = runTest(main.dispatcher) {
        assertEquals(AccountNav(MfpRoute.AccountTerms, reset = true), startWith(null))
    }

    @Test
    fun `(RF-IDF-AUTH-005) C03 conta sem família vai para "Criar sua família"`() = runTest(main.dispatcher) {
        assertEquals(AccountNav(MfpRoute.FamilyCreate, reset = true), startWith(noFamily))
    }

    @Test
    fun `(RF-IDF-AUTH-005) C01 conta com família vai para o início`() = runTest(main.dispatcher) {
        assertEquals(AccountNav(MfpRoute.Home, reset = true), startWith(FakeAccountGateway().context))
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 aceitar cria a conta com a versão aceita`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(null)
        val vm = TermsViewModel(AccountUseCases(gateway), FakeSessionProvider(), config)
        val navs = navs(vm)
        advanceUntilIdle()
        vm.accept()
        advanceUntilIdle()
        assertEquals(CURRENT_TERMS_VERSION, gateway.acceptedVersion)
        assertEquals(AccountNav(MfpRoute.FamilyCreate, reset = true), navs.single())
        // The mark of the new account belongs to the session that accepted (review of PR 219).
        assertEquals("user-1", com.myfamilypal.core.common.NewAccount.userId)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 aceitar espera a leitura alcançar a conta nova antes de seguir`() = runTest(main.dispatcher) {
        // Manual test of 2026-12-13 (B8): GetMyContext still had no account right after RegisterUserAccount, and
        // "Criar sua família" sent the person back to the terms.
        var registered = false
        var readsAfter = 0
        val account = AccountContext(userId = "u-1", displayName = "Guilherme", familyName = null, termsAcceptedVersion = CURRENT_TERMS_VERSION)
        val lagging = object : AccountGateway {
            override suspend fun getMyContext(): MfpResult<AccountContext?> = MfpResult.Success(if (registered && ++readsAfter > 2) account else null)
            override suspend fun registerUserAccount(termsVersion: String): MfpResult<Unit> = MfpResult.Success(Unit).also { registered = true }
            override suspend fun deleteUserAccount(): MfpResult<Unit> = MfpResult.Success(Unit)
        }
        val waits = mutableListOf<Long>()
        assertIs<MfpResult.Success<StartDestination>>(AccountUseCases(lagging) { waits += it }.acceptTerms(CURRENT_TERMS_VERSION))
        assertEquals(3, readsAfter)
        assertEquals(2, waits.size)
        assertEquals(false, com.myfamilypal.core.common.NewAccount.awaitingRead)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 sem conta, a tela mostra e envia a versão que o serviço diz, mais nova que a do app (DIV-2765)`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(null).apply { termsWithoutAccount = "terms-0.2+privacy-0.3" }
        val vm = TermsViewModel(AccountUseCases(gateway), FakeSessionProvider(), config)
        val navs = navs(vm)
        advanceUntilIdle()
        assertEquals(LegalVersions("0.2", "0.3"), vm.versions.value)
        assertEquals(false, vm.newVersion.value)
        vm.accept()
        advanceUntilIdle()
        assertEquals("terms-0.2+privacy-0.3", gateway.acceptedVersion)
        assertEquals(AccountNav(MfpRoute.FamilyCreate, reset = true), navs.single())
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 o 404 sem conta traz a versão em vigor, e sem ela vale a deste build`() = runTest(main.dispatcher) {
        suspend fun read(extra: String): AccountReading {
            val body = """{"type":"about:blank","title":"x","status":404,"code":"account-not-registered"$extra}"""
            val engine = MockEngine { respond(body, HttpStatusCode.NotFound, headersOf(HttpHeaders.ContentType, "application/problem+json")) }
            return assertIs<MfpResult.Success<AccountReading>>(HttpAccountGateway(ApiClient(MfpHttpClient.create(config, FakeSessionProvider(), engine))).readAccount()).value
        }
        assertEquals(AccountReading(null, "terms-0.2+privacy-0.2"), read(""","currentTermsVersion":"terms-0.2+privacy-0.2""""))
        assertEquals(CURRENT_TERMS_VERSION, AccountRules.termsInForce(read("")))
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 o destino vem da leitura que mostra o aceite, mesmo que a anterior tenha falhado (DIV-2764)`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(AccountContext("u-1", "Guilherme Silva", "Família de Guilherme", "m-1", termsAcceptedVersion = "terms-0.0+privacy-0.0"))
        val vm = TermsViewModel(AccountUseCases(gateway), FakeSessionProvider(), config)
        val navs = navs(vm)
        advanceUntilIdle()
        gateway.failNext = MfpError.Network()
        vm.accept()
        advanceUntilIdle()
        assertEquals(AccountNav(MfpRoute.Home, reset = true), navs.single())
    }

    // E2E journey 01 against dev (2026-12-14): the read model took 9.5 s, longer than every wait here.
    @Test
    fun `(RF-IDF-AUTH-011) C01 se a leitura nao alcanca a conta nas esperas, a tela seguinte fica sabendo que a conta existe`() = runTest(main.dispatcher) {
        com.myfamilypal.core.common.NewAccount.awaitingRead = false
        val never = object : AccountGateway {
            override suspend fun getMyContext(): MfpResult<AccountContext?> = MfpResult.Success(null)
            override suspend fun registerUserAccount(termsVersion: String): MfpResult<Unit> = MfpResult.Success(Unit)
            override suspend fun deleteUserAccount(): MfpResult<Unit> = MfpResult.Success(Unit)
        }
        assertIs<MfpResult.Success<StartDestination>>(AccountUseCases(never) { }.acceptTerms(CURRENT_TERMS_VERSION))
        assertEquals(true, com.myfamilypal.core.common.NewAccount.awaitingRead)
        com.myfamilypal.core.common.NewAccount.awaitingRead = false
    }

    @Test
    fun `(RF-IDF-AUTH-011) C02 recusar sai da conta e não cria nada`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(null)
        val session = FakeSessionProvider()
        val vm = TermsViewModel(AccountUseCases(gateway), session, config)
        val navs = navs(vm)
        vm.refuse()
        assertTrue(vm.refused.value)
        vm.backToStart()
        advanceUntilIdle()
        assertNull(gateway.context)
        assertEquals(1, session.signOuts)
        assertEquals(AccountNav(MfpRoute.Intro, reset = true), navs.single())
    }

    @Test
    fun `(RF-IDF-AUTH-008) com família, o perfil é o do membro`() = runTest(main.dispatcher) {
        val vm = ProfileViewModel(AccountUseCases(FakeAccountGateway()), FakeSessionProvider())
        val navs = navs(vm)
        advanceUntilIdle()
        assertEquals(AccountNav(MfpRoute.FamilyMember("m-guilherme")), navs.single())
    }

    private class Stored(var member: String?, var family: Boolean = member != null) : StoredFamily {
        override suspend fun exists() = family
        override suspend fun remember(mayOpen: Boolean) {
            family = mayOpen
        }
        override suspend fun ownProfileId(): String? = member
        override suspend fun forget() {
            family = false
            member = null
        }
    }

    private fun TestScope.offlineProfile(error: MfpError, stored: String?): Pair<ProfileViewModel, List<AccountNav>> {
        val gateway = FakeAccountGateway().apply { failNext = error }
        val vm = ProfileViewModel(AccountUseCases(gateway), FakeSessionProvider(), Stored(stored))
        val navs = navs(vm)
        advanceUntilIdle()
        return vm to navs
    }

    @Test
    fun `(RF-APP-DADOS-003) sem conexão, abre o perfil guardado do membro (DIV-2166)`() = runTest(main.dispatcher) {
        val (vm, navs) = offlineProfile(MfpError.Network(), stored = "m-guilherme")
        assertEquals(AccountNav(MfpRoute.FamilyMember("m-guilherme")), navs.single())
        assertEquals(ProfileViewModel.State.Loading, vm.state.value)
    }

    @Test
    fun `(RF-APP-DADOS-003) sem perfil guardado, ou se o serviço falhou, mostra o erro (DIV-2166)`() = runTest(main.dispatcher) {
        for ((error, stored) in listOf(MfpError.Network() to null, MfpError.Unknown() to "m-guilherme")) {
            val (vm, navs) = offlineProfile(error, stored)
            assertEquals(ProfileViewModel.State.Failed, vm.state.value)
            assertEquals(emptyList(), navs)
        }
    }

    @Test
    fun `(RF-APP-DADOS-003) a leitura da conta sem família apaga o perfil guardado (DIV-2166)`() = runTest(main.dispatcher) {
        for ((context, kept) in listOf(noFamily to null, null to null, noFamily.copy(memberId = "m-1") to "m-1")) {
            val stored = Stored("m-1")
            ProfileViewModel(AccountUseCases(FakeAccountGateway(context)), FakeSessionProvider(), stored)
            advanceUntilIdle()
            assertEquals(kept, stored.member)
        }
    }

    @Test
    fun `(RF-IDF-AUTH-008) C01 sair encerra a sessão e volta à introdução`() = runTest(main.dispatcher) {
        val session = FakeSessionProvider()
        val vm = ProfileViewModel(AccountUseCases(FakeAccountGateway(noFamily)), session)
        val navs = navs(vm)
        advanceUntilIdle()
        assertIs<ProfileViewModel.State.Ready>(vm.state.value)
        vm.signOut()
        advanceUntilIdle()
        assertEquals(1, session.signOuts)
        assertEquals(AccountNav(MfpRoute.Intro, reset = true), navs.single())
    }

    @Test
    fun `(RF-IDF-AUTH-010) C01 exclui a conta e sai`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(noFamily)
        val session = FakeSessionProvider()
        val vm = ProfileViewModel(AccountUseCases(gateway), session)
        advanceUntilIdle()
        vm.deleteAccount()
        advanceUntilIdle()
        assertNull(gateway.context)
        assertEquals(1, session.signOuts)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C04 login antigo pede para entrar de novo`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(noFamily, recentSignIn = false)
        val vm = ProfileViewModel(AccountUseCases(gateway), FakeSessionProvider())
        advanceUntilIdle()
        vm.deleteAccount()
        advanceUntilIdle()
        assertTrue(vm.needsReauth.value)
        assertEquals(noFamily, gateway.context)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C02 reautenticação que falha mostra o aviso e nada é excluído (DIV-2140)`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(noFamily, recentSignIn = false)
        val session = FakeSessionProvider().apply { nextSignIn = SignInOutcome.Failed }
        val vm = ProfileViewModel(AccountUseCases(gateway), session)
        advanceUntilIdle()
        vm.reauthenticate()
        advanceUntilIdle()
        assertEquals(1, session.reauthentications)
        assertTrue(vm.error.value)
        assertEquals(noFamily, gateway.context)
    }

    @Test
    fun `(RF-IDF-AUTH-007) C02 falha de rede ou do provedor mostra o aviso, permite tentar de novo e não cria conta`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(null)
        val session = FakeSessionProvider(session = null).apply { nextSignIn = SignInOutcome.Failed }
        val vm = IntroViewModel(session, introConfig)
        val navs = navs(vm)
        vm.signIn()
        advanceUntilIdle()
        assertEquals(SignInOutcome.Failed, vm.outcome.value)
        assertTrue(navs.isEmpty())
        assertNull(session.session.value)
        // Nenhuma conta parcial: nada foi registrado no serviço.
        assertNull(gateway.context)
        assertNull(gateway.acceptedVersion)
        // Tentar de novo.
        session.nextSignIn = SignInOutcome.Success
        vm.signIn()
        advanceUntilIdle()
        assertNull(vm.outcome.value)
        assertEquals(AccountNav(MfpRoute.AccountStart, reset = true), navs.single())
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 com uma versão nova dos termos, o usuário aceita de novo para continuar`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(AccountContext("u-guilherme", "Guilherme Silva", "Família de Guilherme", "m-guilherme", termsAcceptedVersion = "terms-0.0+privacy-0.0"))
        val start = AccountStartViewModel(AccountUseCases(gateway))
        val startNavs = navs(start)
        advanceUntilIdle()
        assertEquals(AccountNav(MfpRoute.AccountTerms, reset = true), startNavs.single())
        val terms = TermsViewModel(AccountUseCases(gateway), FakeSessionProvider(), config)
        val termsNavs = navs(terms)
        advanceUntilIdle()
        terms.accept()
        advanceUntilIdle()
        assertEquals(CURRENT_TERMS_VERSION, gateway.acceptedVersion)
        assertEquals(CURRENT_TERMS_VERSION, gateway.context?.termsAcceptedVersion)
        assertEquals("Família de Guilherme", gateway.context?.familyName)
        // Who already has a family goes to the home, not to "Criar sua família".
        assertEquals(AccountNav(MfpRoute.Home, reset = true), termsNavs.single())
        // Com a versão atual aceita, a próxima abertura segue direto para o início.
        assertEquals(AccountNav(MfpRoute.Home, reset = true), startWith(gateway.context))
    }

    // cr01 IDF-003: the service says which version is in force; this build's constant is only a fallback.
    @Test
    fun `(RF-IDF-AUTH-011) C03 a versão em vigor vem do serviço - pede o aceite e envia a versão do serviço`() = runTest(main.dispatcher) {
        val served = "terms-0.2+privacy-0.2"
        val gateway = FakeAccountGateway(AccountContext("u-1", "Guilherme Silva", "Família de Guilherme", "m-1", termsAcceptedVersion = CURRENT_TERMS_VERSION, currentTermsVersion = served))
        assertEquals(AccountNav(MfpRoute.AccountTerms, reset = true), startWith(gateway.context))
        assertIs<MfpResult.Success<StartDestination>>(AccountUseCases(gateway) {}.acceptTerms(served))
        assertEquals(served, gateway.acceptedVersion)
        assertEquals(AccountNav(MfpRoute.Home, reset = true), startWith(gateway.context))
    }

    // DIV-2191: "Os termos mudaram" is for who already has an account; "Antes de começar", for who does not.
    @Test
    fun `(RF-IDF-AUTH-011) C03 a tela só diz que os termos mudaram a quem já tem conta`() = runTest(main.dispatcher) {
        val old = AccountContext("u-1", "Guilherme Silva", "Família de Guilherme", "m-1", termsAcceptedVersion = "terms-0.0+privacy-0.0")
        val again = TermsViewModel(AccountUseCases(FakeAccountGateway(old)), FakeSessionProvider(), config)
        val first = TermsViewModel(AccountUseCases(FakeAccountGateway(null)), FakeSessionProvider(), config)
        assertNull(again.newVersion.value)
        advanceUntilIdle()
        assertEquals(true, again.newVersion.value)
        assertEquals(false, first.newVersion.value)
        again.accept()
        advanceUntilIdle()
        // Accepting reads the account again just before the screen is left: the text stays.
        assertEquals(true, again.newVersion.value)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 sem conseguir ler a conta, a tela volta ao começo, que oferece tentar de novo`() = runTest(main.dispatcher) {
        val vm = TermsViewModel(AccountUseCases(FakeAccountGateway().apply { failNext = MfpError.Network() }), FakeSessionProvider(), config)
        val navs = navs(vm)
        advanceUntilIdle()
        assertNull(vm.newVersion.value)
        assertEquals(listOf(AccountNav(MfpRoute.AccountStart, reset = true)), navs)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 recusar a versão nova sai da conta sem apagá-la`() = runTest(main.dispatcher) {
        val old = AccountContext("u-1", "Guilherme Silva", "Família de Guilherme", "m-1", termsAcceptedVersion = "terms-0.0+privacy-0.0")
        val gateway = FakeAccountGateway(old)
        val session = FakeSessionProvider()
        val vm = TermsViewModel(AccountUseCases(gateway), session, config)
        val navs = navs(vm)
        advanceUntilIdle()
        vm.refuse()
        advanceUntilIdle()
        assertEquals(false, vm.refused.value)
        assertEquals(1, session.signOuts)
        assertEquals(old, gateway.context)
        assertEquals(AccountNav(MfpRoute.Intro, reset = true), navs.single())
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 sem a versão do serviço vale a deste build`() {
        assertEquals(CURRENT_TERMS_VERSION, AccountRules.termsInForce(null))
        assertEquals(CURRENT_TERMS_VERSION, AccountRules.termsInForce(AccountReading(noFamily)))
        assertEquals(StartDestination.CreateFamily, AccountRules.startDestination(noFamily.copy(termsAcceptedVersion = CURRENT_TERMS_VERSION)))
    }

    @Test
    fun `(RF-IDF-AUTH-006) sem conexão, com a família guardada, o app abre no Início (DIV-2210)`() = runTest(main.dispatcher) {
        // The family is enough: the own profile may never have opened here.
        val vm = AccountStartViewModel(AccountUseCases(FakeAccountGateway().apply { failNext = MfpError.Network() }), Stored(member = null, family = true))
        val navs = navs(vm)
        advanceUntilIdle()
        assertEquals(AccountNav(MfpRoute.Home, reset = true), navs.single())
        assertFalse(vm.failed.value)
    }

    @Test
    fun `(RF-IDF-AUTH-006) sem nada guardado, ou com outra falha, o app não abre no Início (DIV-2210)`() = runTest(main.dispatcher) {
        for ((error, family) in listOf(MfpError.Network() to false, MfpError.Unknown() to true, MfpError.Forbidden("account-blocked") to true)) {
            val vm = AccountStartViewModel(AccountUseCases(FakeAccountGateway().apply { failNext = error }), Stored(member = null, family = family))
            val navs = navs(vm)
            advanceUntilIdle()
            assertTrue(vm.failed.value, "$error")
            assertEquals(emptyList(), navs)
        }
    }

    @Test
    fun `(RF-IDF-AUTH-006) conta sem família apaga o que estava guardado e vai para criar a família (DIV-2210)`() = runTest(main.dispatcher) {
        val stored = Stored("m-1")
        val vm = AccountStartViewModel(AccountUseCases(FakeAccountGateway(noFamily.copy(termsAcceptedVersion = CURRENT_TERMS_VERSION))), stored)
        val navs = navs(vm)
        advanceUntilIdle()
        assertEquals(AccountNav(MfpRoute.FamilyCreate, reset = true), navs.single())
        assertFalse(stored.exists())
    }

    @Test
    fun `(RF-IDF-AUTH-006) a leitura da conta com família fica marcada, na abertura e na tela da conta (DIV-2210)`() = runTest(main.dispatcher) {
        val opened = Stored(member = null)
        AccountStartViewModel(AccountUseCases(FakeAccountGateway()), opened)
        val profile = Stored(member = null)
        ProfileViewModel(AccountUseCases(FakeAccountGateway()), FakeSessionProvider(), profile)
        advanceUntilIdle()
        assertTrue(opened.exists())
        assertTrue(profile.exists())
        assertNull(opened.ownProfileId())
    }

    @Test
    fun `(RF-IDF-AUTH-011) C03 com termos novos por aceitar, abrir sem conexão não pula o aceite (DIV-2210)`() = runTest(main.dispatcher) {
        val stored = Stored("m-guilherme")
        val outdated = AccountContext("u-guilherme", "Guilherme Silva", "Família de Guilherme", "m-guilherme", termsAcceptedVersion = CURRENT_TERMS_VERSION, currentTermsVersion = "terms-0.2+privacy-0.2")
        val gateway = FakeAccountGateway(outdated)
        AccountStartViewModel(AccountUseCases(gateway), stored)
        advanceUntilIdle()
        assertFalse(stored.exists())
        // Only the mark leaves, and the account screen, which reads the same account, does not put it back.
        assertEquals("m-guilherme", stored.ownProfileId())
        ProfileViewModel(AccountUseCases(gateway), FakeSessionProvider(), stored)
        advanceUntilIdle()
        assertFalse(stored.exists())
        gateway.failNext = MfpError.Network()
        val offline = AccountStartViewModel(AccountUseCases(gateway), stored)
        val navs = navs(offline)
        advanceUntilIdle()
        assertTrue(offline.failed.value)
        assertEquals(emptyList(), navs)
    }

    @Test
    fun `falha de rede ao abrir a conta permite tentar de novo`() = runTest(main.dispatcher) {
        val gateway = FakeAccountGateway(noFamily).apply { failNext = MfpError.Network() }
        val vm = AccountStartViewModel(AccountUseCases(gateway))
        val navs = navs(vm)
        advanceUntilIdle()
        assertTrue(vm.failed.value)
        vm.retry()
        advanceUntilIdle()
        assertEquals(AccountNav(MfpRoute.FamilyCreate, reset = true), navs.single())
    }
}

private val introConfig = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)
