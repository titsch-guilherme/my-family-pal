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

/**
 * `InitiateAuth` of the Cognito API, for E2E test accounts (ADR-0066): public call, no AWS credentials. Tokens issued
 * here are refreshed here too. `null` for a wrong password, an unknown e-mail, a challenge or a refused refresh,
 * but a blocked account, which Cognito only tells after the right password: [AccountBlockedException].
 * A passing failure of Cognito throws [TokenEndpointUnavailableException]; a password that was not checked,
 * [PasswordNotCheckedException].
 */
interface PasswordAuthApi {
    suspend fun signIn(email: String, password: String): TokenResponse?

    suspend fun refresh(refreshToken: String): TokenResponse?
}

class HttpPasswordAuthApi(private val config: CognitoConfig) : PasswordAuthApi {
    private val endpoint: String? = regionOf(config.domain)?.let { "https://cognito-idp.$it.amazonaws.com/" }

    override suspend fun signIn(email: String, password: String): TokenResponse? =
        initiate(PASSWORD_FLOW, mapOf("USERNAME" to email.trim(), "PASSWORD" to password))

    override suspend fun refresh(refreshToken: String): TokenResponse? = initiate("REFRESH_TOKEN_AUTH", mapOf("REFRESH_TOKEN" to refreshToken))

    private suspend fun initiate(flow: String, parameters: Map<String, String>): TokenResponse? = withContext(Dispatchers.IO) {
        val url = endpoint ?: return@withContext null
        val body = buildJsonObject {
            put("AuthFlow", flow)
            put("ClientId", config.clientId)
            putJsonObject("AuthParameters") { parameters.forEach { (name, value) -> put(name, value) } }
        }.toString()
        val connection = URL(url).openConnection() as HttpURLConnection
        try {
            connection.requestMethod = "POST"
            connection.doOutput = true
            connection.connectTimeout = 15_000
            connection.readTimeout = 15_000
            connection.setRequestProperty("Content-Type", "application/x-amz-json-1.1")
            connection.setRequestProperty("X-Amz-Target", "AWSCognitoIdentityProviderService.InitiateAuth")
            connection.outputStream.use { it.write(body.toByteArray()) }
            if (connection.responseCode !in 200..299) {
                val refusal = connection.errorStream?.bufferedReader()?.use { it.readText() }.orEmpty()
                if (AccountBlockedException.isRefusal(refusal)) throw AccountBlockedException()
                if (flow == PASSWORD_FLOW && connection.responseCode == 400) PasswordNotCheckedException.of(refusal)?.let { throw it }
                if (!TokenEndpointUnavailableException.isRefusal(connection.responseCode, refusal)) throw TokenEndpointUnavailableException(connection.responseCode)
                return@withContext null
            }
            parse(connection.inputStream.bufferedReader().use { it.readText() })
        } finally {
            connection.disconnect()
        }
    }

    companion object {
        private const val PASSWORD_FLOW = "USER_PASSWORD_AUTH"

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
