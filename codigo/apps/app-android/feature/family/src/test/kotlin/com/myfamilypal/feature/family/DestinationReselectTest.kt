package com.myfamilypal.feature.family

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.navigation.LocalDestinationReselections
import com.myfamilypal.core.navigation.rememberDestinationScrollState
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/**
 * Tapping the current destination at its root scrolls the screen to the top (RF-APP-NAV-003 C04, RN-APP-NAV-005,
 * APP-P-01; CMP-008 of cr01): every root body of the features scrolls with `rememberDestinationScrollState`.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class DestinationReselectTest {
    @get:Rule val compose = createComposeRule()

    private lateinit var scroll: ScrollState
    private val taps = mutableIntStateOf(3)

    private fun show() = compose.setContent {
        CompositionLocalProvider(LocalDestinationReselections provides taps.intValue) {
            scroll = rememberDestinationScrollState()
            Column(Modifier.size(200.dp).verticalScroll(scroll)) {
                repeat(40) { Text("Linha $it", Modifier.height(48.dp)) }
            }
        }
    }

    @Test
    fun `(RF-APP-NAV-003) C04 a new tap on the current destination scrolls the root to the top`() {
        show()
        compose.runOnIdle { runBlocking { scroll.scrollTo(600) } }
        compose.waitForIdle()
        assertEquals(600, scroll.value)
        taps.intValue += 1
        compose.waitForIdle()
        assertEquals(0, scroll.value)
    }

    @Test
    fun `(RN-APP-NAV-004) the count found when the screen is drawn does not scroll it (the kept position stays)`() {
        show()
        compose.runOnIdle { runBlocking { scroll.scrollTo(600) } }
        compose.waitForIdle()
        assertTrue(scroll.value > 0, "taps made before the screen was drawn do not move it")
    }
}
