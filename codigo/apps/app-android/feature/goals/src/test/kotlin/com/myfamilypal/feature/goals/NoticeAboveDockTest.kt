package com.myfamilypal.feature.goals

import androidx.activity.ComponentActivity
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Objetivos: the notice never covers "Novo objetivo" (approved Snackbar, DIV-2736). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp")
class NoticeAboveDockTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()

    private fun noticeStaysAboveTheButton() {
        val app = HealthScreens(compose).apply { goals() }
        app.control("Chegar a 78 kg").fetchSemanticsNode().config[SemanticsActions.CustomActions].first().action()
        app.settle()
        app.tap("Concluir")
        val notice = compose.onNodeWithText("Objetivo concluído.", useUnmergedTree = true).getUnclippedBoundsInRoot()
        val button = app.control("Novo objetivo").getUnclippedBoundsInRoot()
        assertTrue(notice.bottom < button.top, "the notice ends at ${notice.bottom}, the button starts at ${button.top}")
    }

    @Test
    fun `on the phone`() = noticeStaysAboveTheButton()

    @Test
    @Config(qualifiers = "pt-rBR-w673dp-h841dp")
    fun `on the foldable`() = noticeStaysAboveTheButton()

    @Test
    @Config(fontScale = 2f)
    fun `with the 200 percent font`() = noticeStaysAboveTheButton()
}
