package com.myfamilypal.feature.assistant.adapters.outbound

import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognitionSupport
import android.speech.RecognitionSupportCallback
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.annotation.RequiresApi
import com.myfamilypal.feature.assistant.domain.Dictation
import com.myfamilypal.feature.assistant.domain.DictationEnd
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import java.util.Locale
import javax.inject.Inject
import kotlin.coroutines.resume

/**
 * The recognizer that works on the device itself, only where it already has the language (ADR-0064). Before Android 13 the
 * system does not say which languages it has, so there the dictation is the one of the keyboard. Used on the main thread.
 */
class DeviceDictation @Inject constructor(@ApplicationContext private val context: Context) : Dictation {
    override suspend fun understands(locale: String): Boolean = withContext(Dispatchers.Main) {
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && SpeechRecognizer.isOnDeviceRecognitionAvailable(context) && hasLanguage(locale)
    }

    @RequiresApi(Build.VERSION_CODES.TIRAMISU)
    private suspend fun hasLanguage(locale: String): Boolean = suspendCancellableCoroutine { answer ->
        val recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(context)
        fun finish(has: Boolean) {
            if (!answer.isActive) return
            recognizer.destroy()
            answer.resume(has)
        }
        recognizer.checkRecognitionSupport(
            requestFor(locale),
            context.mainExecutor,
            object : RecognitionSupportCallback {
                override fun onSupportResult(support: RecognitionSupport) = finish(support.installedOnDeviceLanguages.any { it.isSameAs(locale) })
                override fun onError(error: Int) = finish(false)
            },
        )
        answer.invokeOnCancellation { context.mainExecutor.execute(recognizer::destroy) }
    }

    override fun listen(locale: String, onText: (String) -> Unit, onEnd: (DictationEnd) -> Unit): () -> Unit {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            onEnd(DictationEnd.Unsupported)
            return {}
        }
        val recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(context)
        var isOver = false
        fun finish(reason: DictationEnd) {
            if (isOver) return
            isOver = true
            recognizer.destroy()
            onEnd(reason)
        }
        recognizer.setRecognitionListener(object : RecognitionListener {
            override fun onPartialResults(partialResults: Bundle?) = tell(partialResults)
            override fun onResults(results: Bundle?) {
                tell(results)
                finish(DictationEnd.Ended)
            }
            override fun onError(error: Int) = finish(endOf(error))
            private fun tell(results: Bundle?) {
                val said = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.trim()
                if (!isOver && !said.isNullOrEmpty()) onText(said)
            }

            override fun onReadyForSpeech(params: Bundle?) = Unit
            override fun onBeginningOfSpeech() = Unit
            override fun onRmsChanged(rmsdB: Float) = Unit
            override fun onBufferReceived(buffer: ByteArray?) = Unit
            override fun onEndOfSpeech() = Unit
            override fun onEvent(eventType: Int, params: Bundle?) = Unit
        })
        recognizer.startListening(requestFor(locale))
        return { if (!isOver) recognizer.stopListening() }
    }

    private fun requestFor(locale: String) = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, locale)
        .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
}

internal fun endOf(error: Int): DictationEnd = when (error) {
    // Silence from the start, or nothing that is speech.
    SpeechRecognizer.ERROR_SPEECH_TIMEOUT, SpeechRecognizer.ERROR_NO_MATCH -> DictationEnd.Ended
    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> DictationEnd.Denied
    SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED, SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE -> DictationEnd.Unsupported
    else -> DictationEnd.Interrupted
}

/** "pt-BR" and "pt_BR" are the same. A device with only the Portuguese of Portugal does not have the one of Brazil. */
private fun String.isSameAs(locale: String): Boolean {
    val (mine, asked) = listOf(this, locale).map { Locale.forLanguageTag(it.replace('_', '-')) }
    return mine.language == asked.language && (mine.country.isEmpty() || mine.country == asked.country)
}
