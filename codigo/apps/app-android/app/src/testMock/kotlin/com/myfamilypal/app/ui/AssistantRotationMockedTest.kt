package com.myfamilypal.app.ui

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowNetworkCapabilities

/** The conversation and what was being written stay when the device turns: the whole app of the mock variant, as [FoodRotationMockedTest]. */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class AssistantRotationMockedTest {
    private val app = createAndroidComposeRule<MainActivity>()

    /** Persona and a validated network, before the Compose rule opens the Activity: the app starts online. */
    private val launch = object : ExternalResource() {
        override fun before() {
            MockLaunch.persona = "admin"
            val manager = ApplicationProvider.getApplicationContext<Context>().getSystemService(ConnectivityManager::class.java)
            val caps = ShadowNetworkCapabilities.newInstance()
            shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
            shadowOf(manager).setNetworkCapabilities(manager.activeNetwork, caps)
        }
    }

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(launch).around(app)

    private fun see(text: String) = app.waitUntilAtLeastOneExists(hasText(text, substring = true), WAIT)

    private fun tap(text: String) {
        see(text)
        app.onAllNodesWithText(text).onFirst().performClick()
    }

    @Test
    fun `Girar no meio da conversa - the messages and the draft stay`() {
        val field = hasSetTextAction() and hasContentDescription("Mensagem para o assistente")
        tap("Continuar com Google")
        app.waitUntilDoesNotExist(hasText("Continuar com Google"), WAIT)
        tap("Assistente")
        app.waitUntilAtLeastOneExists(field, WAIT)
        app.onNode(field).performTextReplacement("quais receitas temos?")
        app.onNodeWithContentDescription("Enviar").performClick()
        see("Nada foi alterado")
        app.onNode(field).performTextReplacement("e amanhã")
        RuntimeEnvironment.setQualifiers("+w844dp-h390dp-land")
        app.activityRule.scenario.recreate()
        see("quais receitas temos?")
        see("Nada foi alterado")
        see("e amanhã")
    }

    private companion object {
        const val WAIT = 20_000L
    }
}
