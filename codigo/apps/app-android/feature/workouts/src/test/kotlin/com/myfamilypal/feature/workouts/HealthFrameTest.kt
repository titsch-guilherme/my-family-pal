package com.myfamilypal.feature.workouts

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.inbound.HealthFrame
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** The frame of the Saúde screens: the notice above the dock takes room only while it shows (RN-SAU-TREINO-019). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp")
class HealthFrameTest {
    @get:Rule val compose = createComposeRule()

    private object NoNavigation : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    @Test
    fun `The list goes down to the dock while there is no notice`() {
        val host = SnackbarHostState()
        compose.setContent {
            MfpTheme {
                CompositionLocalProvider(LocalMfpNavigator provides NoNavigation) {
                    HealthFrame(
                        title = "Exercícios", snackbar = host, snackbarAboveDock = true, scroll = false,
                        dock = { Box(Modifier.fillMaxWidth().height(80.dp).testTag("dock")) },
                    ) { Box(Modifier.fillMaxSize().testTag("list")) }
                }
            }
        }
        fun gap() = compose.onNodeWithTag("dock").getUnclippedBoundsInRoot().top - compose.onNodeWithTag("list").getUnclippedBoundsInRoot().bottom
        assertEquals("only the bottom padding of the content", 24f, gap().value, 0.5f)
        CoroutineScope(Dispatchers.Main).launch { host.showSnackbar(MfpSnackbarVisuals("Sem conexão")) }
        compose.waitForIdle()
        assertTrue("the notice sits between the list and the dock", gap() > 24.dp + 16.dp)
    }
}
