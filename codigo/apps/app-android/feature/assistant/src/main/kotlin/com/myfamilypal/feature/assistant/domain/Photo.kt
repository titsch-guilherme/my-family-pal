package com.myfamilypal.feature.assistant.domain

import kotlin.math.max
import kotlin.math.roundToInt

/** What the person can choose (RN-IA-CONVERSA-018). What is sent is always a JPEG. */
val PHOTO_TYPES = setOf("image/jpeg", "image/png", "image/heic", "image/heif")
const val SENT_PHOTO_TYPE = "image/jpeg"

/** Largest file the person can choose. */
const val MAX_FILE_BYTES = 10L * 1024 * 1024

/** Longest side of what is sent, in pixels. */
private const val MAX_PHOTO_SIDE = 2048

/** Most the service hands to the model, with room to spare. */
const val MAX_SENT_BYTES = 3_500_000

/** The photo as it leaves the device: a JPEG, smaller and without metadata (ADR-0055). Kept only while the screen is open. */
class Photo(val jpeg: ByteArray)

/** Some apps do not say the type or the size of what they give: then only opening it tells. */
fun isAcceptedPhoto(type: String?, sizeBytes: Long?): Boolean =
    (type == null || type in PHOTO_TYPES) && (sizeBytes == null || sizeBytes in 1..MAX_FILE_BYTES)

/** The size that fits, with the same proportions. Never larger than it was. */
fun fittedPhoto(width: Int, height: Int): Pair<Int, Int> {
    val scale = minOf(1f, MAX_PHOTO_SIDE.toFloat() / max(width, height))
    return max(1, (width * scale).roundToInt()) to max(1, (height * scale).roundToInt())
}

sealed interface ReducedPhoto {
    class Ready(val photo: Photo) : ReducedPhoto

    /** Another kind of file, or too large. */
    data object NotAccepted : ReducedPhoto

    /** It could not be opened here. */
    data object Unreadable : ReducedPhoto
}

/** Outbound port: opens what the person chose, by its address on the device, and gives it back ready to send. */
fun interface ReducePhoto {
    suspend operator fun invoke(address: String): ReducedPhoto
}
