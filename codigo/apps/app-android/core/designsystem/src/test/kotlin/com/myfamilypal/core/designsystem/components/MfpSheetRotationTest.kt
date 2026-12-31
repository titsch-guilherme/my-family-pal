package com.myfamilypal.core.designsystem.components

import android.app.Application
import android.content.ComponentName
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** RN-APP-TELA-006: a sheet that kept what was changed when the device turned still asks before discarding it (DIV-2477). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-xhdpi")
class MfpSheetRotationTest {
    private val app = createAndroidComposeRule<SheetActivity>()

    private val registered = object : ExternalResource() {
        override fun before() {
            val context = ApplicationProvider.getApplicationContext<Application>()
            shadowOf(context.packageManager).addActivityIfNotPresent(ComponentName(context, SheetActivity::class.java))
            SheetActivity.closed = 0
        }
    }

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(registered).around(app)

    private fun turnAndClose() {
        app.waitForIdle()
        app.activityRule.scenario.recreate()
        app.waitForIdle()
        app.onNodeWithContentDescription("Fechar").performClick()
        app.waitForIdle()
    }

    @Test
    fun `girar com uma escolha trocada - fechar ainda pergunta`() {
        app.onNodeWithText("Quarta").performClick()
        turnAndClose()
        assertEquals("closed without asking", 0, SheetActivity.closed)
    }

    @Test
    fun `girar com um texto digitado - fechar ainda pergunta`() {
        app.onNode(hasSetTextAction()).performClick()
        app.onNode(hasSetTextAction()).performTextInput("a")
        turnAndClose()
        assertEquals("closed without asking", 0, SheetActivity.closed)
    }

    @Test
    fun `girar sem mudar nada - fecha direto`() {
        turnAndClose()
        assertEquals(1, SheetActivity.closed)
    }
}

class SheetActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(ComposeView(this).apply {
            id = 1
            setContent {
                MfpTheme {
                    var day by retain { mutableStateOf(false) }
                    var name by retain { mutableStateOf("") }
                    MfpSheet({ closed++ }, title = "Repetir em") {
                        MfpCheckbox("Quarta", day, { day = it })
                        MfpField("Nome", name, { name = it })
                    }
                }
            }
        })
    }

    companion object {
        var closed = 0
    }
}
