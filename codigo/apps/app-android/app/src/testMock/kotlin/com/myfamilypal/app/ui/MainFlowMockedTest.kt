package com.myfamilypal.app.ui

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.rules.ActivityScenarioRule
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import com.myfamilypal.core.designsystem.components.MfpNavTags
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowNetworkCapabilities

private typealias App = AndroidComposeTestRule<ActivityScenarioRule<MainActivity>, MainActivity>

/**
 * Mocked tests of the whole app (00-compartilhado): the mock variant (in-memory adapters, the seed family of
 * Guilherme, with Ana's invite expired) opened on the JVM and used as a person uses it, in the states the dev
 * environment does not produce and the end-to-end journeys therefore do not reach (ADR-0066): no connection and the
 * badge of an invite that failed.
 */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class MainFlowMockedTest {
    private val app: App = createAndroidComposeRule<MainActivity>()

    /** Persona and a validated network, before the Compose rule opens the Activity: the app starts online. */
    private val launch = object : ExternalResource() {
        override fun before() {
            MockLaunch.persona = "admin"
            val manager = manager()
            shadowOf(manager).setNetworkCapabilities(manager.activeNetwork, capabilities(validated = true))
        }
    }

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(launch).around(app)

    private fun manager() = ApplicationProvider.getApplicationContext<Context>().getSystemService(ConnectivityManager::class.java)

    private fun capabilities(validated: Boolean): NetworkCapabilities {
        val caps = ShadowNetworkCapabilities.newInstance()
        if (validated) {
            shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
        }
        return caps
    }

    /** The network drops, as in airplane mode: the system tells the app each network is lost. */
    private fun dropConnection() {
        val manager = manager()
        shadowOf(manager).setNetworkCapabilities(manager.activeNetwork, capabilities(validated = false))
        shadowOf(manager).networkCallbacks.forEach { it.onLost(manager.activeNetwork!!) }
        see(OFFLINE_NOTICE, substring = true)
    }

    /** The network is back, with validated internet. */
    private fun restoreConnection() {
        val manager = manager()
        val caps = capabilities(validated = true)
        shadowOf(manager).setNetworkCapabilities(manager.activeNetwork, caps)
        shadowOf(manager).networkCallbacks.forEach { it.onCapabilitiesChanged(manager.activeNetwork!!, caps) }
    }

    private fun see(text: String, substring: Boolean = false) = app.waitUntilAtLeastOneExists(hasText(text, substring = substring), WAIT)

    private fun gone(text: String, substring: Boolean = false) = app.waitUntilDoesNotExist(hasText(text, substring = substring), WAIT)

    private fun count(text: String, substring: Boolean = false) = app.onAllNodes(hasText(text, substring = substring)).fetchSemanticsNodes().size

    private fun tap(text: String) {
        see(text)
        app.onAllNodesWithText(text).onFirst().performClick()
    }

    private fun openFamily() {
        tap("Continuar com Google")
        gone("Continuar com Google")
        tap("Pular")
        tap("Família")
        see(ADD_MEMBER)
        see("Marina")
    }

    private fun badges() = app.onAllNodes(hasContentDescription(BADGE, substring = true)).fetchSemanticsNodes().size

    @Test
    fun `(RF-APP-DADOS-003) C01 Abrir sem conexão - the stored family stays on screen with the notice and its time`() {
        openFamily()
        dropConnection()
        see("Sem conexão, mostrando dados de ", substring = true)
        assertTrue("the stored members stay readable", count("Marina") > 0)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - the notice goes away without leaving the screen`() {
        openFamily()
        dropConnection()
        restoreConnection()
        gone(OFFLINE_NOTICE, substring = true)
        assertTrue("still on Família, with its members", count("Marina") > 0 && count(ADD_MEMBER) > 0)
    }

    @Test
    fun `(RF-APP-DADOS-004) C01 Ação que muda dados da família - adding a member without connection only explains why`() {
        openFamily()
        dropConnection()
        tap(ADD_MEMBER)
        see(OFFLINE_ACTION)
    }

    @Test
    fun `(RF-APP-DADOS-004) C02 Nada é enfileirado - what was tried without connection does not show up when it comes back`() {
        openFamily()
        val pending = count(PENDING_OPEN)
        dropConnection()
        tap(ADD_MEMBER)
        see(OFFLINE_ACTION)
        restoreConnection()
        gone(OFFLINE_NOTICE, substring = true)
        assertEquals("no invite was kept to send later", pending, count(PENDING_OPEN))
    }

    @Test
    fun `(RF-APP-DADOS-004) C03 A ação volta com a conexão - adding a member works again on the same screen`() {
        openFamily()
        dropConnection()
        tap(ADD_MEMBER)
        see(OFFLINE_ACTION)
        restoreConnection()
        gone(OFFLINE_NOTICE, substring = true)
        app.onAllNodesWithText(ADD_MEMBER).onFirst().performClick()
        gone("Marina")
        assertEquals("the form opened: the offline message is not shown again", 0, count(OFFLINE_NOTICE, substring = true))
    }

    @Test
    fun `(RF-APP-NAV-002) C05 Mudar a largura não perde o lugar - unfolding turns the bar into the rail and keeps the screen and what was typed`() {
        openFamily()
        assertEquals("compact width: the bar", 1, app.onAllNodes(hasTestTag(MfpNavTags.TAB_BAR)).fetchSemanticsNodes().size)
        app.onAllNodesWithText(ADD_MEMBER).onFirst().performClick()
        gone("Marina")
        app.onAllNodes(hasSetTextAction()).onFirst().performTextInput("Helena")
        see("Helena")

        // The device unfolds: the window gets the medium width and the system recreates the Activity.
        RuntimeEnvironment.setQualifiers("+w673dp-h841dp")
        app.activityRule.scenario.recreate()

        app.waitUntil(WAIT) { app.onAllNodes(hasTestTag(MfpNavTags.RAIL)).fetchSemanticsNodes().isNotEmpty() }
        assertEquals("the bar gave way to the rail", 0, app.onAllNodes(hasTestTag(MfpNavTags.TAB_BAR)).fetchSemanticsNodes().size)
        see("Helena")
        assertEquals("still on the form, not back on the list", 0, count("Marina"))
    }

    @Test
    fun `(RF-APP-NAV-004) C02 Leitor de tela - the bar is announced as the main navigation and the current destination as selected`() {
        openFamily()
        val bar = hasContentDescription("Navegação principal")
        app.onNode(bar).assertExists()
        app.onNode(hasText("Família") and hasAnyAncestor(bar)).assertIsSelected()
        app.onNode(hasText("Saúde") and hasAnyAncestor(bar)).assertIsNotSelected()
    }

    @Test
    fun `(RF-APP-DADOS-005) C01 Preferência sem conexão - the order changes the bar at once and goes when the connection returns`() {
        openFamily()
        dropConnection()
        putAssistantSecond()
        assertEquals(ASSISTANT_SECOND, barOrder())
        val store = app.activity.memberPreferences
        assertTrue("still to send", store.state.value.pending)
        restoreConnection()
        app.waitUntil(WAIT) { !store.state.value.pending }
        assertEquals(ASSISTANT_SECOND, barOrder())
    }

    @Test
    fun `(RF-APP-NAV-010) C01 Reordenar os destinos - Assistente goes to the second place and the bar follows after saving`() {
        openFamily()
        putAssistantSecond()
        assertEquals(ASSISTANT_SECOND, barOrder())
    }

    /** From Família: own profile → Preferências → Personalizar navegação → Assistente up twice → Salvar, back to a screen with the bar. */
    private fun putAssistantSecond() {
        tap("Guilherme (você)")
        see("Preferências")
        app.onAllNodesWithText("Preferências").onLast().performScrollTo().performClick()
        see("Personalizar navegação")
        app.onAllNodesWithText("Personalizar navegação").onLast().performClick()
        repeat(2) { app.onNode(hasContentDescription("Mover Assistente para cima")).performClick() }
        tap("Salvar")
        app.waitUntil(WAIT) { app.onAllNodes(hasContentDescription("Mover Assistente para cima")).fetchSemanticsNodes().isEmpty() }
        while (app.onAllNodes(hasTestTag(MfpNavTags.TAB_BAR)).fetchSemanticsNodes().isEmpty()) {
            app.runOnUiThread { app.activity.onBackPressedDispatcher.onBackPressed() }
            app.waitForIdle()
        }
    }

    /** The destinations as the bar shows them, from left to right. */
    private fun barOrder(): List<String> {
        val inBar = hasAnyAncestor(hasTestTag(MfpNavTags.TAB_BAR))
        return ASSISTANT_SECOND.sorted().sortedBy { app.onNode(hasText(it) and inBar).fetchSemanticsNode().positionInRoot.x }
    }

    @Test
    fun `(RF-APP-NAV-006) C01 Falha que exige ação - Família carries the badge of the invite that expired`() {
        openFamily()
        app.waitUntil(WAIT) { badges() > 0 }
        see(PENDING_EXPIRED)
    }

    @Test
    fun `(RF-APP-NAV-006) C03 Selo some quando resolvido - cancelling the invite that failed clears the badge`() {
        openFamily()
        app.waitUntil(WAIT) { badges() > 0 }
        tap("Ana")
        tap(CANCEL_INVITE)
        see("Cancelar o convite de Ana?")
        app.onNode(hasText(CANCEL_INVITE) and hasAnyAncestor(isDialog())).performClick()
        see(ADD_MEMBER)
        gone(PENDING_EXPIRED)
        app.waitUntil(WAIT) { badges() == 0 }
    }

    private companion object {
        const val WAIT = 10_000L
        val ASSISTANT_SECOND = listOf("Início", "Assistente", "Alimentação", "Saúde", "Família")
        const val ADD_MEMBER = "Adicionar membro"
        const val OFFLINE_NOTICE = "Sem conexão"
        const val OFFLINE_ACTION = "Sem conexão. Tente quando estiver online"
        const val PENDING_OPEN = "Convite compartilhado · aguardando"
        const val PENDING_EXPIRED = "Convite expirado · gere um novo"
        const val CANCEL_INVITE = "Cancelar convite"
        const val BADGE = "1 convite falhou"
    }
}
