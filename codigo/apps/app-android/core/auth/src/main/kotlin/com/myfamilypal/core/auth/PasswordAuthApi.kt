package com.myfamilypal.core.auth

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.longOrNull
import kotlinx.serialization.json.put
import kotlinx.serialization.json.putJsonObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

/** Cognito answered no to an e-mail and password, or to a confirmation code. */
class PasswordRefusedException(val reason: PasswordRefusal) : RuntimeException("Cognito refused: $reason")

/**
 * Public operations of the Cognito API behind the e-mail and password sign-in (ADR-0071): no AWS credentials. Tokens
 * issued here are refreshed here too. A blocked account, which Cognito only tells after the right password, throws
 * [AccountBlockedException].
 */
interface PasswordAuthApi {
    /** Throws [PasswordRefusedException] with the reason of a refusal. */
    suspend fun signIn(email: String, password: String): TokenResponse

    /** `null` when refused: the session ended. A passing failure of Cognito throws [TokenEndpointUnavailableException]. */
    suspend fun refresh(refreshToken: String): TokenResponse?

    /** Throws [PasswordRefusedException] with the reason of a refusal. */
    suspend fun confirmSignUp(email: String, code: String)
}

class HttpPasswordAuthApi(private val config: CognitoConfig) : PasswordAuthApi {
    private val endpoint: String? = regionOf(config.domain)?.let { "https://cognito-idp.$it.amazonaws.com/" }

    override suspend fun signIn(email: String, password: String): TokenResponse {
        val answer = initiate("USER_PASSWORD_AUTH", mapOf("USERNAME" to usernameOf(email), "PASSWORD" to password))
        if (!answer.ok) throw refused(answer.body)
        // A challenge (new password, MFA) is not a session either: no account of the app has one.
        return parse(answer.body) ?: throw PasswordRefusedException(PasswordRefusal.WrongCredentials)
    }

    override suspend fun refresh(refreshToken: String): TokenResponse? {
        val answer = initiate("REFRESH_TOKEN_AUTH", mapOf("REFRESH_TOKEN" to refreshToken))
        if (answer.ok) return parse(answer.body)
        if (AccountBlockedException.isRefusal(answer.body)) throw AccountBlockedException()
        if (!TokenEndpointUnavailableException.isRefusal(answer.status, answer.body)) throw TokenEndpointUnavailableException(answer.status)
        return null
    }

    override suspend fun confirmSignUp(email: String, code: String) {
        val answer = call("ConfirmSignUp", buildJsonObject {
            put("ClientId", config.clientId)
            put("Username", usernameOf(email))
            put("ConfirmationCode", code.trim())
        })
        if (!answer.ok) throw refused(answer.body)
    }

    private suspend fun initiate(flow: String, parameters: Map<String, String>): Answer = call("InitiateAuth", buildJsonObject {
        put("AuthFlow", flow)
        put("ClientId", config.clientId)
        putJsonObject("AuthParameters") { parameters.forEach { (name, value) -> put(name, value) } }
    })

    private class Answer(val status: Int, val body: String) {
        val ok: Boolean get() = status in 200..299
    }

    private suspend fun call(operation: String, body: JsonObject): Answer = withContext(Dispatchers.IO) {
        val connection = URL(endpoint ?: throw PasswordRefusedException(PasswordRefusal.Failed)).openConnection() as HttpURLConnection
        try {
            connection.requestMethod = "POST"
            connection.doOutput = true
            connection.connectTimeout = 15_000
            connection.readTimeout = 15_000
            connection.setRequestProperty("Content-Type", "application/x-amz-json-1.1")
            connection.setRequestProperty("X-Amz-Target", "AWSCognitoIdentityProviderService.$operation")
            connection.outputStream.use { it.write(body.toString().toByteArray()) }
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            Answer(status, stream?.bufferedReader()?.use { it.readText() }.orEmpty())
        } finally {
            connection.disconnect()
        }
    }

    companion object {
        /** E-mails are kept and compared in lower case, without spaces around (RN-IDF-SENHA-003). */
        fun usernameOf(email: String): String = email.trim().lowercase(Locale.ROOT)

        private val TYPE = Regex(""""__type"\s*:\s*"(?:[^"]*#)?([^"]+)"""")

        /** The exception of a refusal of `InitiateAuth` or `ConfirmSignUp`. */
        fun refused(body: String): RuntimeException =
            if (AccountBlockedException.isRefusal(body)) AccountBlockedException() else PasswordRefusedException(reasonOf(body))

        fun reasonOf(body: String): PasswordRefusal = when (TYPE.find(body)?.groupValues?.get(1)) {
            "LimitExceededException", "TooManyRequestsException", "TooManyFailedAttemptsException" -> PasswordRefusal.TooManyAttempts
            "UserNotConfirmedException" -> PasswordRefusal.NotConfirmed
            "CodeMismatchException" -> PasswordRefusal.CodeMismatch
            "ExpiredCodeException" -> PasswordRefusal.CodeExpired
            // Cognito tells its lock with the type of a wrong password.
            "NotAuthorizedException" -> if (body.contains("attempts exceeded", ignoreCase = true)) PasswordRefusal.TooManyAttempts else PasswordRefusal.WrongCredentials
            "UserNotFoundException", "PasswordResetRequiredException" -> PasswordRefusal.WrongCredentials
            // The sign-in trigger refuses for two reasons: the server toggle is off, or the account is not invited in dev.
            "UserLambdaValidationException" -> if (body.contains("disabled", ignoreCase = true)) PasswordRefusal.Failed else PasswordRefusal.NotInvited
            else -> PasswordRefusal.Failed
        }

        /** Region of a Cognito prefix domain (`https://<prefix>.auth.<region>.amazoncognito.com`); `null` for any other. */
        fun regionOf(domain: String): String? = Regex("""\.auth\.([a-z0-9-]+)\.amazoncognito\.com$""").find(domain.substringAfter("://").substringBefore('/'))?.groupValues?.get(1)

        /** `AuthenticationResult` of the answer; a challenge (no result) is a refusal. */
        fun parse(text: String): TokenResponse? {
            val result = runCatching { Json.parseToJsonElement(text).jsonObject["AuthenticationResult"] as? JsonObject }.getOrNull() ?: return null
            fun field(name: String) = (result[name] as? JsonPrimitive)?.content
            return TokenResponse(
                accessToken = field("AccessToken") ?: return null,
                idToken = field("IdToken"),
                refreshToken = field("RefreshToken"),
                expiresInSeconds = (result["ExpiresIn"] as? JsonPrimitive)?.longOrNull ?: 3600,
            )
        }
    }
}
