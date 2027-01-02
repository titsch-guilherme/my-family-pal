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
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.performClick
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.NoOpNavigator
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.assistant.adapters.inbound.McpRoute
import com.myfamilypal.feature.assistant.adapters.inbound.McpViewModel
import com.myfamilypal.feature.assistant.fake.FakeMcpGateway
import com.myfamilypal.feature.assistant.fake.PrototypeMcp
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper

/**
 * Native captures of Conectar outra IA (ADR-0044), an inner screen: the bar is not there (DEC-1003). Records
 * build/outputs/roborazzi/and-<id>-compact[-escuro].png with `-Proborazzi.test.record=true`.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class McpScreenshotTest(private val v: Variante) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        val estado = v.caso.estado.removePrefix("conexao-mcp-")
        val model = McpViewModel(FakeMcpGateway(PrototypeMcp.access(estado)), FixedConnectivity())
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides NoOpNavigator) {
                MfpTheme(darkTheme = v.escuro) {
                    MfpNavigationSuite(destinations = destinos, selected = "assistente", onSelect = {}, showTabBar = false) {
                        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { McpRoute(model) }
                    }
                }
            }
        }
        val touches = when (estado) {
            "copiado" -> listOf("Copiar endereço")
            "permitido" -> listOf("Permitir Muse")
            "recusado" -> listOf("Recusar Muse")
            "desconectar" -> listOf("Desconectar Claude")
            "desconectado" -> listOf("Desconectar Claude", "Desconectar")
            "retirarAceite" -> listOf("Retirar o aceite")
            "aceiteRetirado" -> listOf("Retirar o aceite", "Retirar e desconectar")
            else -> emptyList()
        }
        compose.waitForIdle()
        for (label in touches) {
            compose.onAllNodes((hasText(label) or hasContentDescription(label)) and hasClickAction()).onLast().performClick()
            ShadowLooper.idleMainLooper()
            compose.waitForIdle()
        }
        compose.mainClock.autoAdvance = false
        repeat(2) {
            compose.mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()
        }
        captureScreenRoboImage("build/outputs/roborazzi/and-${v.caso.estado}-compact${if (v.escuro) "-escuro" else ""}.png")
    }

    companion object {
        private val destinos = listOf(MfpNavGlyphs.destination("assistente", "Assistente", MfpNavGlyphs.ASSISTANT, MfpModule.Assistente))

        private val casos = listOf(
            Caso("conexao-mcp-aviso", "MCP-003"),
            Caso("conexao-mcp-avisoNovo", "MCP-003"),
            Caso("conexao-mcp-conectar", "MCP-002"),
            Caso("conexao-mcp-copiado", "MCP-002"),
            Caso("conexao-mcp-conectado", "MCP-007"),
            Caso("conexao-mcp-pedido", "MCP-010"),
            Caso("conexao-mcp-pedidoParado", "MCP-010"),
            Caso("conexao-mcp-permitido", "MCP-010"),
            Caso("conexao-mcp-recusado", "MCP-010"),
            Caso("conexao-mcp-desconectar", "MCP-007"),
            Caso("conexao-mcp-desconectado", "MCP-007"),
            Caso("conexao-mcp-retirarAceite", "MCP-003"),
            Caso("conexao-mcp-aceiteRetirado", "MCP-003"),
            Caso("conexao-mcp-semAcesso", "MCP-007"),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> = casos.flatMap { caso -> listOf(false, true).map { arrayOf<Any>(Variante(caso, it)) } }
    }
}
