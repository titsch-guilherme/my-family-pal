package com.myfamilypal.feature.assistant.capturas

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performClick
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.NoOpNavigator
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.assistant.RecordedHistory
import com.myfamilypal.feature.assistant.adapters.inbound.ActionsRoute
import com.myfamilypal.feature.assistant.adapters.inbound.ActionsViewModel
import com.myfamilypal.feature.assistant.adapters.inbound.ConversationsRoute
import com.myfamilypal.feature.assistant.adapters.inbound.ConversationsViewModel
import com.myfamilypal.feature.assistant.application.OpenTalk
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.fake.FakeAssistantGateway
import com.myfamilypal.feature.assistant.fake.FakeMcpGateway
import com.myfamilypal.feature.assistant.fake.PrototypeMcp
import com.myfamilypal.feature.assistant.fake.PrototypeHistory
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper

/**
 * Native captures of Conversas and Ações do assistente (ADR-0044), inner screens: the bar is not there (DEC-1003). Records
 * build/outputs/roborazzi/and-<id>-compact[-escuro].png with `-Proborazzi.test.record=true`.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class ConversationsScreenshotTest(private val v: Variante) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        val estado = v.caso.estado
        val isEmpty = estado.endsWith("vazia") || estado.endsWith("vaziaComMcp")
        val mcp = if (estado.endsWith("omMcp")) PrototypeMcp.access("conectar") else McpAccess.NotGranted
        val gateway = FakeAssistantGateway(
            actions = when {
                isEmpty -> emptyList()
                estado == "acoes-do-assistente-membro" -> PrototypeHistory.memberActions
                estado == "acoes-do-assistente-mcp" -> RecordedHistory.actionsOverMcp
                else -> PrototypeHistory.actions
            },
            conversations = if (isEmpty) emptyList() else PrototypeHistory.conversations,
        )
        val connectivity = FixedConnectivity()
        val conversations = ConversationsViewModel(gateway, connectivity, FakeSessionProvider(Session("guilherme", "family-1", "admin", displayName = "Guilherme")), OpenTalk(), FakeMcpGateway(mcp))
        val actions = ActionsViewModel(gateway, connectivity)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides NoOpNavigator) {
                MfpTheme(darkTheme = v.escuro) {
                    MfpNavigationSuite(destinations = destinos, selected = "assistente", onSelect = {}, showTabBar = false) {
                        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
                            if (estado.startsWith("acoes")) ActionsRoute(actions) else ConversationsRoute(conversations)
                        }
                    }
                }
            }
        }
        val touches = when (estado) {
            "historico-conversas-apagar" -> listOf("Apagar conversa")
            "historico-conversas-apagada" -> listOf("Apagar conversa", "Apagar")
            "historico-conversas-apagar-tudo" -> listOf("Apagar todas as conversas")
            else -> emptyList()
        }
        compose.waitForIdle()
        for (label in touches) {
            compose.onAllNodes((hasText(label) or hasContentDescription(label)) and hasClickAction())[0].performClick()
            ShadowLooper.idleMainLooper()
            compose.waitForIdle()
        }
        compose.mainClock.autoAdvance = false
        repeat(2) {
            compose.mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()
        }
        captureScreenRoboImage("build/outputs/roborazzi/and-$estado-compact${if (v.escuro) "-escuro" else ""}.png")
    }

    companion object {
        private val destinos = listOf(MfpNavGlyphs.destination("assistente", "Assistente", MfpNavGlyphs.ASSISTANT, MfpModule.Assistente))

        private val casos = listOf(
            Caso("historico-conversas-lista", "009"),
            Caso("historico-conversas-apagar", "009"),
            Caso("historico-conversas-apagada", "009"),
            Caso("historico-conversas-apagar-tudo", "009"),
            Caso("historico-conversas-vazia", "009"),
            Caso("historico-conversas-comMcp", "MCP-002"),
            Caso("historico-conversas-vaziaComMcp", "MCP-002"),
            Caso("acoes-do-assistente-lista", "LIMITES-013"),
            Caso("acoes-do-assistente-membro", "LIMITES-013"),
            Caso("acoes-do-assistente-vazia", "LIMITES-013"),
            Caso("acoes-do-assistente-mcp", "MCP-006"),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> = casos.flatMap { caso -> listOf(false, true).map { arrayOf<Any>(Variante(caso, it)) } }
    }
}
