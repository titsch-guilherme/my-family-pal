package com.myfamilypal.feature.assistant

import com.myfamilypal.feature.assistant.domain.Dictation
import com.myfamilypal.feature.assistant.domain.DictationEnd

/** The speech recognition of a device under the control of the test. */
class ScriptedDictation(var isSupported: Boolean = false, var isAllowed: Boolean = true) : Dictation {
    var stops = 0
    private var onText: (String) -> Unit = {}
    private var onEnd: (DictationEnd) -> Unit = {}

    override suspend fun understands(locale: String): Boolean = isSupported && locale == "pt-BR"

    override fun listen(locale: String, onText: (String) -> Unit, onEnd: (DictationEnd) -> Unit): () -> Unit {
        this.onText = onText
        this.onEnd = onEnd
        return { stops++ }
    }

    fun hears(said: String) = onText(said)
    fun ends(reason: DictationEnd = DictationEnd.Ended) = onEnd(reason)
}
