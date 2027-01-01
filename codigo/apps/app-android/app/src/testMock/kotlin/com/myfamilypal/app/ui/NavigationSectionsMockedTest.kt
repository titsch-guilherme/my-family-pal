package com.myfamilypal.app.ui

import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.view.accessibility.AccessibilityManager
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isFocused
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.isOn
import androidx.compose.ui.test.isSelected
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.rules.ActivityScenarioRule
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import com.myfamilypal.core.designsystem.components.MFP_SESSION_BAR_TAG
import com.myfamilypal.core.designsystem.components.MfpNavTags
import com.myfamilypal.core.testing.SimulatedKeyboard
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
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
 * Mocked tests of the sections of a destination and of inner screens on Android (RF-APP-NAV-007 and RF-APP-NAV-005),
 * the layer the case table asks for: the whole app of the mock variant (in-memory adapters, the seed family of
 * Guilherme) opened on the JVM and used as a person uses it. The rules alone are in `core:navigation` (unit tests);
 * these go through the real screens, the section selector, the drawer and the system back.
 * The system back on an inner screen and on a root screen is RF-APP-NAV-009.
 */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class NavigationSectionsMockedTest {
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

    /** The section selector of the destination: its options are tabs, the current one selected. */
    private fun section(name: String) = hasText(name) and isSelected() and !hasAnyAncestor(hasTestTag(MfpNavTags.DRAWER))

    /** The section on screen, waiting for the screen to follow the tap or the back. */
    private fun onSection(name: String) = see(section(name))

    private fun inBar(name: String) = hasText(name) and hasAnyAncestor(hasTestTag(MfpNavTags.TAB_BAR))

    private fun back() {
        app.runOnUiThread { app.activity.onBackPressedDispatcher.onBackPressed() }
        app.waitForIdle()
    }

    private fun health() {
        signIn()
        tap("Saúde")
        onSection("Treinos")
    }

    private fun deletesAGoalOnItsScreen() {
        signIn()
        tap("Saúde")
        tap("Objetivos")
        tap("Chegar a 78 kg")
        see(hasContentDescription("Mais ações"))
        app.onNode(hasContentDescription("Mais ações")).performClick()
        tap("Excluir")
        see("Excluir “Chegar a 78 kg”?")
        app.onNode(hasText("Entendo que", substring = true) and hasClickAction()).performClick()
        app.onAllNodesWithText("Excluir").onLast().performClick()
        see("Objetivo excluído.")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) the goal deleted on its own screen is said by the app on the one the person goes back to`() {
        deletesAGoalOnItsScreen()
        onSection("Objetivos")
    }

    @Test
    fun `(RNF-USAB-006) with a screen reader the goal deleted on its own screen leaves the reader on the title of the next one`() {
        shadowOf(ApplicationProvider.getApplicationContext<Context>().getSystemService(AccessibilityManager::class.java)).apply {
            setEnabledAccessibilityServiceList(listOf(AccessibilityServiceInfo()))
            setEnabled(true)
            setTouchExplorationEnabled(true)
        }
        deletesAGoalOnItsScreen()
        see(hasText("Objetivos") and isHeading() and isFocused())
        tap("Medidas")
        onSection("Medidas")
        app.onAllNodes(isHeading() and isFocused()).assertCountEquals(0)
    }

    @Test
    fun `(RF-APP-NAV-007) C02 O membro escolhido acompanha a troca de secao`() {
        // Objetivos and Medidas: in the mock variant Treinos has its own seed family, with other member ids, so the
        // choice made there has nobody to match in the other sections (in dev all of them read the same family).
        health()
        tap("Objetivos")
        onSection("Objetivos")
        tap("Marina")
        see(hasText("Marina") and isOn())
        tap("Medidas")
        onSection("Medidas")
        see(hasText("Marina") and (isSelected() or isOn()))
    }

    @Test
    fun `(RF-APP-NAV-007) C03 Secao lembrada ao voltar ao destino`() {
        health()
        tap("Medidas")
        onSection("Medidas")
        tap("Família")
        see("Adicionar membro")
        app.onAllNodes(inBar("Saúde")).onFirst().performClick()
        onSection("Medidas")
    }

    @Test
    fun `(RF-APP-NAV-007) C06 Voltar do Android leva a secao anterior`() {
        health()
        tap("Objetivos")
        onSection("Objetivos")
        tap("Medidas")
        onSection("Medidas")
        back()
        onSection("Objetivos")
        back()
        onSection("Treinos")
    }

    @Test
    fun `(RF-APP-NAV-007) C08 Na primeira secao aberta, vale o voltar da navegacao principal`() {
        health()
        back()
        // The main navigation back of a root destination goes to Início.
        see(inBar("Início") and isSelected())
        assertEquals("Saúde is no longer the current destination", 0, app.onAllNodes(inBar("Saúde") and isSelected()).fetchSemanticsNodes().size)
    }

    @Test
    fun `(RF-APP-NAV-007) C09 Trocar de secao pelo seletor tambem empilha`() {
        health()
        tap("Objetivos")
        onSection("Objetivos")
        tap("Treinos")
        onSection("Treinos")
        back()
        onSection("Objetivos")
    }

    @Test
    @Config(qualifiers = "pt-rBR-w1440dp-h900dp-land-notnight-xhdpi")
    fun `(RF-APP-NAV-007) C04 Secoes na gaveta`() {
        signIn()
        val drawer = hasAnyAncestor(hasTestTag(MfpNavTags.DRAWER))
        // The introduction closes before the account is read: the drawer is only there afterwards.
        see(hasText("Saúde") and drawer)
        app.onAllNodes(hasText("Saúde") and drawer).onFirst().performClick()
        // The sections of the current destination are rows of the drawer, the current one selected.
        see(hasText("Treinos") and drawer and isSelected())
        see(hasText("Objetivos") and drawer)
        app.onAllNodes(hasText("Medidas") and drawer).onFirst().performClick()
        see(hasText("Medidas") and drawer and isSelected())
        onSection("Medidas")
    }

    @Test
    fun `(RF-APP-NAV-009) C04 Voltar do Android numa tela interna`() {
        signIn()
        tap("Família")
        see("Adicionar membro")
        tap("Adicionar membro")
        app.waitUntil(WAIT) { app.onAllNodes(hasTestTag(MfpNavTags.TAB_BAR)).fetchSemanticsNodes().isEmpty() }
        back()
        see("Adicionar membro")
        see(inBar("Família") and isSelected())
    }

    @Test
    fun `(RF-APP-NAV-009) C05 Voltar do Android na raiz de um destino`() {
        health()
        back()
        see(inBar("Início") and isSelected())
        assertFalse("the first back only goes to Início", app.activity.isFinishing)
        back()
        assertTrue("the back on Início closes the app", app.activity.isFinishing)
    }

    @Test
    fun `(RF-APP-NAV-005) C05 Teclado aberto`() {
        signIn()
        // A root screen with a field: the search of Alimentos, with the bar under it.
        tap("Alimentação")
        tap("Alimentos")
        onSection("Alimentos")
        app.waitUntil(WAIT) { app.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().isNotEmpty() }
        app.waitUntil(WAIT) { app.onAllNodes(hasTestTag(MfpNavTags.TAB_BAR)).fetchSemanticsNodes().isNotEmpty() }
        app.onAllNodes(hasSetTextAction()).onFirst().performClick()
        app.onAllNodes(hasSetTextAction()).onFirst().performTextInput("arroz")
        app.waitForIdle()
        app.runOnUiThread { SimulatedKeyboard.show() }
        // The bar steps aside while the keyboard is open, and comes back when it closes, with what was typed kept.
        app.waitUntil(WAIT) { app.onAllNodes(hasTestTag(MfpNavTags.TAB_BAR)).fetchSemanticsNodes().isEmpty() }
        see("arroz")
        app.runOnUiThread { SimulatedKeyboard.hide() }
        app.waitUntil(WAIT) { app.onAllNodes(hasTestTag(MfpNavTags.TAB_BAR)).fetchSemanticsNodes().isNotEmpty() }
        see("arroz")
    }

    /** The next workout of the plan started, and the execution left open. */
    private fun startWorkout() {
        health()
        app.waitUntil(WAIT) { app.onAllNodes(hasText("Iniciar treino", substring = true)).fetchSemanticsNodes().isNotEmpty() }
        app.onAllNodes(hasText("Iniciar treino", substring = true)).onFirst().performClick()
        // The workout only exists once the execution shows the first exercise: leaving before that would start nothing.
        app.waitUntil(WAIT) { app.onAllNodes(hasText("Exercício 1 de", substring = true)).fetchSemanticsNodes().isNotEmpty() }
    }

    private val card = hasTestTag(MFP_SESSION_BAR_TAG)

    private fun cards() = app.onAllNodes(card).fetchSemanticsNodes().size

    @Test
    fun `(RF-SAU-EXECUCAO-015) C01 e C02 O cartao nas telas principais`() {
        startWorkout()
        app.waitForIdle()
        assertEquals("not on the execution", 0, cards())
        back()
        onSection("Treinos")
        assertEquals("not in Treinos", 0, cards())
        // A main screen with a dock (Família), then one without (Início): once only, above the bar.
        tap("Família")
        see(card)
        assertEquals(1, cards())
        app.onAllNodes(inBar("Início")).onFirst().performClick()
        see(card)
        app.waitForIdle()
        assertEquals(1, cards())
        val bar = app.onNodeWithTag(MfpNavTags.TAB_BAR).getUnclippedBoundsInRoot()
        assertTrue(app.onNode(card).getUnclippedBoundsInRoot().bottom <= bar.top)
        app.onNode(card).performClick()
        app.waitUntil(WAIT) { app.onAllNodes(hasTestTag(MfpNavTags.TAB_BAR)).fetchSemanticsNodes().isEmpty() }
        assertEquals("the card opens the execution", 0, cards())
    }

    @Test
    @Config(qualifiers = "pt-rBR-w1000dp-h800dp-land-notnight-xhdpi")
    fun `(RF-SAU-EXECUCAO-015) C05 Tela larga`() {
        startWorkout()
        app.waitForIdle()
        assertEquals("not on the execution", 0, cards())
        app.onAllNodes(hasText("Início") and hasAnyAncestor(hasTestTag(MfpNavTags.RAIL))).onFirst().performClick()
        see(card)
        val rail = app.onNodeWithTag(MfpNavTags.RAIL).getUnclippedBoundsInRoot()
        assertTrue(app.onNode(card).getUnclippedBoundsInRoot().left >= rail.right)
    }

    private companion object {
        const val WAIT = 10_000L
    }
}
