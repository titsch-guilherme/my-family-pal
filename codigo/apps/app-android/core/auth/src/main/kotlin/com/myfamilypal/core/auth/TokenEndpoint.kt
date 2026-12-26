package com.myfamilypal.core.auth

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.longOrNull
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/** Cognito OAuth endpoints used by the app: `/oauth2/token` and `/oauth2/revoke`. */
interface TokenEndpoint {
    /**
     * `null` only when Cognito refuses (invalid code or refresh token). A blocked account throws [AccountBlockedException];
     * a passing failure of Cognito (429, 5xx) throws [TokenEndpointUnavailableException], as having no network does.
     */
    suspend fun token(form: Map<String, String>): TokenResponse?

    suspend fun revoke(refreshToken: String)
}

data class TokenResponse(val accessToken: String, val idToken: String?, val refreshToken: String?, val expiresInSeconds: Long)

class HttpTokenEndpoint(private val config: CognitoConfig) : TokenEndpoint {
    private fun post(path: String, form: Map<String, String>): Pair<Int, String> {
        val connection = URL("${config.domain}$path").openConnection() as HttpURLConnection
        return try {
            connection.requestMethod = "POST"
            connection.doOutput = true
            connection.connectTimeout = 15_000
            connection.readTimeout = 15_000
            connection.setRequestProperty("Content-Type", "application/x-www-form-urlencoded")
            val body = form.entries.joinToString("&") { (k, v) -> "${URLEncoder.encode(k, "UTF-8")}=${URLEncoder.encode(v, "UTF-8")}" }
            connection.outputStream.use { it.write(body.toByteArray()) }
            val code = connection.responseCode
            val text = (if (code in 200..299) connection.inputStream else connection.errorStream)?.bufferedReader()?.use { it.readText() }.orEmpty()
            code to text
        } finally {
            connection.disconnect()
        }
    }

    override suspend fun token(form: Map<String, String>): TokenResponse? = withContext(Dispatchers.IO) {
        val (code, text) = post("/oauth2/token", form + ("client_id" to config.clientId))
        if (code !in 200..299) {
            if (AccountBlockedException.isRefusal(text)) throw AccountBlockedException()
            if (!TokenEndpointUnavailableException.isRefusal(code, text)) throw TokenEndpointUnavailableException(code)
            return@withContext null
        }
        val json = Json.parseToJsonElement(text).jsonObject
        fun field(name: String) = (json[name] as? JsonPrimitive)?.content
        TokenResponse(
            accessToken = field("access_token") ?: return@withContext null,
            idToken = field("id_token"),
            refreshToken = field("refresh_token"),
            expiresInSeconds = (json["expires_in"] as? JsonPrimitive)?.longOrNull ?: 3600,
        )
    }

    override suspend fun revoke(refreshToken: String) {
        withContext(Dispatchers.IO) { runCatching { post("/oauth2/revoke", mapOf("token" to refreshToken, "client_id" to config.clientId)) } }
    }
}
