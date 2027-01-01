package com.myfamilypal.feature.assistant

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Feedback
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.Rating
import com.myfamilypal.feature.assistant.domain.RatingReason
import com.myfamilypal.feature.assistant.domain.UndoResult
import com.myfamilypal.feature.assistant.domain.UndoState
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import kotlinx.coroutines.CompletableDeferred
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.Instant
import kotlin.test.assertEquals

/** "Desfazer" on a card and the rating of an answer, mocked layer: the real screen and rules over a scripted service. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class UndoAndFeedbackTest {
    @get:Rule val compose = createComposeRule()

    private fun shown(state: String): AssistantHarness = AssistantHarness(compose, initial = PrototypeConversations.byState.getValue(state))

    private fun undoUntil(until: Instant): Conversation = PrototypeConversations.byState.getValue("resultado").let { talk ->
        talk.copy(messages = talk.messages.map { message -> message.copy(parts = message.parts.map { if (it is MessagePart.ResultCard) it.copy(undo = MessagePart.ResultCard.Undo(UndoState.Available, until)) else it }) })
    }

    private fun AssistantHarness.undoes(result: MfpResult<UndoResult>) {
        gateway.undo.complete(result)
        settle()
    }

    private fun isMarked(label: String): Boolean =
        compose.onNode((hasText(label) or hasContentDescription(label)) and SemanticsMatcher.keyIsDefined(SemanticsProperties.ToggleableState)).fetchSemanticsNode().config[SemanticsProperties.ToggleableState] == ToggleableState.On

    @Test
    fun `(RF-IA-CONVERSA-005) C02 Desfazer um registro simples - one touch, and the card says Desfeito`() {
        val app = shown("resultado")
        app.hasButton("Abrir")
        app.tap("Desfazer")
        app.hasButton("Desfazer", enabled = false)
        assertEquals(listOf("act-resultado"), app.gateway.undone)
        app.undoes(MfpResult.Success(UndoResult.Done))
        app.sees("Desfeito")
        // What was undone is no longer there to be opened.
        app.hasNoButton("Desfazer")
        app.hasNoButton("Abrir")
        assertEquals(1, app.announced().count { "Desfeito" in it })
    }

    @Test
    fun `(RF-IA-CONVERSA-005) the service did not undo it - it says so, and the button stays`() {
        val app = shown("resultado")
        app.tap("Desfazer")
        app.undoes(MfpResult.Success(UndoResult.Refused))
        app.sees("Não consegui concluir. Nada foi alterado.")
        app.hasButton("Desfazer")
    }

    @Test
    fun `(RF-IA-CONVERSA-005) no answer to the undo - the conversation is read again, and says what happened`() {
        val app = shown("resultado")
        app.gateway.stored = MfpResult.Success(PrototypeConversations.byState.getValue("desfeito"))
        app.tap("Desfazer")
        app.undoes(MfpResult.Failure(MfpError.Network()))
        app.sees("Desfeito")
        assertEquals(1, app.gateway.reads)
    }

    @Test
    fun `(RF-IA-CONVERSA-005) ten minutes later there is nothing to undo, with the screen open`() {
        val app = AssistantHarness(compose, initial = undoUntil(Instant.now().plusSeconds(600)))
        app.hasButton("Desfazer")
        app.tap("Desfazer")
        app.undoes(MfpResult.Success(UndoResult.Expired))
        app.hasNoButton("Desfazer")
        app.doesNotSee("Desfeito")
        app.hasButton("Abrir")
    }

    @Test
    fun `(RF-IA-CONVERSA-005) a card whose time to undo is over has no button`() {
        AssistantHarness(compose, initial = undoUntil(Instant.now().minusSeconds(1))).hasNoButton("Desfazer")
    }

    @Test
    fun `(RF-IA-CONVERSA-005) without a connection the undo waits`() {
        val app = shown("resultado")
        app.setOnline(false)
        app.hasButton("Desfazer", enabled = false)
        app.hasButton("Ajudou", enabled = false)
    }

    @Test
    fun `(RF-IA-CONVERSA-017) C01 Avaliar - the choice is marked right away and reaches the service`() {
        val app = shown("resultado")
        app.tap("Ajudou")
        assertEquals(true to false, isMarked("Ajudou") to isMarked("Não ajudou"))
        app.sees("Obrigado pelo retorno.")
        app.doesNotSee("O que aconteceu?")
        assertEquals(listOf("resultado-2" to Feedback(Rating.Helped)), app.gateway.rated)
    }

    @Test
    fun `(RF-IA-CONVERSA-017) C02 Não ajudou - the reasons, and the conversation stays unmarked`() {
        val app = shown("resultado")
        app.tap("Não ajudou")
        app.sees("O que aconteceu?", "Não entendeu o pedido", "Informação errada", "Fez algo que não pedi", "Outro")
        assertEquals(false, isMarked("Enviar esta conversa para a equipe analisar"))
        app.doesNotSee("Obrigado pelo retorno.")
        app.tap("Informação errada")
        app.tap("Enviar esta conversa para a equipe analisar")
        sendDetail()
        app.sees("Obrigado pelo retorno.")
        app.doesNotSee("O que aconteceu?")
        assertEquals(Feedback(Rating.NotHelped, RatingReason.WrongInformation, sharesConversation = true), app.gateway.rated.last().second)
    }

    @Test
    fun `(RF-IA-CONVERSA-017) C03 Sem enviar a conversa - only the rating and the reason go`() {
        val app = shown("resultado")
        app.tap("Não ajudou")
        app.tap("Não entendeu o pedido")
        sendDetail()
        assertEquals(listOf(Feedback(Rating.NotHelped), Feedback(Rating.NotHelped, RatingReason.NotUnderstood, sharesConversation = false)), app.gateway.rated.map { it.second })
    }

    /** "Enviar" of the panel, not the one of the field. */
    private fun sendDetail() {
        compose.onNode(hasText("Enviar")).performClickAndSettle()
    }

    private fun SemanticsNodeInteraction.performClickAndSettle() {
        performClick()
        compose.waitForIdle()
    }

    @Test
    fun `(RF-IA-CONVERSA-017) C04 Trocar ou retirar - another touch on the marked one takes it back`() {
        val app = shown("avaliada")
        assertEquals(true, isMarked("Ajudou"))
        app.tap("Ajudou")
        assertEquals(false, isMarked("Ajudou"))
        app.tap("Não ajudou")
        app.tap("Ajudou")
        assertEquals(true to false, isMarked("Ajudou") to isMarked("Não ajudou"))
        app.doesNotSee("O que aconteceu?")
        assertEquals(listOf(null, Rating.NotHelped, Rating.Helped), app.gateway.rated.map { it.second.rating })
    }

    @Test
    fun `(RF-IA-CONVERSA-017) C05 Sem obrigação - the next request needs no rating, and only the last answer asks for it`() {
        val app = shown("resultado")
        app.send("e ontem?")
        app.hasNoButton("Ajudou")
        app.says(AnswerEvent.Started("conv-resultado", "a2"), AnswerEvent.TextDelta("a2", 0, "62,3 kg."))
        app.hasNoButton("Ajudou")
        app.says(AnswerEvent.Completed("a2"))
        app.ends()
        app.seesTimes("62,3 kg.", 1)
        app.tap("Ajudou")
        assertEquals(listOf("a2"), app.gateway.rated.map { it.first })
    }

    @Test
    fun `(RF-IA-CONVERSA-017) a rating that did not arrive goes back, and the panel returns to be sent again`() {
        val app = shown("resultado")
        app.tap("Não ajudou")
        app.tap("Outro")
        app.gateway.ratings += CompletableDeferred<MfpResult<Unit>>(MfpResult.Failure(MfpError.Network()))
        sendDetail()
        app.settle()
        app.sees("Não consegui concluir. Nada foi alterado.", "O que aconteceu?")
        app.doesNotSee("Obrigado pelo retorno.")
        sendDetail()
        app.settle()
        app.sees("Obrigado pelo retorno.")
        app.doesNotSee("Não consegui concluir. Nada foi alterado.")
        assertEquals(RatingReason.Other, app.gateway.rated.last().second.reason)
    }

    @Test
    fun `(RF-IA-CONVERSA-017) what fails, what asks and what waits for a decision is not rated`() {
        listOf("erro", "falha-parcial", "foto-saude", "escolha", "confirmacao", "respondendo", "interrompida").forEach { state ->
            assertEquals(false, PrototypeConversations.byState.getValue(state).messages.last().canBeRated, state)
        }
    }
}
