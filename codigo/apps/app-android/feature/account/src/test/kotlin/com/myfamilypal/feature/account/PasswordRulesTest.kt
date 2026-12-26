package com.myfamilypal.feature.account

import com.myfamilypal.core.common.FieldError
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.outbound.HttpPasswordGateway
import com.myfamilypal.feature.account.application.PasswordFlow
import com.myfamilypal.feature.account.domain.PasswordProblem
import com.myfamilypal.feature.account.domain.PasswordRules
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.TextContent
import io.ktor.http.headersOf
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Rules of a new password and the commands of the account with e-mail and password (RF-IDF-SENHA-001, -002, -004 and -005). */
class PasswordRulesTest {
    @Test
    fun `(RF-IDF-SENHA-005) C01 a password has from 10 to 64 characters`() {
        assertEquals(PasswordProblem.PasswordLength, PasswordRules.refusal("a".repeat(9), ANA))
        assertNull(PasswordRules.refusal("a".repeat(10), ANA))
        assertNull(PasswordRules.refusal("a".repeat(64), ANA))
        assertEquals(PasswordProblem.PasswordLength, PasswordRules.refusal("a".repeat(65), ANA))
    }

    @Test
    fun `(RF-IDF-SENHA-005) C02 any characters are accepted, and an emoji counts as one`() {
        assertNull(PasswordRules.refusal("só minúsculas", ANA))
        assertNull(PasswordRules.refusal("          ", ANA))
        assertNull(PasswordRules.refusal("🙂".repeat(10), ANA))
        assertEquals(PasswordProblem.PasswordLength, PasswordRules.refusal("🙂".repeat(9), ANA))
    }

    @Test
    fun `(RF-IDF-SENHA-005) C03 the e-mail, or its part before the at sign, is not a password`() {
        assertEquals(PasswordProblem.PasswordEqualsEmail, PasswordRules.refusal("Ana.Lima@Exemplo.com", " $ANA "))
        assertEquals(PasswordProblem.PasswordEqualsEmail, PasswordRules.refusal("ANA.LIMA.SILVA", "ana.lima.silva@exemplo.com"))
    }

    @Test
    fun `(RF-IDF-SENHA-001) C08 an e-mail has an address and a domain`() {
        assertTrue(PasswordRules.isEmail(" $ANA "))
        for (bad in listOf("", "ana", "ana@", "ana@exemplo", "ana lima@exemplo.com", "@exemplo.com")) assertFalse(PasswordRules.isEmail(bad), bad)
    }

    @Test
    fun `(RF-IDF-SENHA-002) C04 the code keeps six digits, and another one waits 60 seconds`() {
        assertEquals("482913", PasswordRules.codeOf("482 913-77"))
        assertFalse(PasswordRules.isCode("48291"))
        assertEquals(60, PasswordRules.resendWait(sentAt = 5_000, now = 5_000))
        assertEquals(48, PasswordRules.resendWait(sentAt = 5_000, now = 17_000))
        assertEquals(0, PasswordRules.resendWait(sentAt = 5_000, now = 65_000))
        assertEquals(0, PasswordRules.resendWait(sentAt = 0, now = 1_000_000))
        // The clock of the device went back: never more than one wait.
        assertEquals(60, PasswordRules.resendWait(sentAt = 90_000, now = 5_000))
    }

    @Test
    fun `(RF-IDF-SENHA-003) nothing that was typed goes to a log`() {
        val flow = PasswordFlow()
        flow.update { it.copy(name = "Ana Lima", email = ANA, password = GOOD_PASSWORD) }
        val text = flow.state.value.toString()
        assertTrue(listOf("Ana Lima", ANA, GOOD_PASSWORD).none(text::contains), text)
    }

    @Test
    fun `(RF-IDF-SENHA-001, RF-IDF-SENHA-002, RF-IDF-SENHA-004) the commands go without a session, with the e-mail trimmed`() = runTest {
        val sent = mutableListOf<String>()
        val gateway = gateway(HttpStatusCode.Accepted, """{"codeSent":true}""", sent)
        assertNull(gateway.signUp(" Ana Lima ", " $ANA ", GOOD_PASSWORD, "pt-BR"))
        assertNull(gateway.resendSignUpCode(" $ANA "))
        assertNull(gateway.requestPasswordCode(" $ANA "))
        assertNull(gateway.confirmPasswordReset(" $ANA ", "482913", GOOD_PASSWORD))
        assertEquals(
            listOf(
                """/api/family/v1/commands/SignUpWithPassword {"email":"$ANA","password":"$GOOD_PASSWORD","displayName":"Ana Lima","locale":"pt-BR"}""",
                """/api/family/v1/commands/ResendSignUpCode {"email":"$ANA"}""",
                """/api/family/v1/commands/RequestPasswordCode {"email":"$ANA"}""",
                """/api/family/v1/commands/ConfirmPasswordReset {"email":"$ANA","code":"482913","password":"$GOOD_PASSWORD"}""",
            ),
            sent,
        )
    }

    @Test
    fun `(RF-IDF-SENHA-005, RF-IDF-SENHA-006) each refusal of the service is told apart`() = runTest {
        val codes = mapOf(
            "dev-not-invited" to PasswordProblem.NotInvited,
            "too-many-attempts" to PasswordProblem.TooManyAttempts,
            "password-length" to PasswordProblem.PasswordLength,
            "password-equals-email" to PasswordProblem.PasswordEqualsEmail,
            "password-common" to PasswordProblem.PasswordCommon,
            "code-mismatch" to PasswordProblem.CodeMismatch,
            "code-expired" to PasswordProblem.CodeExpired,
            "anything-else" to PasswordProblem.Failed,
        )
        for ((code, problem) in codes) {
            val body = """{"type":"about:blank","title":"no","status":422,"code":"$code"}"""
            assertEquals(problem, gateway(HttpStatusCode.UnprocessableEntity, body).requestPasswordCode(ANA), code)
        }
        assertEquals(PasswordProblem.TooManyAttempts, HttpPasswordGateway.problemOf(MfpError.Server(429)))
        assertEquals(PasswordProblem.EmailInvalid, HttpPasswordGateway.problemOf(MfpError.Validation(listOf(FieldError("/email", "format")))))
        assertEquals(PasswordProblem.Failed, HttpPasswordGateway.problemOf(MfpError.Network()))
    }

    private fun gateway(status: HttpStatusCode, body: String, sent: MutableList<String> = mutableListOf()): HttpPasswordGateway {
        val engine = MockEngine { request ->
            assertNull(request.headers[HttpHeaders.Authorization])
            sent += "${request.url.encodedPath} ${(request.body as TextContent).text}"
            respond(body, status, headersOf(HttpHeaders.ContentType, if (status.value < 400) "application/json" else "application/problem+json"))
        }
        val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)
        return HttpPasswordGateway(ApiClient(MfpHttpClient.create(config, FakeSessionProvider(session = null, token = null), engine)))
    }
}
