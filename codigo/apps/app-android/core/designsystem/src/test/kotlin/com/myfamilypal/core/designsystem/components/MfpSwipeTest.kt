package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.TouchInjectionScope
import androidx.compose.ui.test.click
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipe
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipeRight
import androidx.compose.ui.test.swipeUp
import androidx.compose.ui.unit.dp
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals

/** The swipe between days and weeks (DEC-526): what counts as one, and the gestures it leaves to the content. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w390dp-h844dp-xhdpi")
class MfpSwipeTest {
    @get:Rule val compose = createComposeRule()

    private val went = mutableListOf<String>()

    private fun gesture(tag: String = "tela", gesture: TouchInjectionScope.() -> Unit): List<String> {
        compose.setContent {
            Box(Modifier.fillMaxSize().testTag("tela").mfpSwipePeriod(onPrevious = { went += "anterior" }, onNext = { went += "seguinte" })) {
                Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
                    Row(Modifier.fillMaxWidth().testTag("carrossel").horizontalScroll(rememberScrollState())) { repeat(20) { Box(Modifier.size(80.dp)) { Text("$it") } } }
                    repeat(40) { Text("Linha $it", Modifier.height(56.dp)) }
                }
            }
        }
        compose.onNodeWithTag(tag).performTouchInput(gesture)
        compose.waitForIdle()
        return went
    }

    @Test
    fun `right to left goes to the next period, once`() = assertEquals(listOf("seguinte"), gesture { swipeLeft() })

    @Test
    fun `left to right goes to the previous period, once`() = assertEquals(listOf("anterior"), gesture { swipeRight() })

    @Test
    fun `a short drag changes nothing`() = assertEquals(emptyList(), gesture { swipe(center, center - Offset(40.dp.toPx(), 0f)) })

    @Test
    fun `scrolling and tapping change nothing`() = assertEquals(emptyList(), gesture { swipeUp(); click() })

    @Test
    fun `a row that scrolls sideways keeps its gesture`() = assertEquals(emptyList(), gesture("carrossel") { swipeLeft() })
}
