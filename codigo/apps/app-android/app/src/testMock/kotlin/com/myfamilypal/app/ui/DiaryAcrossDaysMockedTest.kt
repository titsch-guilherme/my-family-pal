package com.myfamilypal.app.ui

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.hasAnySibling
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.rules.ActivityScenarioRule
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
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

private typealias SectionsApp = AndroidComposeTestRule<ActivityScenarioRule<MainActivity>, MainActivity>

/**
 * The diary kept under "Adicionar alimento" in the whole app of the mock variant: another day, back to today and two logs
 * from the notice "Ver diário", as journey 02/03 does on the device.
 */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class DiaryAcrossDaysMockedTest {
    private val app: SectionsApp = createAndroidComposeRule<MainActivity>()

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

    private fun see(matcher: SemanticsMatcher) = app.waitUntilAtLeastOneExists(matcher, WAIT)

    private fun see(text: String) = see(hasText(text))

    private fun tap(text: String) {
        see(text)
        app.onAllNodesWithText(text).onFirst().performClick()
    }

    private fun signIn() {
        tap("Continuar com Google")
        app.waitUntilDoesNotExist(hasText("Continuar com Google"), WAIT)
    }

    /** Quick calories in the breakfast of the day on screen, then "Ver diário" on the notice. */
    private fun logQuick(kcal: String) {
        see("Copiar de outro dia")
        app.onAllNodes(hasText("Adicionar") and hasAnySibling(hasText("Copiar de outro dia"))).onFirst().performScrollTo().performClick()
        tap("Calorias rápidas")
        val field = hasSetTextAction() and (hasText("Calorias", substring = true) or hasContentDescription("Calorias", substring = true))
        see(field)
        app.onAllNodes(field).onFirst().performTextInput(kcal)
        tap("Registrar")
        tap("Ver diário")
        app.waitForIdle()
    }

    /** The day on screen ("Ontem", "Hoje") and its total. */
    private fun seeDay(day: String, kcal: String) {
        see(hasContentDescription("$day, ", substring = true))
        see(hasContentDescription("Consumido $kcal de 2.200 kcal"))
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C03 O dia soma cada registro depois de passar por outro dia`() {
        signIn()
        tap("Alimentação")
        tap("Diário")
        seeDay("Hoje", "1.247")
        app.onAllNodes(hasContentDescription("Dia anterior")).onFirst().performClick()
        seeDay("Ontem", "2.140")
        logQuick("89")
        seeDay("Ontem", "2.229")
        tap("Hoje")
        seeDay("Hoje", "1.247")
        // The diary left on yesterday is still in the stack: "Ver diário" brings it back on the day of the log.
        logQuick("71")
        seeDay("Hoje", "1.318")
        logQuick("50")
        seeDay("Hoje", "1.368")
    }

    private companion object {
        const val WAIT = 10_000L
    }
}
