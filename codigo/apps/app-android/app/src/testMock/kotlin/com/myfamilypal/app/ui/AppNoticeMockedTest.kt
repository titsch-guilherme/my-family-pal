package com.myfamilypal.app.ui

import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.rules.ActivityScenarioRule
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import com.myfamilypal.core.navigation.AppNotice
import com.myfamilypal.core.navigation.MfpRoute
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The whole app of the mock variant: what ended after its screen was left tells it on the screen now open. */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class AppNoticeMockedTest {
    private val app: AndroidComposeTestRule<ActivityScenarioRule<MainActivity>, MainActivity> = createAndroidComposeRule<MainActivity>()
    private val launch = object : ExternalResource() {
        override fun before() { MockLaunch.persona = "admin" }
    }

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(launch).around(app)

    private fun tap(text: String) {
        app.waitUntilAtLeastOneExists(hasText(text), WAIT)
        app.onAllNodesWithText(text).onFirst().performClick()
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C01 o aviso do registro aparece na tela em que a pessoa estiver, e Ver diário abre o diário`() {
        tap("Continuar com Google")
        app.waitUntilDoesNotExist(hasText("Continuar com Google"), WAIT)
        tap("Família")
        app.activity.notices.show(AppNotice({ "Banana registrado no café da manhã." }, AppNotice.Action({ "Ver diário" }) { it.navigate(MfpRoute.Diary()) }))
        app.waitUntilAtLeastOneExists(hasText("Banana registrado no café da manhã."), WAIT)
        tap("Ver diário")
        app.waitUntilAtLeastOneExists(hasContentDescription("Hoje, ", substring = true), WAIT)
    }

    private companion object {
        const val WAIT = 10_000L
    }
}
