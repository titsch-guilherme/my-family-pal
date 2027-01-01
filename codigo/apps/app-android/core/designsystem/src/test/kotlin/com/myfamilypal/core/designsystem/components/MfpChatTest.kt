package com.myfamilypal.core.designsystem.components

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.pressKey
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.test.withKeyDown
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** ChatBubble and Composer: what the assistant may write, what is read aloud, and when a message can be sent. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w390dp-h844dp")
class MfpChatTest {
    @get:Rule val compose = createComposeRule()

    private val sent = mutableListOf<String>()
    private var stops = 0
    private var text by mutableStateOf("")
    private var responding by mutableStateOf(false)
    private var overLimit by mutableStateOf<String?>(null)
    private var enabled by mutableStateOf(true)

    private fun composer() = compose.setContent {
        MfpTheme { MfpComposer(text, { text = it }, { sent += it }, MfpComposerLabels("Message", "Message", "Send", "Stop"), enabled = enabled, responding = responding, onStop = { stops++ }, overLimit = overLimit) }
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) the field counts as a dock, so a notice of the app stays above it`() {
        val docks = MfpDocks()
        var open by mutableStateOf(true)
        compose.setContent {
            MfpTheme { CompositionLocalProvider(LocalMfpDocks provides docks) { if (open) MfpComposer(text, {}, {}, MfpComposerLabels("Message", "Message", "Send", "Stop")) } }
        }
        compose.runOnIdle { assertTrue(docks.height > 0) }
        open = false
        compose.waitForIdle()
        assertEquals(0, docks.height)
    }

    @Test
    fun `text of the assistant - paragraphs, lists that go on after a blank line, and numbers that go on counting`() {
        assertEquals(
            listOf(
                ChatBlock(ChatBlock.Kind.Paragraph, listOf("Two:")),
                ChatBlock(ChatBlock.Kind.Bullets, listOf("rice", "beans")),
                ChatBlock(ChatBlock.Kind.Paragraph, listOf("And then", "more")),
                ChatBlock(ChatBlock.Kind.Numbers, listOf("eggs"), start = 3),
            ),
            chatBlocksOf("Two:\n- rice\n\n- beans\nAnd then\nmore\n\n3. eggs"),
        )
    }

    @Test
    fun `only bold is drawn - links and HTML stay as the characters they are`() {
        val line = chatInline("**Done**, see [this](https://x.y) <b>now</b> and 2 ** 3")
        assertEquals("Done, see [this](https://x.y) <b>now</b> and 2 ** 3", line.text)
        assertEquals(listOf(0 to 4), line.spanStyles.map { it.start to it.end })
    }

    @Test
    fun `the author is read before the text, and only an announced bubble is a live region`() {
        compose.setContent { MfpTheme { MfpChatBubble(MfpChatFrom.Assistant, authorLabel = "Assistant said", announce = true) { MfpChatText("Hello") } } }
        compose.onNodeWithText("Hello").assert(
            SemanticsMatcher("reads the author first") { node -> node.config[SemanticsProperties.Text].map { it.text } == listOf("Assistant said", "Hello") },
        ).assert(SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Polite))
    }

    @Test
    fun `sends the text without the spaces around it, by the button and by the keyboard`() {
        composer()
        compose.onNodeWithContentDescription("Send").assertIsNotEnabled()
        compose.onNode(hasSetTextAction()).performTextInput("  hello ")
        compose.onNodeWithContentDescription("Send").assertIsEnabled().performClick()
        compose.onNode(hasSetTextAction()).performImeAction()
        assertEquals(listOf("hello", "hello"), sent)
    }

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun `physical keyboard - Enter sends and Shift+Enter breaks the line`() {
        composer()
        compose.onNode(hasSetTextAction()).performTextInput("hello")
        compose.onNode(hasSetTextAction()).performKeyInput { withKeyDown(Key.ShiftLeft) { pressKey(Key.Enter) } }
        compose.runOnIdle { assertEquals("hello\n", text) }
        assertEquals(emptyList(), sent)
        compose.onNode(hasSetTextAction()).performKeyInput { pressKey(Key.Enter) }
        assertEquals(listOf("hello"), sent)
    }

    @Test
    fun `while an answer arrives the button stops it, and nothing is sent`() {
        responding = true
        composer()
        compose.onNode(hasSetTextAction()).performTextInput("next")
        compose.onNode(hasSetTextAction()).performImeAction()
        compose.onNodeWithContentDescription("Stop").performClick()
        assertEquals(emptyList(), sent)
        assertEquals(1, stops)
    }

    @Test
    fun `over the limit or turned off, nothing can be sent`() {
        text = "long"
        overLimit = "2,140 of 2,000 characters"
        composer()
        compose.onNodeWithText("2,140 of 2,000 characters").assertExists()
        compose.onNodeWithContentDescription("Send").assertIsNotEnabled()
        overLimit = null
        enabled = false
        compose.onNodeWithContentDescription("Send").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Message").assertIsNotEnabled()
    }
}
