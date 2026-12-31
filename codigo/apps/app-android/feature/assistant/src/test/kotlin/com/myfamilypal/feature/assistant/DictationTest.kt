package com.myfamilypal.feature.assistant

import android.content.Intent
import android.provider.Settings
import android.speech.SpeechRecognizer
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.adapters.outbound.endOf
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.DictationEnd
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse

/** RF-IA-CONVERSA-015: the request is said, and only its text goes anywhere. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
class DictationTest {
    @get:Rule
    val compose = createComposeRule()

    private fun app(dictation: ScriptedDictation = ScriptedDictation(isSupported = true), initial: Conversation = Conversation()) =
        AssistantHarness(compose, ScriptedGateway(MfpResult.Success(PrototypeConversations.start("inicio").copy(takesPhotos = true))), initial, dictation = dictation)

    private fun AssistantHarness.hears(said: String) {
        dictation.hears(said)
        settle()
    }

    private fun AssistantHarness.silence(reason: DictationEnd = DictationEnd.Ended) {
        dictation.ends(reason)
        settle()
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C01 Ditar - o texto aparece no campo enquanto a pessoa fala`() {
        val app = app()
        app.tap("Ditar")
        app.sees("Ouvindo…")
        assertEquals("Ouvindo…", app.hint)
        app.hasNoButton("Anexar foto")
        app.hears("quanto de")
        app.field.assertTextEquals("quanto de")
        app.hears("quanto de proteína eu comi hoje")
        app.field.assertTextEquals("quanto de proteína eu comi hoje")
        app.sees("Ouvindo…")
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C02 Revisar antes de enviar - só vai com o toque em enviar`() {
        val app = app()
        app.write("registra:")
        app.tap("Ditar")
        app.hears("um iogurte")
        app.silence()
        app.doesNotSee("Ouvindo…")
        app.field.assertTextEquals("registra: um iogurte")
        assertEquals(0, app.requests.size)
        app.send("registra: dois iogurtes")
        app.requests.single().run { assertEquals("registra: dois iogurtes" to true, text to isDictated) }
        app.sees("Ditado")
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C04 O servidor só recebe texto - sent while still speaking, and nothing said later reaches the next message`() {
        val app = app()
        app.tap("Ditar")
        app.hears("oi")
        app.tap("Enviar")
        assertEquals(1, app.dictation.stops)
        app.requests.single().run { assertEquals(AssistantRequest("oi", clientMessageId, locale, isDictated = true), this) }
        app.hears("oi tudo bem")
        app.field.assertTextEquals("")
        app.doesNotSee("Ouvindo…")
    }

    @Test
    fun `(RF-IA-CONVERSA-015) Parar de ouvir - what was already said still comes`() {
        val app = app()
        app.tap("Ditar")
        app.hears("quanto")
        app.tap("Parar de ouvir")
        app.hears("quanto comi")
        app.silence()
        app.field.assertTextEquals("quanto comi")
        app.hasButton("Ditar")
        // Typed from the start, the next one is not dictated.
        app.write("")
        app.send("oi")
        assertFalse(app.requests.single().isDictated)
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C05 Aparelho sem transcrição local - o microfone não aparece`() {
        val dictation = ScriptedDictation(isSupported = false)
        val app = app(dictation)
        app.hasNoButton("Ditar")
        app.hasButton("Anexar foto")
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C05 a language the device lost - the button goes away, and what was said stays`() {
        val app = app()
        app.tap("Ditar")
        app.hears("oi")
        app.silence(DictationEnd.Unsupported)
        app.hasNoButton("Ditar")
        app.field.assertTextEquals("oi")
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C06 Permissão negada - a orientação e o caminho das configurações`() {
        val app = app(ScriptedDictation(isSupported = true, isAllowed = false))
        app.tap("Ditar")
        app.sees("Permita o uso do microfone nas configurações para ditar.")
        app.tap("Abrir configurações")
        val opened: Intent = shadowOf(RuntimeEnvironment.getApplication()).nextStartedActivity
        assertEquals(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, opened.action)
        app.hasButton("Ditar")
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C07 a request said on another device keeps its mark`() {
        val app = app(initial = Conversation("c1", listOf(Message("u1", Role.User, MessageState.Complete, listOf(MessagePart.Text("oi")), isDictated = true))))
        app.sees("Ditado")
    }

    @Test
    fun `(RF-IA-CONVERSA-015) what each failure of the device means`() {
        assertEquals(DictationEnd.Ended, endOf(SpeechRecognizer.ERROR_NO_MATCH))
        assertEquals(DictationEnd.Denied, endOf(SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS))
        assertEquals(DictationEnd.Unsupported, endOf(SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE))
        assertEquals(DictationEnd.Interrupted, endOf(SpeechRecognizer.ERROR_AUDIO))
    }
}
