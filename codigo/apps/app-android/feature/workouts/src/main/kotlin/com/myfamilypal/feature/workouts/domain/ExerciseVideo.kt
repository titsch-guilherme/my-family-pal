package com.myfamilypal.feature.workouts.domain

import java.net.URI
import java.net.URISyntaxException
import java.time.LocalDate

/** The YouTube link the family keeps in an exercise, of the catalog or its own (RF-SAU-EXERCICIO-007). */
data class ExerciseVideo(val url: String, val addedBy: String, val addedOn: LocalDate)

/**
 * Which links the video accepts and the one form kept (RN-SAU-EXERCICIO-009): the same rule as
 * `codigo/contratos/health/video-link.ts`, so the app refuses what servico-saude refuses, before sending.
 */
object VideoLink {
    /** As the person pastes it. */
    const val MAX_LENGTH = 200

    private val ID = Regex("[A-Za-z0-9_-]{11}")
    private val YOUTUBE = setOf("youtube.com", "www.youtube.com", "m.youtube.com")
    private val SHORT = setOf("youtu.be", "www.youtu.be", "m.youtu.be")

    /** `https://youtu.be/<id>` of an accepted link, or null. The other parameters are dropped: they carry who shared it. */
    fun normalize(text: String): String? {
        val link = text.trim()
        if (link.length > MAX_LENGTH) return null
        val uri = try { URI(link) } catch (_: URISyntaxException) { return null }
        if (!"https".equals(uri.scheme, ignoreCase = true) || uri.port != -1 || uri.rawUserInfo != null) return null
        return videoId(uri)?.takeIf(ID::matches)?.let { "https://youtu.be/$it" }
    }

    private fun videoId(uri: URI): String? {
        val path = uri.rawPath.orEmpty().split('/').filter(String::isNotEmpty)
        return when (uri.host?.lowercase()) {
            in SHORT -> path.singleOrNull()
            in YOUTUBE -> when {
                path == listOf("watch") -> uri.rawQuery.orEmpty().split('&').firstOrNull { it.startsWith("v=") }?.removePrefix("v=")
                path.size == 2 && path[0] == "shorts" -> path[1]
                else -> null
            }
            else -> null
        }
    }
}
