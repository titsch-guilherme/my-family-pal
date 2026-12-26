package com.myfamilypal.core.auth

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.longOrNull
import java.util.Base64

/** Reads (without verification: the API verifies) the claims of the Cognito access token. */
internal object Claims {
    fun of(jwt: String): JsonObject {
        val payload = jwt.split('.').getOrNull(1) ?: error("token without payload")
        return Json.parseToJsonElement(String(Base64.getUrlDecoder().decode(payload), Charsets.UTF_8)).jsonObject
    }

    private fun JsonObject.text(key: String): String? = (this[key] as? JsonPrimitive)?.content?.takeIf { it.isNotEmpty() }

    /** `mfp:uid` (pre-token trigger) and the first family of `mfp:memberships` (`<familyId>:<role>`). */
    fun session(accessToken: String, idToken: String? = null): Session {
        val claims = of(accessToken)
        val id = idToken?.let { runCatching { of(it) }.getOrNull() }
        val name = id?.text("name") ?: claims.text("name")
        val email = id?.text("email") ?: claims.text("email")
        val userId = claims.text("mfp:uid") ?: claims.text("sub") ?: error("token without sub")
        val membership = claims.text("mfp:memberships")?.split(' ')?.firstOrNull { it.contains(':') }
        return Session(userId = userId, familyId = membership?.substringBefore(':'), role = membership?.substringAfter(':'), displayName = name, email = email)
    }

    fun subject(accessToken: String): String? = of(accessToken).text("sub")

    fun expiresAtMillis(accessToken: String): Long = ((of(accessToken)["exp"] as? JsonPrimitive)?.longOrNull ?: 0L) * 1000
}
