package com.myfamilypal.core.auth

import kotlinx.coroutines.test.runTest
import java.net.InetAddress
import java.net.ServerSocket
import java.util.Base64
import kotlin.concurrent.thread
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** What ends the session when the token refresh does not succeed, over real HTTP answers (DIV-2142). */
class TokenRefreshFailureTest {
    private class MemoryStore(var value: Tokens?) : TokenStore {
        override fun load() = value
        override fun save(tokens: Tokens?) { value = tokens }
    }

    private fun jwt(claims: String) = Base64.getUrlEncoder().withoutPadding().let { "${it.encodeToString("{}".toByteArray())}.${it.encodeToString(claims.toByteArray())}.sig" }

    private val expired = Tokens(jwt("""{"sub":"u-1","exp":1}"""), null, "refresh-1", 1000)

    /** Answers one request with [status] and [body], and gives the provider that refreshes against it. */
    private suspend fun refreshing(status: Int, body: String, check: suspend (CognitoSessionProvider, MemoryStore) -> Unit) {
        ServerSocket(0, 1, InetAddress.getLoopbackAddress()).use { server ->
            val answering = thread {
                server.accept().use { socket ->
                    val input = socket.getInputStream().buffered()
                    val head = StringBuilder()
                    while (!head.endsWith("\r\n\r\n")) head.append(input.read().toChar())
                    val length = Regex("(?i)content-length: (\\d+)").find(head)!!.groupValues[1].toInt()
                    repeat(length) { input.read() }
                    socket.getOutputStream().apply {
                        write("HTTP/1.1 $status X\r\nContent-Length: ${body.toByteArray().size}\r\nConnection: close\r\n\r\n$body".toByteArray())
                        flush()
                    }
                }
            }
            val store = MemoryStore(expired)
            val config = CognitoConfig("http://${server.inetAddress.hostAddress}:${server.localPort}", "client-1", "app:/oauth2redirect")
            val provider = CognitoSessionProvider(config, HttpTokenEndpoint(config), store, {}, now = { 10_000 })
            check(provider, store)
            answering.join(5_000)
        }
    }

    @Test
    fun `(RF-IDF-AUTH-006) C01 a passing failure of Cognito in the refresh keeps the session (DIV-2142)`() = runTest {
        for (status in listOf(429, 500, 503)) {
            refreshing(status, """{"error":"temporarily_unavailable"}""") { provider, store ->
                assertNull(provider.accessToken(), "status $status")
                assertNotNull(provider.session.value, "status $status")
                assertEquals(expired, store.value, "status $status")
            }
        }
    }

    @Test
    fun `(RF-IDF-AUTH-006) C01 an expired token without a connection keeps the session (DIV-2210)`() = runTest {
        // A port that was just closed: nobody answers.
        val port = ServerSocket(0, 1, InetAddress.getLoopbackAddress()).use { it.localPort }
        val store = MemoryStore(expired)
        val config = CognitoConfig("http://127.0.0.1:$port", "client-1", "app:/oauth2redirect")
        val provider = CognitoSessionProvider(config, HttpTokenEndpoint(config), store, {}, now = { 10_000 })
        assertNull(provider.accessToken())
        assertNotNull(provider.session.value)
        assertEquals(expired, store.value)
    }

    @Test
    fun `(RF-IDF-AUTH-006) C02 a refresh token that Cognito refuses ends the session`() = runTest {
        refreshing(400, """{"error":"invalid_grant"}""") { provider, store ->
            assertNull(provider.accessToken())
            assertNull(provider.session.value)
            assertNull(store.value)
        }
    }

    @Test
    fun `(RF-IDF-AUTH-006) C01 the throttling of InitiateAuth comes as a 400 and is not a refusal (DIV-2142)`() {
        assertFalse(TokenEndpointUnavailableException.isRefusal(400, """{"__type":"TooManyRequestsException","message":"Rate exceeded"}"""))
        assertTrue(TokenEndpointUnavailableException.isRefusal(400, """{"__type":"NotAuthorizedException","message":"Refresh Token has been revoked"}"""))
    }

    @Test
    fun `(RF-IDF-AUTH-006) C01 a failure of the token trigger in the refresh keeps the session (DIV-2785)`() = runTest {
        // `/oauth2/token`: the documentation does not say which `error` comes, so each one that could.
        for (error in listOf("invalid_request", "invalid_grant", "server_error")) {
            refreshing(400, """{"error":"$error","error_description":"PreTokenGeneration failed with error Timeout."}""") { provider, store ->
                assertNull(provider.accessToken(), error)
                assertNotNull(provider.session.value, error)
                assertEquals(expired, store.value, error)
            }
        }
        for (body in listOf(
            """{"__type":"UserLambdaValidationException","message":"PreTokenGeneration failed with error Timeout."}""",
            """{"__type":"UnexpectedLambdaException","message":"PreTokenGeneration invocation failed due to error Unhandled."}""",
            """{"__type":"InvalidLambdaResponseException","message":"Unrecognizable lambda output"}""",
            """{"__type":"InternalErrorException"}""",
            "",
        )) assertFalse(TokenEndpointUnavailableException.isRefusal(400, body), body)
    }

    @Test
    fun `(RF-IDF-AUTH-006) C02 a refusal on purpose of the token trigger ends the session (DIV-2785)`() = runTest {
        for (reason in listOf("This account is not invited to this environment.", "Password sign-in is disabled in this environment.")) {
            refreshing(400, """{"error":"invalid_request","error_description":"PreTokenGeneration failed with error $reason"}""") { provider, store ->
                assertNull(provider.accessToken(), reason)
                assertNull(provider.session.value, reason)
                assertNull(store.value, reason)
            }
            assertTrue(TokenEndpointUnavailableException.isRefusal(400, """{"__type":"UserLambdaValidationException","message":"PreTokenGeneration failed with error $reason"}"""))
        }
    }

    @Test
    fun `(RF-IDF-AUTH-006) C02 each refusal of the token ends the session`() {
        for (type in listOf("NotAuthorizedException", "UserNotFoundException", "com.amazonaws.cognito#NotAuthorizedException")) {
            assertTrue(TokenEndpointUnavailableException.isRefusal(400, """{"__type":"$type","message":"Refresh Token has expired"}"""), type)
        }
        for (error in listOf("invalid_grant", "invalid_client", "unauthorized_client")) {
            assertTrue(TokenEndpointUnavailableException.isRefusal(400, """{"error" : "$error"}"""), error)
        }
    }
}
