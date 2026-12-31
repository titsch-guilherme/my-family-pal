package com.myfamilypal.feature.assistant

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.application.Talk
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Feedback
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.Rating
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.UndoResult
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import com.myfamilypal.feature.assistant.fake.PrototypeWorkouts
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest

/** One request at a time, and what becomes of it when it is stopped, cut or refused. */
class TalkTest {
    private val gateway = ScriptedGateway()
    private val gone = MfpError.NotFound("conversation-not-found")

    private fun request(id: String, text: String = "oi") = AssistantRequest(text, id, "pt-BR")
    private fun TestScope.ask(talk: Talk, id: String, text: String = "oi") {
        talk.ask(request(id, text))
        runCurrent()
    }
    private fun TestScope.answer(call: ScriptedGateway.Asked, id: String, text: String) {
        call.says(AnswerEvent.Started("c1", id), AnswerEvent.TextDelta(id, 0, text), AnswerEvent.Completed(id))
        call.ends()
        runCurrent()
    }
    private val Talk.now get() = conversation.value

    @Test
    fun `goes on in the conversation the service opened`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        assertNull(gateway.asked.single().conversationId)
        answer(gateway.asked[0], "a1", "Olá")
        ask(talk, "r2")
        assertEquals("c1", gateway.asked[1].conversationId)
        assertEquals(listOf("r1", "a1", "r2"), talk.now.messages.map { it.messageId })
    }

    @Test
    fun `a second request while an answer arrives is ignored`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        ask(talk, "r2")
        assertEquals(listOf("r1"), gateway.asked.map { it.request.clientMessageId })
    }

    @Test
    fun `stopping a known answer closes it here and tells the service`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        gateway.asked[0].says(AnswerEvent.Started("c1", "a1"), AnswerEvent.TextDelta("a1", 0, "Par"))
        runCurrent()
        talk.stop()
        gateway.asked[0].says(AnswerEvent.TextDelta("a1", 0, "aqui"))
        runCurrent()
        assertEquals(listOf("c1" to "a1"), gateway.stopped)
        assertEquals("Par" to MessageState.Interrupted, talk.now.messages.last().let { it.text to it.state })
        assertFalse(talk.now.isAnswering)
    }

    @Test
    fun `stopping before the service says which answer it is stops it there as soon as it does`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        talk.stop()
        assertEquals(emptyList(), gateway.stopped)
        gateway.asked[0].says(AnswerEvent.Started("c1", "a1"), AnswerEvent.TextDelta("a1", 0, "Par"))
        runCurrent()
        assertEquals(listOf("c1" to "a1"), gateway.stopped)
        // The conversation can now be read, and nothing of the answer shows.
        assertEquals("c1", talk.now.conversationId)
        assertEquals(listOf("r1", "r1:cut"), talk.now.messages.map { it.messageId })
        assertTrue(talk.now.outdated)
    }

    @Test
    fun `(RF-IA-CONVERSA-011) stopping after a workout was saved on the panel still marks the answer as interrupted`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        talk.workoutSaved(PrototypeWorkouts.finished)
        talk.stop()
        assertEquals(listOf("r1", "r1:cut", "workout:${PrototypeWorkouts.finished.sessionId}"), talk.now.messages.map { it.messageId })
        assertEquals(MessageState.Interrupted, talk.now.messages[1].state)
        gateway.asked[0].says(AnswerEvent.Started("c1", "a1"))
        runCurrent()
        assertEquals(listOf("c1" to "a1"), gateway.stopped)
        assertEquals("c1", talk.now.conversationId)
    }

    @Test
    fun `an answer stopped late does not touch the next one`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        talk.stop()
        ask(talk, "r2", "outra")
        gateway.asked[0].says(AnswerEvent.Started("c-old", "a1"))
        runCurrent()
        assertEquals(listOf("c-old" to "a1"), gateway.stopped)
        assertNull(talk.now.conversationId)
        answer(gateway.asked[1], "a2", "Olá")
        assertEquals("Olá", talk.now.messages.last().text)
    }

    @Test
    fun `with no event at all, the request was not sent and keeps its id for another try`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        gateway.asked[0].ends(MfpError.Network())
        runCurrent()
        assertEquals(MessageState.NotSent, talk.now.messages.single().state)
        assertFalse(talk.now.isAnswering)
        ask(talk, "r1")
        assertEquals(listOf("r1", "r1"), gateway.asked.map { it.request.clientMessageId })
        assertEquals(MessageState.Complete, talk.now.messages.single().state)
    }

    @Test
    fun `a conversation deleted elsewhere - the request stays, to be sent in a new one`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        answer(gateway.asked[0], "a1", "Olá")
        ask(talk, "r2", "outra")
        gateway.asked[1].ends(gone)
        runCurrent()
        assertNull(talk.now.conversationId)
        assertEquals(listOf("r2" to MessageState.NotSent), talk.now.messages.map { it.messageId to it.state })
        // Refused even so: the service had taken it before the conversation was deleted.
        ask(talk, "r2", "outra")
        gateway.asked[2].ends(gone)
        runCurrent()
        assertEquals(Conversation(), talk.now)
    }

    @Test
    fun `starting over hangs up, and what comes late is not heard`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        gateway.asked[0].says(AnswerEvent.Started("c1", "a1"))
        runCurrent()
        talk.restart()
        gateway.asked[0].says(AnswerEvent.TextDelta("a1", 0, "Olá"))
        runCurrent()
        assertEquals(Conversation(), talk.now)
        assertEquals(emptyList(), gateway.stopped)
    }

    @Test
    fun `reading again shows what the service kept, and nothing when it no longer has it`() = runTest {
        val cut = Conversation("c1", listOf(Message("a1", Role.Assistant, MessageState.Interrupted, emptyList())), outdated = true)
        val whole = Conversation("c1", listOf(Message("a1", Role.Assistant, MessageState.Complete, listOf(MessagePart.Text("Olá")))))
        val talk = Talk(gateway, backgroundScope, cut)
        assertEquals(MfpError.Network(), talk.reload())
        assertEquals(cut, talk.now)
        gateway.stored = MfpResult.Success(whole)
        assertNull(talk.reload())
        assertEquals(whole, talk.now)
        gateway.stored = MfpResult.Failure(gone)
        assertNull(talk.reload())
        assertEquals(Conversation(), talk.now)
    }

    private val photo = Photo(byteArrayOf(1))
    private val withPhoto = AssistantRequest("registra", "r1", "pt-BR", photo = photo)

    @Test
    fun `(RF-IA-CONVERSA-014) stopped while the photo goes up - nothing was asked, and the message stays to be sent again`() = runTest {
        gateway.upload = CompletableDeferred()
        val talk = Talk(gateway, backgroundScope)
        talk.ask(withPhoto)
        runCurrent()
        talk.stop()
        runCurrent()
        assertEquals(MessageState.NotSent, talk.now.messages.single().state)
        assertEquals(photo, talk.now.messages.single().photo)
        assertNull(talk.now.conversationId)
        assertTrue(gateway.stopped.isEmpty())
        assertFalse(talk.now.outdated)
    }

    @Test
    fun `(RF-IA-CONVERSA-014) read again, the photo is still on its request, and one from elsewhere is only the mark`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        talk.ask(withPhoto)
        runCurrent()
        answer(gateway.asked[0], "a2", "Certo")
        fun turn(n: Int) = listOf(
            Message("u$n", Role.User, MessageState.Complete, listOf(MessagePart.Attachment, MessagePart.Text("registra"))),
            Message("a$n", Role.Assistant, MessageState.Complete, listOf(MessagePart.Text("Certo"))),
        )
        gateway.stored = MfpResult.Success(Conversation("c1", turn(1) + turn(2)))
        assertNull(talk.reload())
        assertEquals(listOf(null, photo), talk.now.messages.filter { it.role == Role.User }.map { it.photo })
        assertTrue(talk.now.messages.filter { it.role == Role.User }.all { it.hasPhoto })
    }

    @Test
    fun `(RF-IA-CONVERSA-014) an answer cut before it had an id gets its photo back too`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        talk.ask(withPhoto)
        runCurrent()
        talk.stop()
        gateway.stored = MfpResult.Success(
            Conversation(
                "c1",
                listOf(
                    Message("u1", Role.User, MessageState.Complete, listOf(MessagePart.Attachment)),
                    Message("a1", Role.Assistant, MessageState.Interrupted, emptyList()),
                ),
            ),
        )
        gateway.asked[0].says(AnswerEvent.Started("c1", "a1"))
        runCurrent()
        assertNull(talk.reload())
        assertEquals(photo, talk.now.messages.first().photo)
    }

    private val undoable = PrototypeConversations.byState.getValue("resultado")

    @Test
    fun `(RF-IA-CONVERSA-017) ratings go one at a time, and only the last touch counts`() = runTest {
        val talk = Talk(gateway, backgroundScope, undoable)
        val first = CompletableDeferred<MfpResult<Unit>>()
        gateway.ratings += first
        gateway.ratings += CompletableDeferred<MfpResult<Unit>>(MfpResult.Failure(MfpError.Network()))
        talk.rate("resultado-2", Feedback(Rating.Helped))
        talk.rate("resultado-2", Feedback(Rating.NotHelped))
        runCurrent()
        assertEquals(1 to Rating.NotHelped, gateway.rated.size to talk.now.messages.last().rating)
        first.complete(MfpResult.Success(Unit))
        runCurrent()
        // The second did not arrive: what the service took is what shows.
        assertEquals(Rating.Helped to "resultado-2", talk.now.messages.last().rating to talk.now.notRated)
    }

    @Test
    fun `(RF-IA-CONVERSA-005) the undo answered after another conversation came says nothing of it`() = runTest {
        val talk = Talk(gateway, backgroundScope, undoable)
        talk.undo("act-resultado")
        runCurrent()
        // Nothing else is asked while it is on its way, and it is not read again.
        talk.undo("act-resultado")
        ask(talk, "r1")
        talk.reload()
        assertEquals(Triple(1, 0, 0), Triple(gateway.undone.size, gateway.asked.size, gateway.reads))
        talk.restart()
        gateway.undo.complete(MfpResult.Success(UndoResult.Refused))
        runCurrent()
        assertEquals(Conversation(), talk.now)
    }

    @Test
    fun `(RF-IA-CONVERSA-009) the answer arriving in the old conversation does not reach the resumed one`() = runTest {
        val talk = Talk(gateway, backgroundScope)
        ask(talk, "r1")
        talk.resume(undoable)
        gateway.asked[0].says(AnswerEvent.Started("c1", "a1"), AnswerEvent.TextDelta("a1", 0, "Olá"))
        runCurrent()
        assertEquals(undoable, talk.now)
        ask(talk, "r2")
        assertEquals("conv-resultado", gateway.asked[1].conversationId)
    }
}
