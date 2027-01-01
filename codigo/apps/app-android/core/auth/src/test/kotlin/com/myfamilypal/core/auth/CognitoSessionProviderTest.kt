package com.myfamilypal.core.auth

import kotlinx.coroutines.async
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.yield
import java.util.Base64
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class CognitoSessionProviderTest {
    private val config = CognitoConfig("https://auth.example.com", "client-1", "com.myfamilypal.app.dev:/oauth2redirect")

    private fun jwt(claims: String): String {
        val enc = Base64.getUrlEncoder().withoutPadding()
        return "${enc.encodeToString("{}".toByteArray())}.${enc.encodeToString(claims.toByteArray())}.sig"
    }

    private class MemoryStore(var value: Tokens? = null) : TokenStore {
        override fun load() = value
        override fun save(tokens: Tokens?) { value = tokens }
    }

    private class FakeEndpoint(var next: TokenResponse?) : TokenEndpoint {
        val forms = mutableListOf<Map<String, String>>()
        val revoked = mutableListOf<String>()
        override suspend fun token(form: Map<String, String>): TokenResponse? = next.also { forms += form }
        override suspend fun revoke(refreshToken: String) { revoked += refreshToken }
    }

    private fun stateOf(url: String) = url.substringAfter("state=").substringBefore('&')

    @Test
    fun pkceMatchesTheRfc7636Example() {
        assertEquals("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM", Pkce.challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"))
    }

    @Test
    fun signInExchangesTheCodeAndReadsTheMfpClaims() = runTest {
        val access = jwt("""{"sub":"s-1","mfp:uid":"u-ana","mfp:memberships":"f-1:admin","exp":4102444800}""")
        val endpoint = FakeEndpoint(TokenResponse(access, "id", "refresh-1", 3600))
        var opened = ""
        val provider = CognitoSessionProvider(config, endpoint, MemoryStore(), { opened = it })
        val result = async { provider.signIn() }
        yield()
        assertTrue(opened.startsWith("https://auth.example.com/oauth2/authorize?"))
        assertTrue(opened.contains("identity_provider=Google") && opened.contains("code_challenge_method=S256"))
        AuthRedirects.deliver("com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Success, result.await())
        assertEquals(Session("u-ana", "f-1", "admin"), provider.session.value)
        assertEquals("abc", endpoint.forms.single()["code"])
        assertEquals(access, provider.accessToken())
    }

    @Test
    fun `(RF-IDF-AUTH-010) reauthentication asks for a fresh sign-in with prompt=login, the normal sign-in does not (cr01 IDF-002)`() = runTest {
        val access = jwt("""{"sub":"s-1","mfp:uid":"u-ana","exp":4102444800}""")
        var opened = ""
        val provider = CognitoSessionProvider(config, FakeEndpoint(TokenResponse(access, "id", "refresh-1", 3600)), MemoryStore(), { opened = it })
        val result = async { provider.reauthenticate() }
        yield()
        assertTrue(opened.contains("prompt=login") && opened.contains("identity_provider=Google"))
        AuthRedirects.deliver("com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Success, result.await())
        assertTrue(!provider.authorizeUrl("c", "s").contains("prompt="))
    }

    @Test
    fun `(RF-IDF-CONVITE-014) C03 another account is asked of the managed login and of Google, and takes the place of the first (DIV-2781)`() = runTest {
        val ana = Tokens(jwt("""{"sub":"s-1","mfp:uid":"u-ana","exp":4102444800}"""), null, "refresh-ana", Long.MAX_VALUE)
        val bia = jwt("""{"sub":"s-2","mfp:uid":"u-bia","exp":4102444800}""")
        var opened = ""
        val provider = CognitoSessionProvider(config, FakeEndpoint(TokenResponse(bia, null, "refresh-bia", 3600)), MemoryStore(ana), { opened = it })
        provider.signOut()
        val result = async { provider.signInWithAnotherAccount() }
        yield()
        assertTrue(opened.contains("prompt=login%20select_account") && opened.contains("identity_provider=Google"))
        AuthRedirects.deliver("com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Success, result.await())
        assertEquals("u-bia", provider.session.value?.userId)
    }

    @Test
    fun `(RF-IDF-CONVITE-014) C03 another account, cancelled at Google - the next sign-in still asks which one, until somebody is in (DIV-2781)`() = runTest {
        val bia = jwt("""{"sub":"s-2","mfp:uid":"u-bia","exp":4102444800}""")
        var opened = ""
        val provider = CognitoSessionProvider(config, FakeEndpoint(TokenResponse(bia, null, "refresh-bia", 3600)), MemoryStore(), { opened = it })
        val cancelled = async { provider.signInWithAnotherAccount() }
        yield()
        AuthRedirects.deliver("com.myfamilypal.app.dev:/oauth2redirect?error=access_denied&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Cancelled, cancelled.await())

        val again = async { provider.signIn() }
        yield()
        assertTrue(opened.contains("prompt=login%20select_account"), opened)
        AuthRedirects.deliver("com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Success, again.await())

        provider.signOut()
        val plain = async { provider.signIn() }
        yield()
        assertTrue(!opened.contains("prompt="), opened)
        AuthRedirects.onHostResumed()
        plain.await()
    }

    /** The outcome of a reauthentication that comes back with [response], over the session of [store]. */
    private suspend fun TestScope.reauthenticated(endpoint: FakeEndpoint, store: MemoryStore): Pair<SignInOutcome, CognitoSessionProvider> {
        var opened = ""
        val provider = CognitoSessionProvider(config, endpoint, store, { opened = it })
        val result = async { provider.reauthenticate() }
        yield()
        AuthRedirects.deliver("com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=${stateOf(opened)}")
        return result.await() to provider
    }

    @Test
    fun `(RF-IDF-AUTH-010) C02 reauthentication with another account is refused and keeps the current session (DIV-2140)`() = runTest {
        val ana = Tokens(jwt("""{"sub":"s-1","mfp:uid":"u-ana","exp":4102444800}"""), null, "refresh-ana", Long.MAX_VALUE)
        val store = MemoryStore(ana)
        val other = jwt("""{"sub":"s-2","mfp:uid":"u-bia","exp":4102444800}""")
        val endpoint = FakeEndpoint(TokenResponse(other, null, "refresh-bia", 3600))
        val (outcome, provider) = reauthenticated(endpoint, store)
        assertEquals(SignInOutcome.Refused, outcome)
        assertEquals("u-ana", provider.session.value?.userId)
        assertEquals(ana.accessToken, provider.accessToken())
        assertEquals(ana, store.value)
        assertEquals(listOf("refresh-bia"), endpoint.revoked)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C02 reauthentication with the same account takes the new tokens (DIV-2140)`() = runTest {
        // The old token has no `mfp:uid`; the `sub` tells it is the same account.
        val store = MemoryStore(Tokens(jwt("""{"sub":"s-1","exp":4102444800}"""), null, "refresh-old", Long.MAX_VALUE))
        val fresh = jwt("""{"sub":"s-1","mfp:uid":"u-ana","exp":4102444800}""")
        val endpoint = FakeEndpoint(TokenResponse(fresh, null, "refresh-new", 3600))
        val (outcome, provider) = reauthenticated(endpoint, store)
        assertEquals(SignInOutcome.Success, outcome)
        assertEquals("u-ana", provider.session.value?.userId)
        assertEquals("refresh-new", store.value?.refreshToken)
        assertTrue(endpoint.revoked.isEmpty())
    }

    @Test
    fun closingTheTabIsACancelAndANotInvitedAccountIsRestricted() = runTest {
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(), {})
        val cancelled = async { provider.signIn() }
        yield()
        AuthRedirects.onHostResumed()
        assertEquals(SignInOutcome.Cancelled, cancelled.await())

        var opened = ""
        val restricted = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(), { opened = it })
        val outcome = async { restricted.signIn() }
        yield()
        AuthRedirects.deliver("x:/oauth2redirect?error=invalid_request&error_description=PreSignUp+failed+with+error+This+Google+account+was+not+invited&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Restricted, outcome.await())
        assertNull(restricted.session.value)
    }

    @Test
    fun `(RF-IDF-AUTH-006) C01-C02 an expired token is refreshed and a refused (revoked) refresh ends the session`() = runTest {
        val old = jwt("""{"sub":"u-1","exp":1}""")
        val fresh = jwt("""{"sub":"u-1","exp":4102444800}""")
        val store = MemoryStore(Tokens(old, null, "refresh-1", 1000))
        val endpoint = FakeEndpoint(TokenResponse(fresh, null, null, 3600))
        val provider = CognitoSessionProvider(config, endpoint, store, {}, now = { 10_000 })
        assertEquals(fresh, provider.accessToken())
        assertEquals("refresh-1", store.value?.refreshToken)

        store.value = Tokens(old, null, "refresh-2", 1000)
        val refused = CognitoSessionProvider(config, FakeEndpoint(null), store, {}, now = { 10_000 })
        assertNull(refused.accessToken())
        assertNull(refused.session.value)
        assertNull(store.value)
    }

    @Test
    fun signOutRevokesTheRefreshToken() = runTest {
        val endpoint = FakeEndpoint(null)
        val provider = CognitoSessionProvider(config, endpoint, MemoryStore(Tokens(jwt("""{"sub":"u-1","exp":4102444800}"""), null, "r-9", Long.MAX_VALUE)), {})
        provider.signOut()
        assertEquals(listOf("r-9"), endpoint.revoked)
        assertNull(provider.session.value)
    }

    private class FakePasswordApi(var next: TokenResponse?) : PasswordAuthApi {
        val signIns = mutableListOf<Pair<String, String>>()
        val refreshes = mutableListOf<String>()
        override suspend fun signIn(email: String, password: String): TokenResponse {
            signIns += email to password
            return next ?: throw PasswordRefusedException(PasswordRefusal.WrongCredentials)
        }
        override suspend fun refresh(refreshToken: String): TokenResponse? = next.also { refreshes += refreshToken }
        override suspend fun confirmSignUp(email: String, code: String) = Unit
    }

    @Test
    fun `(RF-IDF-TESTE-002, RF-IDF-SENHA-003) C02 the password sign-in gives the same session as the Google one`() = runTest {
        val access = jwt("""{"sub":"s-9","mfp:uid":"u-test","mfp:memberships":"","exp":4102444800}""")
        val api = FakePasswordApi(TokenResponse(access, null, "refresh-api", 3600))
        val store = MemoryStore()
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), store, {}, passwords = api)
        assertEquals(PasswordOutcome.Success, provider.signInWithPassword("e2e-x@e2e.my-family-pal.test", "uma-senha-sorteada"))
        assertEquals(listOf("e2e-x@e2e.my-family-pal.test" to "uma-senha-sorteada"), api.signIns)
        assertEquals(Session("u-test", null, null), provider.session.value)
        assertEquals(access, provider.accessToken())
        assertTrue(store.value?.viaApi == true)
    }

    @Test
    fun `(RF-IDF-TESTE-002) a refused password sign-in leaves no session`() = runTest {
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(), {}, passwords = FakePasswordApi(null))
        assertEquals(PasswordOutcome.Refused(PasswordRefusal.WrongCredentials), provider.signInWithPassword("e2e-x@e2e.my-family-pal.test", "errada"))
        assertNull(provider.session.value)
    }

    @Test
    fun `(RF-IDF-TESTE-003) a build without the password flow refuses the sign-in before any call`() = runTest {
        val endpoint = FakeEndpoint(TokenResponse(jwt("""{"sub":"u-1","exp":4102444800}"""), null, "r", 3600))
        val provider = CognitoSessionProvider(config, endpoint, MemoryStore(), {})
        assertEquals(PasswordOutcome.Refused(PasswordRefusal.Failed), provider.signInWithPassword("e2e-x@e2e.my-family-pal.test", "uma-senha-sorteada"))
        assertTrue(endpoint.forms.isEmpty())
        assertNull(provider.session.value)
    }

    @Test
    fun `(RF-IDF-TESTE-002, RF-IDF-SENHA-003) C02 a password session is kept between openings, refreshed through the API`() = runTest {
        val old = jwt("""{"sub":"u-1","exp":1}""")
        val fresh = jwt("""{"sub":"u-1","exp":4102444800}""")
        val store = MemoryStore(Tokens(old, null, "refresh-api", 1000, viaApi = true))
        val api = FakePasswordApi(TokenResponse(fresh, null, null, 3600))
        val endpoint = FakeEndpoint(null)
        val provider = CognitoSessionProvider(config, endpoint, store, {}, now = { 10_000 }, passwords = api)
        assertEquals(fresh, provider.accessToken())
        assertEquals(listOf("refresh-api"), api.refreshes)
        assertTrue(endpoint.forms.isEmpty())
        assertTrue(store.value?.viaApi == true)
    }

    /** The server refuses both while its toggle is off (RN-IDF-TESTE-009): no session starts, and the open one ends. */
    @Test
    fun `(RF-IDF-TESTE-003) C03 with the toggle off on the server the sign-in and the refresh are refused`() = runTest {
        val signIn = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(), {}, passwords = FakePasswordApi(null))
        assertTrue(signIn.signInWithPassword("e2e-x@e2e.my-family-pal.test", "uma-senha-sorteada") is PasswordOutcome.Refused)
        assertNull(signIn.session.value)

        val old = jwt("""{"sub":"u-1","exp":1}""")
        val store = MemoryStore(Tokens(old, null, "refresh-api", 1000, viaApi = true))
        val open = CognitoSessionProvider(config, FakeEndpoint(null), store, {}, now = { 10_000 }, passwords = FakePasswordApi(null))
        assertNull(open.accessToken())
        assertNull(store.value)
        assertNull(open.session.value)
    }

    @Test
    fun `(RF-IDF-TESTE-002) the Cognito API answer is read, and a challenge or an error is a refusal`() {
        val ok = HttpPasswordAuthApi.parse("""{"AuthenticationResult":{"AccessToken":"a","IdToken":"i","RefreshToken":"r","ExpiresIn":900,"TokenType":"Bearer"}}""")
        assertEquals(TokenResponse("a", "i", "r", 900), ok)
        assertNull(HttpPasswordAuthApi.parse("""{"ChallengeName":"NEW_PASSWORD_REQUIRED","Session":"s"}"""))
        assertNull(HttpPasswordAuthApi.parse("""{"__type":"NotAuthorizedException","message":"Incorrect username or password."}"""))
        assertNull(HttpPasswordAuthApi.parse("not json"))
        assertEquals("us-east-1", HttpPasswordAuthApi.regionOf("https://mfp-dev-auth.auth.us-east-1.amazoncognito.com"))
        assertNull(HttpPasswordAuthApi.regionOf("https://auth.dev.my-family-pal.com"))
    }

    @Test
    fun `(RF-IDF-SENHA-009) C01 the password sign-in only works while the toggle is on`() = runTest {
        val access = jwt("""{"sub":"s-9","mfp:uid":"u-test","exp":4102444800}""")
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(), {}, passwords = FakePasswordApi(TokenResponse(access, null, "r", 3600)))
        val toggle = kotlinx.coroutines.flow.MutableStateFlow(false)
        val login = ToggledPasswordLogin(provider, toggle)
        assertEquals(PasswordOutcome.Refused(PasswordRefusal.Failed), login.signInWithPassword("e2e-x@e2e.my-family-pal.test", "uma-senha-sorteada"))
        assertNull(provider.session.value)
        toggle.value = true
        assertEquals(PasswordOutcome.Success, login.signInWithPassword("e2e-x@e2e.my-family-pal.test", "uma-senha-sorteada"))
        assertEquals(false, NoPasswordLogin.available.value)
        assertEquals(PasswordOutcome.Refused(PasswordRefusal.Failed), NoPasswordLogin.signInWithPassword("a", "b"))
    }

    private val blockedText = "PreTokenGeneration failed with error The account is blocked. "
    private val live = Tokens(jwt("""{"sub":"u-1","exp":4102444800}"""), null, "r-9", Long.MAX_VALUE)

    /** Answers as Cognito does for a blocked account. */
    private class BlockedEndpoint : TokenEndpoint {
        val revoked = mutableListOf<String>()
        override suspend fun token(form: Map<String, String>): TokenResponse? = throw AccountBlockedException()
        override suspend fun revoke(refreshToken: String) { revoked += refreshToken }
    }

    @Test
    fun `(RF-IDF-AUTH-012) C01 a service refusal ends the session as blocked, erases the tokens and revokes the refresh token`() = runTest {
        val endpoint = FakeEndpoint(null)
        val store = MemoryStore(live)
        val provider = CognitoSessionProvider(config, endpoint, store, {})
        provider.block()
        assertTrue(provider.blocked.value)
        assertNull(provider.session.value)
        assertNull(store.value)
        assertNull(provider.accessToken())
        assertEquals(listOf("r-9"), endpoint.revoked)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C01 a refresh refused by the block ends the session as blocked`() = runTest {
        val store = MemoryStore(Tokens(jwt("""{"sub":"u-1","exp":1}"""), null, "refresh-1", 1000))
        val provider = CognitoSessionProvider(config, BlockedEndpoint(), store, {}, now = { 10_000 })
        assertNull(provider.accessToken())
        assertTrue(provider.blocked.value)
        assertNull(provider.session.value)
        assertNull(store.value)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C02 the block told in the redirect or by the token endpoint creates no session`() = runTest {
        var opened = ""
        val refusedByRedirect = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(), { opened = it })
        val first = async { refusedByRedirect.signIn() }
        yield()
        AuthRedirects.deliver("x:/oauth2redirect?error=invalid_request&error_description=${blockedText.replace(' ', '+')}&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Blocked, first.await())
        assertTrue(refusedByRedirect.blocked.value)
        assertNull(refusedByRedirect.session.value)

        val refusedByToken = CognitoSessionProvider(config, BlockedEndpoint(), MemoryStore(), { opened = it })
        val second = async { refusedByToken.signIn() }
        yield()
        AuthRedirects.deliver("x:/oauth2redirect?code=abc&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Blocked, second.await())
        assertTrue(refusedByToken.blocked.value)
    }

    @Test
    fun `(RF-IDF-AUTH-012) a reauthentication refused by the block keeps the session, for the account may be another one (DIV-2143)`() = runTest {
        var opened = ""
        val byRedirectStore = MemoryStore(live)
        val byRedirect = CognitoSessionProvider(config, FakeEndpoint(null), byRedirectStore, { opened = it })
        val first = async { byRedirect.reauthenticate() }
        yield()
        AuthRedirects.deliver("x:/oauth2redirect?error=invalid_request&error_description=${blockedText.replace(' ', '+')}&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Refused, first.await())

        val byTokenStore = MemoryStore(live)
        val byToken = CognitoSessionProvider(config, BlockedEndpoint(), byTokenStore, { opened = it })
        val second = async { byToken.reauthenticate() }
        yield()
        AuthRedirects.deliver("x:/oauth2redirect?code=abc&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Refused, second.await())

        for ((provider, store) in listOf(byRedirect to byRedirectStore, byToken to byTokenStore)) {
            assertTrue(!provider.blocked.value)
            assertEquals("u-1", provider.session.value?.userId)
            assertEquals(live, store.value)
        }

        // The current account is the blocked one: the next service request says so.
        byRedirect.block()
        assertTrue(byRedirect.blocked.value)
        assertNull(byRedirect.session.value)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C02 a redirect the app did not ask for cannot end the session`() = runTest {
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(live), {})
        val outcome = async { provider.reauthenticate() }
        yield()
        AuthRedirects.deliver("x:/oauth2redirect?error=invalid_request&error_description=${blockedText.replace(' ', '+')}&state=forged")
        assertEquals(SignInOutcome.Failed, outcome.await())
        assertTrue(!provider.blocked.value)
        assertEquals("u-1", provider.session.value?.userId)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C02 the right password of a blocked account is told as blocked`() = runTest {
        val passwords = object : PasswordAuthApi {
            override suspend fun signIn(email: String, password: String): TokenResponse = throw AccountBlockedException()
            override suspend fun refresh(refreshToken: String): TokenResponse? = null
            override suspend fun confirmSignUp(email: String, code: String) = Unit
        }
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(), {}, passwords = passwords)
        assertEquals(PasswordOutcome.Blocked, provider.signInWithPassword("a@example.test", "secret"))
        assertTrue(provider.blocked.value)
        assertNull(provider.session.value)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C06 after the block, a new sign-in opens the session again`() = runTest {
        var opened = ""
        val provider = CognitoSessionProvider(config, FakeEndpoint(TokenResponse(live.accessToken, null, "r-10", 3600)), MemoryStore(live), { opened = it })
        provider.block()
        val outcome = async { provider.signIn() }
        yield()
        AuthRedirects.deliver("x:/oauth2redirect?code=abc&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Success, outcome.await())
        assertEquals("u-1", provider.session.value?.userId)
        assertTrue(!provider.blocked.value)
    }

    @Test
    fun `(RF-IDF-AUTH-012) a refusal that arrives after the sign-out does not bring the blocked screen`() = runTest {
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(live), {})
        provider.signOut()
        provider.block()
        assertTrue(!provider.blocked.value)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C07 only the block message of Cognito counts as a block`() {
        assertTrue(AccountBlockedException.isRefusal("""{"__type":"UserLambdaValidationException","message":"$blockedText"}"""))
        assertTrue(!AccountBlockedException.isRefusal("""{"error":"invalid_grant"}"""))
        assertTrue(!AccountBlockedException.isRefusal("PreSignUp failed with error This Google account was not invited"))
    }

    private val live010 = Tokens(
        jwt("""{"sub":"s-1","mfp:uid":"u-ana","exp":4102444800}"""),
        jwt("""{"email":"ana@example.test","cognito:username":"ana","identities":[{"providerName":"Google"}]}"""),
        "refresh-ana",
        Long.MAX_VALUE,
    )

    private class AnswersPassword(val answer: () -> TokenResponse) : PasswordAuthApi {
        val signIns = mutableListOf<Pair<String, String>>()
        override suspend fun signIn(email: String, password: String): TokenResponse = answer().also { signIns += email to password }
        override suspend fun refresh(refreshToken: String): TokenResponse? = null
        override suspend fun confirmSignUp(email: String, code: String) = Unit
    }

    @Test
    fun `(RF-IDF-AUTH-010) C05 the right current password renews the session of the same account`() = runTest {
        val fresh = jwt("""{"sub":"s-1","mfp:uid":"u-ana","exp":4102444800,"auth_time":2}""")
        val store = MemoryStore(live010)
        val api = AnswersPassword { TokenResponse(fresh, live010.idToken, "refresh-new", 3600) }
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), store, {}, passwords = api)
        assertEquals(PasswordConfirmation.Confirmed, provider.confirmPassword("a-certa"))
        assertEquals(listOf("ana@example.test" to "a-certa"), api.signIns.toList())
        assertEquals(fresh, provider.accessToken())
    }

    @Test
    fun `(RF-IDF-AUTH-010) C06 a password that does not confirm keeps the session, and says why`() = runTest {
        val bia = jwt("""{"sub":"s-2","mfp:uid":"u-bia","exp":4102444800}""")
        val cases = listOf<Pair<PasswordConfirmation, () -> TokenResponse>>(
            PasswordConfirmation.Wrong to { throw PasswordRefusedException(PasswordRefusal.WrongCredentials) },
            PasswordConfirmation.TooManyAttempts to { throw PasswordRefusedException(PasswordRefusal.TooManyAttempts) },
            PasswordConfirmation.Failed to { throw PasswordRefusedException(PasswordRefusal.Failed) },
            PasswordConfirmation.Failed to { throw java.io.IOException("offline") },
            PasswordConfirmation.Refused to { throw AccountBlockedException() },
            PasswordConfirmation.Refused to { TokenResponse(bia, null, "refresh-bia", 3600) },
        )
        for ((expected, answer) in cases) {
            val store = MemoryStore(live010)
            val provider = CognitoSessionProvider(config, FakeEndpoint(null), store, {}, passwords = AnswersPassword(answer))
            assertEquals(expected, provider.confirmPassword("x"))
            assertEquals(live010, store.value)
            assertEquals("u-ana", provider.session.value?.userId)
            assertTrue(!provider.blocked.value)
        }
    }

    @Test
    fun `(RF-IDF-AUTH-010) C06 the refusals of Cognito are told apart`() {
        fun of(type: String, message: String = "") = HttpPasswordAuthApi.reasonOf("""{"__type":"$type","message":"$message"}""")
        assertEquals(PasswordRefusal.WrongCredentials, of("NotAuthorizedException", "Incorrect username or password."))
        assertEquals(PasswordRefusal.WrongCredentials, of("UserNotFoundException"))
        assertEquals(PasswordRefusal.TooManyAttempts, of("NotAuthorizedException", "Password attempts exceeded"))
        assertEquals(PasswordRefusal.TooManyAttempts, of("com.amazonaws#TooManyRequestsException"))
        assertEquals(PasswordRefusal.Failed, of("UserLambdaValidationException", "sign-in disabled"))
        assertEquals(PasswordRefusal.NotInvited, of("UserLambdaValidationException", "This account was not invited"))
        assertEquals(PasswordRefusal.NotConfirmed, of("UserNotConfirmedException"))
        assertEquals(PasswordRefusal.CodeMismatch, of("CodeMismatchException"))
        assertEquals(PasswordRefusal.CodeExpired, of("ExpiredCodeException"))
        assertEquals(PasswordRefusal.Failed, HttpPasswordAuthApi.reasonOf("not json"))
        assertTrue(HttpPasswordAuthApi.refused("""{"message":"$blockedText"}""") is AccountBlockedException)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C07 the ID token says whether the account has a password and Google`() {
        val access = live010.accessToken
        fun flags(idClaims: String) = Claims.session(access, jwt(idClaims)).let { it.hasPassword to it.hasGoogle }
        assertEquals(false to false, flags("""{"cognito:username":"Google_123","identities":[{"providerName":"Google"}]}"""))
        assertEquals(true to false, flags("""{"cognito:username":"ana"}"""))
        assertEquals(true to true, flags("""{"cognito:username":"ana","identities":[{"providerName":"Google"}]}"""))
        assertEquals(true to true, flags("""{"cognito:username":"ana","identities":"[{\"providerName\":\"Google\"}]"}"""))
        assertEquals(false to false, flags("{}"))
    }

    @Test
    fun `(RF-IDF-AUTH-010) C08 a reauthentication refused at Google keeps the session and is not a network failure`() = runTest {
        var opened = ""
        val provider = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(live010), { opened = it })
        val outcome = async { provider.reauthenticate() }
        yield()
        AuthRedirects.deliver("x:/oauth2redirect?error=access_denied&state=${stateOf(opened)}")
        assertEquals(SignInOutcome.Refused, outcome.await())
        assertEquals("u-ana", provider.session.value?.userId)
    }

    @Test
    fun `(RF-IDF-SENHA-002) C02 confirming the e-mail tells why the code was refused, and an account already confirmed looks like a wrong code`() = runTest {
        fun provider(refusal: Exception?) = CognitoSessionProvider(config, FakeEndpoint(null), MemoryStore(), {}, passwords = object : PasswordAuthApi {
            override suspend fun signIn(email: String, password: String): TokenResponse = error("not asked")
            override suspend fun refresh(refreshToken: String): TokenResponse? = null
            override suspend fun confirmSignUp(email: String, code: String) { refusal?.let { throw it } }
        })
        assertNull(provider(null).confirmSignUp("ana@example.test", "123456"))
        assertEquals(PasswordRefusal.CodeExpired, provider(PasswordRefusedException(PasswordRefusal.CodeExpired)).confirmSignUp("ana@example.test", "123456"))
        assertEquals(PasswordRefusal.CodeMismatch, provider(PasswordRefusedException(PasswordRefusal.WrongCredentials)).confirmSignUp("ana@example.test", "123456"))
        assertEquals(PasswordRefusal.Failed, provider(java.io.IOException("offline")).confirmSignUp("ana@example.test", "123456"))
    }

    @Test
    fun `(RF-IDF-SENHA-003) the e-mail goes to Cognito in lower case and without spaces`() {
        assertEquals("ana@example.test", HttpPasswordAuthApi.usernameOf(" Ana@Example.TEST "))
    }
}
