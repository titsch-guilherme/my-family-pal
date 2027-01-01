package com.myfamilypal.feature.assistant

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AssistantField
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.SequentialIdGenerator
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantViewModel
import com.myfamilypal.feature.assistant.adapters.inbound.LocalMicrophoneAccess
import com.myfamilypal.feature.assistant.adapters.inbound.LocalPhotoSource
import com.myfamilypal.feature.assistant.adapters.inbound.MicrophoneAccess
import com.myfamilypal.feature.assistant.adapters.inbound.PhotoSource
import com.myfamilypal.feature.assistant.adapters.inbound.PhotoWays
import com.myfamilypal.feature.assistant.application.OpenTalk
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.ReducePhoto
import com.myfamilypal.feature.assistant.domain.ReducedPhoto
import org.robolectric.shadows.ShadowLooper
import java.util.concurrent.TimeUnit
import kotlin.test.assertEquals

/** The screen of the assistant over a service that says only what the test makes it say. */
class AssistantHarness(
    private val compose: ComposeContentTestRule,
    val gateway: ScriptedGateway = ScriptedGateway(),
    initial: Conversation = Conversation(),
    online: Boolean = true,
    preferences: MemberPreferencesStore = MemberPreferencesStore(),
    val createdFood: CreatedFood = CreatedFood(),
    reducePhoto: ReducePhoto = ReducePhoto { ReducedPhoto.Ready(Photo(it.toByteArray())) },
    val dictation: ScriptedDictation = ScriptedDictation(),
    val workout: ScriptedWorkout = ScriptedWorkout(),
    asked: AssistantField = AssistantField(),
    val open: OpenTalk = OpenTalk(),
) {
    val wentTo = mutableListOf<MfpRoute>()
    private val connectivity = FixedConnectivity(online)
    private val viewModel = AssistantViewModel(
        gateway,
        connectivity,
        FakeSessionProvider(Session("guilherme", "family-1", "admin", displayName = "Guilherme Castro")),
        preferences,
        createdFood,
        reducePhoto,
        dictation,
        workout,
        SequentialIdGenerator("r"),
        initial,
        asked,
        open,
    )
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) {
            wentTo += route
        }
        override fun back() = Unit
    }

    /** The next photo of the camera or of the gallery. The address says which one gave it. */
    private val photos = PhotoSource { onLeave, onPicked ->
        fun from(way: String): () -> Unit = {
            onLeave()
            onPicked(way)
        }
        PhotoWays(from("camera"), from("galeria"))
    }

    init {
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator, LocalPhotoSource provides photos, LocalMicrophoneAccess provides MicrophoneAccess { answer -> { answer(dictation.isAllowed) } }) { MfpTheme { AssistantRoute(viewModel) } }
        }
        settle()
    }

    val requests get() = gateway.asked.map { it.request }
    val field: SemanticsNodeInteraction get() = compose.onNodeWithContentDescription("Mensagem para o assistente")

    fun settle() {
        ShadowLooper.idleMainLooper()
        compose.waitForIdle()
    }

    /** Time goes by, as for who leaves the screen open. */
    fun leaveOpen(seconds: Long) {
        ShadowLooper.idleMainLooper(seconds, TimeUnit.SECONDS)
        compose.waitForIdle()
    }

    fun write(text: String) {
        field.performTextReplacement(text)
        settle()
    }

    fun tap(label: String) {
        val control = compose.onNode((hasText(label) or hasContentDescription(label)) and hasClickAction())
        // The suggestions go on beyond the edge of the screen.
        if (compose.onAllNodes(hasText(label) and hasAnyAncestor(hasScrollAction())).fetchSemanticsNodes().isNotEmpty()) control.performScrollTo()
        control.performClick()
        settle()
    }

    fun send(text: String) {
        write(text)
        tap("Enviar")
    }

    fun says(vararg events: AnswerEvent) {
        gateway.asked.last().says(*events)
        settle()
    }

    fun ends(error: MfpError? = null) {
        gateway.asked.last().ends(error)
        settle()
    }

    fun setOnline(online: Boolean) {
        connectivity.set(online)
        settle()
    }

    private fun showing(text: String) = compose.onAllNodes(hasText(text, substring = true)).fetchSemanticsNodes().size

    /** What the empty field asks for, when that is not its own name. */
    val hint: String? get() = this.field.fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)

    fun sees(vararg texts: String) = texts.forEach { compose.onNode(hasText(it, substring = true)).assertIsDisplayed() }
    fun offers(vararg suggestions: String) = suggestions.forEach { compose.onNode(hasText(it) and hasClickAction()).performScrollTo().assertIsDisplayed() }
    fun seesTimes(text: String, times: Int) = assertEquals(times, showing(text), text)
    fun doesNotSee(vararg texts: String) = texts.forEach { seesTimes(it, 0) }
    fun hasButton(label: String, enabled: Boolean = true) =
        compose.onNode((hasText(label) or hasContentDescription(label)) and hasClickAction()).run { if (enabled) assertIsEnabled() else assertIsNotEnabled() }

    fun hasNoButton(label: String) =
        assertEquals(0, compose.onAllNodes((hasText(label) or hasContentDescription(label)) and hasClickAction()).fetchSemanticsNodes().size, label)

    /** Texts a screen reader is told about without being asked. */
    fun announced(): List<List<String>> = compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion)).fetchSemanticsNodes()
        .map { node -> node.config.getOrNull(SemanticsProperties.Text).orEmpty().map { it.text } }
}
