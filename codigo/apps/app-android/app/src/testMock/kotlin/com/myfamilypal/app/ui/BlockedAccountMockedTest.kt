package com.myfamilypal.app.ui

import android.content.Intent
import android.net.Uri
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Conta bloqueada (RF-IDF-AUTH-012) in the whole app, mock variant: no journey can block an account (needs an operator). */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class BlockedAccountMockedTest {
    private val app = createAndroidComposeRule<MainActivity>()

    private val launch = object : ExternalResource() {
        override fun before() { MockLaunch.persona = "admin" }
    }

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(launch).around(app)

    private fun see(text: String) = app.waitUntilAtLeastOneExists(hasText(text), 10_000)

    private fun count(text: String) = app.onAllNodesWithText(text).fetchSemanticsNodes().size

    private fun openFamilyAndBlock() {
        see("Continuar com Google")
        app.onAllNodesWithText("Continuar com Google").onFirst().performScrollTo().performClick()
        see("Família")
        app.onAllNodesWithText("Família").onFirst().performClick()
        see("Marina")
        runBlocking { app.activity.sessionProvider.block() }
        see(TITLE)
    }

    @Test
    fun `(RF-IDF-AUTH-012) C01 the block takes the place of the whole app, without navigation nor family data, also over a link`() {
        openFamilyAndBlock()
        assertEquals(0, count("Família"))
        assertEquals(0, count("Marina"))
        app.runOnUiThread { app.activity.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://my-family-pal.com/invite/t"), app.activity, MainActivity::class.java)) }
        app.waitForIdle()
        assertEquals(1, count(TITLE))
    }

    @Test
    fun `(RF-IDF-AUTH-012) C05 back to the login shows the intro and the app opens again with the next sign-in`() {
        openFamilyAndBlock()
        app.onAllNodesWithText("Voltar para o login").onFirst().performScrollTo().performClick()
        see("Continuar com Google")
        assertEquals(0, count(TITLE))
        app.onAllNodesWithText("Continuar com Google").onFirst().performScrollTo().performClick()
        see("Família")
    }

    private companion object {
        const val TITLE = "Sua conta está bloqueada"
    }
}
