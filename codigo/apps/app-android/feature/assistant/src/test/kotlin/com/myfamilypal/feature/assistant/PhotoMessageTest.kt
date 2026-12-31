package com.myfamilypal.feature.assistant

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.ReducePhoto
import com.myfamilypal.feature.assistant.domain.ReducedPhoto
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import kotlinx.coroutines.CompletableDeferred
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-IA-CONVERSA-014: a photo that goes with the request. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
class PhotoMessageTest {
    @get:Rule
    val compose = createComposeRule()

    private fun gateway(takesPhotos: Boolean = true) = ScriptedGateway(MfpResult.Success(PrototypeConversations.start("inicio").copy(takesPhotos = takesPhotos)))
    private fun app(initial: Conversation = Conversation(), gateway: ScriptedGateway = gateway(), reduce: ReducePhoto = ReducePhoto { ReducedPhoto.Ready(Photo(it.toByteArray())) }) =
        AssistantHarness(compose, gateway, initial, reducePhoto = reduce)

    private val AssistantHarness.sentPhoto get() = requests.last().photo?.jpeg?.decodeToString()

    @Test
    fun `(RF-IA-CONVERSA-014) C01 Anexar uma foto - da câmera ou da galeria, com a opção de remover`() {
        val app = app()
        app.tap("Anexar foto")
        app.sees("Tirar foto", "Escolher da galeria")
        app.tap("Tirar foto")
        app.doesNotSee("Tirar foto")
        app.sees("A foto não fica guardada.")
        app.tap("Remover foto")
        app.doesNotSee("A foto não fica guardada.")
        app.hasButton("Enviar", enabled = false)
        app.tap("Anexar foto")
        app.tap("Escolher da galeria")
        app.tap("Enviar")
        assertEquals("galeria" to "", app.sentPhoto to app.requests.single().text)
    }

    @Test
    fun `(RF-IA-CONVERSA-014) C02 Foto enviada - a conversa mostra a marca, e o campo fica vazio`() {
        val app = app()
        app.tap("Anexar foto")
        app.tap("Tirar foto")
        app.send("registra meu almoço")
        assertEquals("camera" to "registra meu almoço", app.sentPhoto to app.requests.single().text)
        app.sees("registra meu almoço", "Foto enviada")
        app.doesNotSee("A foto não fica guardada.")
        app.says(AnswerEvent.Started("c1", "a1"), AnswerEvent.TextDelta("a1", 0, "Certo"), AnswerEvent.Completed("a1"))
        app.ends()
        app.send("e agora?")
        assertEquals(null, app.sentPhoto)
    }

    @Test
    fun `(RF-IA-CONVERSA-014) not sent, the message goes again with its photo`() {
        val app = app()
        app.tap("Anexar foto")
        app.tap("Tirar foto")
        app.tap("Enviar")
        app.ends(MfpError.Network())
        app.sees("Não enviada")
        app.tap("Tentar de novo")
        assertEquals(2 to "camera", app.requests.size to app.sentPhoto)
        assertEquals(1, app.requests.map { it.clientMessageId }.toSet().size)
    }

    @Test
    fun `(RF-IA-CONVERSA-014) while the photo is being prepared, the message waits`() {
        val reduced = CompletableDeferred<ReducedPhoto>()
        val app = app(reduce = { reduced.await() })
        app.write("registra meu almoço")
        app.tap("Anexar foto")
        app.tap("Tirar foto")
        app.hasButton("Enviar", enabled = false)
        reduced.complete(ReducedPhoto.Ready(Photo(byteArrayOf(1))))
        app.settle()
        app.hasButton("Enviar")
    }

    @Test
    fun `(RF-IA-RECEITA-001) C10 Arquivo não aceito - says why, until something else is asked`() {
        val app = app(reduce = { if (it == "camera") ReducedPhoto.Unreadable else ReducedPhoto.NotAccepted })
        app.tap("Anexar foto")
        app.tap("Escolher da galeria")
        app.sees("Envie uma foto de até 10 MB.")
        app.tap("Anexar foto")
        app.tap("Tirar foto")
        app.sees("Não consegui ler a foto. Tente outra, com mais luz.")
        app.doesNotSee("Envie uma foto de até 10 MB.")
        app.send("oi")
        app.doesNotSee("Não consegui ler a foto. Tente outra, com mais luz.")
    }

    @Test
    fun `(RF-IA-RECEITA-001) C02 Escolher a foto - the button of the assistant opens the same ways`() {
        val app = app(Conversation("c1", listOf(answer(MessagePart.Text("Tire uma foto da receita."), MessagePart.PickPhoto))))
        app.tap("Escolher foto")
        app.sees("Tirar foto", "Escolher da galeria")
    }

    @Test
    fun `(RF-IA-RECEITA-001) C09 Foto não é guardada - said before it goes, and only its mark stays`() {
        val app = app()
        app.tap("Anexar foto")
        app.tap("Escolher da galeria")
        app.sees("A foto não fica guardada.")
        app.send("cria esta receita")
        app.sees("Foto enviada")
        app.hasNoButton("Remover foto")
    }

    @Test
    fun `(RF-IA-CONVERSA-014) C11 Dependente com conta manda uma foto - in her own name`() {
        val gateway = ScriptedGateway(MfpResult.Success(PrototypeConversations.start("inicio-dependente").copy(takesPhotos = true)))
        val app = app(gateway = gateway)
        app.sees("Em nome de Lia")
        app.tap("Anexar foto")
        app.tap("Tirar foto")
        app.sees("A foto não fica guardada.")
        app.send("o que é isto?")
        assertEquals("camera" to "o que é isto?", app.sentPhoto to app.requests.single().text)
    }

    @Test
    fun `(RF-IA-CONVERSA-014) C10 Histórico - only the mark, and nothing to send again`() {
        val request = Message("u1", Role.User, MessageState.Complete, listOf(MessagePart.Attachment))
        val app = app(Conversation("c1", listOf(request, answer(MessagePart.Text("Certo")).copy(state = MessageState.Failed))))
        app.sees("Foto enviada")
        app.hasNoButton("Tentar de novo")
    }

    @Test
    fun `(RF-IA-CONVERSA-014) C12 Foto do dependente ainda não liberada - no button of photo anywhere`() {
        val app = app(Conversation("c1", listOf(answer(MessagePart.Text("Tire uma foto da receita."), MessagePart.PickPhoto))), gateway(takesPhotos = false))
        app.hasNoButton("Anexar foto")
        app.hasNoButton("Escolher foto")
    }

    private fun answer(vararg parts: MessagePart) = Message("a1", Role.Assistant, MessageState.Complete, parts.toList())
}
