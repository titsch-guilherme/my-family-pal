package com.myfamilypal.feature.assistant

import com.myfamilypal.feature.assistant.adapters.inbound.Block
import com.myfamilypal.feature.assistant.adapters.inbound.blocksOf
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.THINKING
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** What each event of an answer changes in the conversation: the rules alone, with no service and no screen. */
class ConversationTest {
    private val failed = MessagePart.Notice(NoticeKind.Error, "assistant.error.failed", retry = true)
    private val card = MessagePart.ResultCard("act-1", ActionDomain.Health, "Peso", "62 kg")

    private fun Conversation.hear(vararg events: AnswerEvent) = events.fold(this, Conversation::received)
    private val Conversation.last get() = messages.last()

    private val answering = Conversation().asked("r1", "oi").hear(AnswerEvent.Started("c1", "a1"))

    @Test
    fun `text and cards take the place of their index, whatever arrives between them`() {
        val done = answering.hear(
            AnswerEvent.TextDelta("a1", 0, "Pron"),
            AnswerEvent.TextDelta("a1", 0, "to."),
            AnswerEvent.PartAdded("a1", 2, card),
            AnswerEvent.Completed("a1"),
        )
        assertEquals("c1", done.conversationId)
        assertEquals(listOf(MessagePart.Text("Pronto."), MessagePart.Unknown, card), done.last.parts)
        assertEquals(MessageState.Complete, done.last.state)
        assertFalse(done.isAnswering)
    }

    @Test
    fun `the activity changes with the tools and goes away with the text`() {
        assertEquals(THINKING, answering.activity)
        val reading = answering.hear(AnswerEvent.ToolStarted("a1", "assistant.status.reading"))
        assertEquals("assistant.status.reading", reading.activity)
        assertEquals(THINKING, reading.hear(AnswerEvent.ToolFinished("a1")).activity)
        assertNull(reading.hear(AnswerEvent.TextDelta("a1", 0, "Oi")).activity)
    }

    @Test
    fun `a refusal has no start and points to the request, so both go away when it is sent again`() {
        val refused = Conversation().asked("r1", "oi").hear(AnswerEvent.Failed("a1", failed))
        assertEquals("r1", refused.last.refuses)
        assertEquals(listOf("r1"), refused.asked("r1", "oi").messages.map { it.messageId })
    }

    @Test
    fun `an emergency notice before a refusal is kept with it`() {
        val notice = MessagePart.Notice(NoticeKind.Safety, "assistant.safety.emergency")
        val refused = Conversation().asked("r1", "dor no peito").hear(AnswerEvent.PartAdded("a1", 0, notice), AnswerEvent.Failed("a1", failed))
        assertEquals(listOf(notice, failed), refused.last.parts)
        assertEquals("r1", refused.last.refuses)
    }

    @Test
    fun `the same asked again takes the place of an attempt that did nothing, and only of that`() {
        val nothingDone = answering.hear(AnswerEvent.Failed("a1", failed))
        assertEquals(listOf("r2"), nothingDone.asked("r2", "oi").messages.map { it.messageId })
        assertEquals(3, nothingDone.asked("r2", "outra coisa").messages.size)
        val somethingDone = answering.hear(AnswerEvent.PartAdded("a1", 0, card), AnswerEvent.Failed("a1", failed))
        assertEquals(3, somethingDone.asked("r2", "oi").messages.size)
        val unknown = answering.hear(AnswerEvent.Failed("a1", failed.copy(kind = NoticeKind.Unavailable)))
        assertEquals(3, unknown.asked("r2", "oi").messages.size)
    }

    @Test
    fun `the same request answered from the start again leaves nothing twice`() {
        val cut = answering.hear(AnswerEvent.TextDelta("a1", 0, "Par")).cut()
        val again = cut.asked("r2", "oi").hear(AnswerEvent.Started("c1", "a1"))
        assertEquals(listOf("r2", "a1"), again.messages.map { it.messageId })
        assertEquals(emptyList(), again.last.parts)
    }

    @Test
    fun `a cut keeps what arrived, and leaves a mark even when nothing had`() {
        val withText = answering.hear(AnswerEvent.TextDelta("a1", 0, "Par")).cut()
        assertEquals(MessageState.Interrupted to "Par", withText.last.state to withText.last.text)
        assertTrue(withText.outdated)
        val before = Conversation().asked("r1", "oi").cut()
        assertEquals(listOf(MessageState.Complete, MessageState.Interrupted), before.messages.map { it.state })
        assertEquals(listOf(Block.Bubble(emptyList(), isLast = true)), blocksOf(before.last))
    }

    @Test
    fun `reading again keeps what only this screen knows, and waits while the service still writes`() {
        val here = answering.hear(AnswerEvent.TextDelta("a1", 0, "Par")).cut().asked("r2", "e amanhã?").notSent("r2")
        val stored = Conversation("c1", listOf(Message("s1", Role.User, MessageState.Complete, listOf(MessagePart.Text("oi"))), Message("a1", Role.Assistant, MessageState.Complete, listOf(card))))
        val read = here.readAgain(stored)
        assertEquals(listOf("s1", "a1", "r2"), read.messages.map { it.messageId })
        assertFalse(read.outdated)
        val writing = stored.copy(messages = stored.messages.map { it.copy(state = MessageState.Streaming) })
        assertEquals(here, here.readAgain(writing))
    }

    @Test
    fun `a conversation deleted elsewhere leaves only what was never sent`() {
        val here = answering.hear(AnswerEvent.Completed("a1")).asked("r2", "e amanhã?").notSent("r2")
        assertEquals(Conversation(messages = listOf(here.last)), here.gone())
    }

    @Test
    fun `blocks - text and cards share a bubble, notices and unknown parts do not`() {
        val text = MessagePart.Text("Criei dois.")
        val message = Message("a1", Role.Assistant, MessageState.Complete, listOf(text, card, MessagePart.Unknown, failed))
        assertEquals(listOf(Block.Bubble(listOf(text, card), isLast = false), Block.Notice(failed)), blocksOf(message))
        assertEquals(emptyList(), blocksOf(message.copy(parts = listOf(MessagePart.Unknown))))
    }
}
