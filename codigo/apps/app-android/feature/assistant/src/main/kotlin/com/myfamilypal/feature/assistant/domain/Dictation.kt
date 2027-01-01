package com.myfamilypal.feature.assistant.domain

/** [Interrupted]: cut by something else than the silence or the person, maybe in the middle of a sentence. */
enum class DictationEnd { Ended, Interrupted, Denied, Unsupported }

/**
 * Outbound port: the speech recognition of the device (RN-IA-CONVERSA-020, ADR-0064). Speech becomes text on the device,
 * and only the text goes anywhere.
 */
interface Dictation {
    /** Whether the device itself understands this language. Without it there is no dictation. */
    suspend fun understands(locale: String): Boolean

    /**
     * [onText] gets all that was understood since the start, corrected as the person goes on; [onEnd] is called once, also
     * after a stop. Gives back how to stop: what was already said still comes.
     */
    fun listen(locale: String, onText: (String) -> Unit, onEnd: (DictationEnd) -> Unit): () -> Unit
}

/** What was in the field, and what is being said after it. */
fun joined(before: String, said: String): String = if (before.isBlank()) said else "${before.trimEnd()} $said"
