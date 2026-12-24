package com.myfamilypal.app.ui

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasStateDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.rules.ActivityScenarioRule
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowNetworkCapabilities

private typealias TourApp = AndroidComposeTestRule<ActivityScenarioRule<MainActivity>, MainActivity>

/**
 * The module tour in the whole app of the mock variant (09-onboarding): when it opens over the real Home. Each test
 * starts with the storage of a device where the app was just installed.
 */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class OnboardingMockedTest {
    private val app: TourApp = createAndroidComposeRule<MainActivity>()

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

    private fun see(text: String) = app.waitUntilAtLeastOneExists(hasText(text), WAIT)

    private fun tap(text: String) {
        see(text)
        app.onNode(hasText(text)).performClick()
        app.waitForIdle()
    }

    private fun count(text: String) = app.onAllNodes(hasText(text)).fetchSemanticsNodes().size

    @Test
    fun `(RF-ONB-MODULOS-001) C03 Antes de entrar na conta - the sign-in shows no tour`() {
        see("Continuar com Google")
        app.mainClock.advanceTimeBy(60_000)
        assertEquals(0, count(WELCOME))
        assertEquals(0, count("Pular"))
    }

    @Test
    fun `(RF-ONB-REGISTRO-002) C01 Reinstalar - with nothing on the device the whole tour opens over the Home`() {
        tap("Continuar com Google")
        see(WELCOME)
        // Below the tour, the app is not there for the screen reader.
        assertEquals(0, count("Família"))
        tap("Pular")
        see("Família")
    }

    @Test
    fun `(RF-ONB-REGISTRO-003) C03 Girar ou desdobrar - stays on Saúde`() {
        tap("Continuar com Google")
        repeat(3) { tap("Continuar") }
        see(HEALTH)
        app.activityRule.scenario.recreate()
        see(HEALTH)
        app.waitUntilAtLeastOneExists(hasStateDescription("Página 4 de 5"), WAIT)
    }

    private companion object {
        const val WELCOME = "A casa inteira num lugar só"
        const val HEALTH = "Treine sem perder a conta"
        const val WAIT = 10_000L
    }
}
