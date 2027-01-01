package com.myfamilypal.feature.goals

import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.view.accessibility.AccessibilityManager
import androidx.activity.ComponentActivity
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotFocused
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.core.app.ApplicationProvider
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowDialog

/** With a screen reader, what opens from "Mais ações" of a goal gives the focus back to it when it closes (DIV-2659). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class ActionsReaderFocusTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()

    @Before
    fun talkBack() {
        shadowOf(ApplicationProvider.getApplicationContext<Context>().getSystemService(AccessibilityManager::class.java)).apply {
            setEnabledAccessibilityServiceList(listOf(AccessibilityServiceInfo()))
            setEnabled(true)
            setTouchExplorationEnabled(true)
        }
    }

    private fun opened() = HealthScreens(compose).apply {
        goal("g-weight")
        // The notices of a screen that just opened wait for the reader (DIV-2735).
        compose.mainClock.advanceTimeBy(1_500)
    }

    @Test
    fun `(RNF-USAB-006) after the goal is completed and reactivated the reader is on the actions of the goal`() {
        val app = opened()
        app.control("Mais ações").assertIsNotFocused()
        app.tap("Mais ações")
        app.tap("Concluir")
        app.settle()
        app.control("Mais ações").assertIsFocused()
        app.tap("Mais ações")
        app.tap("Reativar")
        app.settle()
        app.control("Mais ações").assertIsFocused()
    }

    @Test
    fun `(RNF-USAB-006) after the goal is archived the reader is on the actions of the goal`() {
        val app = opened()
        app.tap("Mais ações")
        app.tap("Arquivar")
        app.settle()
        app.control("Mais ações").assertIsFocused()
    }

    @Test
    fun `(RNF-USAB-006) the sheet that registers a value does not send the reader to the actions of the goal`() {
        val app = opened()
        app.tap("Mais ações")
        app.tap("Concluir")
        app.settle()
        app.tap("Mais ações")
        app.tap("Reativar")
        app.settle()
        app.tap("Registrar peso")
        app.control("Mais ações").assertIsNotFocused()
    }

    @Test
    fun `(RNF-USAB-006) after the edition is left the reader is on the actions of the goal`() {
        val app = opened()
        app.tap("Mais ações")
        app.tap("Editar nome, alvo ou prazo")
        app.tap("Voltar")
        app.settle()
        app.control("Mais ações").assertIsFocused()
    }

    @Test
    fun `(RNF-USAB-006) after the deletion is given up the reader is on the actions of the goal`() {
        val app = opened()
        app.tap("Mais ações")
        app.tap("Excluir")
        compose.runOnIdle { @Suppress("DEPRECATION") ShadowDialog.getShownDialogs().last { it.isShowing }.onBackPressed() }
        app.settle()
        app.control("Mais ações").assertIsFocused()
    }

    @Test
    fun `(RNF-USAB-006) after the goal is completed on the list its card is gone and the reader is on the title`() {
        val app = HealthScreens(compose).apply { goals() }
        app.control("Chegar a 78 kg").fetchSemanticsNode().config[SemanticsActions.CustomActions].first().action()
        app.settle()
        app.tap("Concluir")
        app.settle()
        compose.onNode(hasText("Objetivos") and isHeading()).assertIsFocused()
    }

    /** A pane title is another screen for TalkBack, which starts over from the top (DIV-2659). */
    @Test
    fun `(RNF-USAB-006) the notice of what was done is spoken and is not another screen`() {
        val app = opened()
        app.tap("Mais ações")
        app.tap("Concluir")
        app.sees("Objetivo concluído.")
        compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsProperties.PaneTitle)).assertCountEquals(0)
        compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion) and hasAnyDescendant(hasText("Objetivo concluído.")), useUnmergedTree = true).assertCountEquals(1)
    }
}
