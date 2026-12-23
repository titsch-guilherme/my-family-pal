package com.myfamilypal.app.capturas

import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.test.core.app.ActivityScenario
import androidx.test.core.app.ApplicationProvider
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import com.myfamilypal.core.designsystem.components.MfpNavTags
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowNetworkCapabilities

/**
 * RF-APP-NAV-005 C01 on Android: an invite link opens the entry flow on top, with no bar, rail or drawer. The state
 * `nav-entrada` of the capture script (evidence only, not compared with the prototype), in the two sizes of the web.
 */
@OptIn(ExperimentalRoborazziApi::class, ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class NavigationEntryScreenshotTest {
    @get:Rule val compose = createEmptyComposeRule()

    private fun open(file: String) {
        MockLaunch.persona = "admin"
        val context = ApplicationProvider.getApplicationContext<Context>()
        val manager = context.getSystemService(ConnectivityManager::class.java)
        val caps = ShadowNetworkCapabilities.newInstance()
        shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
        shadowOf(manager).setNetworkCapabilities(manager.activeNetwork, caps)
        val link = Intent(Intent.ACTION_VIEW, Uri.parse("https://my-family-pal.com/invite/$TOKEN"), context, MainActivity::class.java)
        ActivityScenario.launch<MainActivity>(link).use {
            compose.waitUntilAtLeastOneExists(hasText("Guilherme", substring = true), WAIT)
            compose.waitForIdle()
            listOf(MfpNavTags.TAB_BAR, MfpNavTags.RAIL, MfpNavTags.DRAWER).forEach { tag ->
                assertEquals("no $tag on the entry flow", 0, compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().size)
            }
            captureScreenRoboImage("build/outputs/roborazzi/and-nav-entrada-$file.png")
        }
    }

    @Test
    @Config(qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
    fun `(RF-APP-NAV-005) C01 Telas de entrada sem navegacao - compact`() = open("compact")

    @Test
    @Config(qualifiers = "pt-rBR-w1440dp-h900dp-land-notnight-xhdpi")
    fun `(RF-APP-NAV-005) C01 Telas de entrada sem navegacao - large`() = open("large")

    private companion object {
        const val TOKEN = "token-pedro-0000000000000"
        const val WAIT = 10_000L
    }
}
