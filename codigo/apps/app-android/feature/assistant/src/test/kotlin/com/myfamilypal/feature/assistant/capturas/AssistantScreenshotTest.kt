package com.myfamilypal.feature.assistant.capturas

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.SequentialIdGenerator
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantViewModel
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.fake.FakeAssistantGateway
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.rules.TestRule
import org.junit.runner.Description
import org.junit.runner.RunWith
import org.junit.runners.model.Statement
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper
import java.util.Locale

/** A state of the module 04 `roteiro-de-captura.json` (ADR-0044): the name cites the RFs, like the other tests. */
class Caso(val estado: String, vararg val rfs: String) {
    override fun toString() = rfs.joinToString("") { "[RF-IA-CONVERSA-$it]" } + " assistente-$estado"
}

class Variante(val caso: Caso, val escuro: Boolean) {
    /** `<platform>-<id>-<size>[-escuro]`, the convention the audit imports. */
    val arquivo get() = "and-assistente-${caso.estado}-compact" + if (escuro) "-escuro" else ""
    override fun toString() = "$caso compact" + if (escuro) " escuro" else ""
}

class QualifiersRule(private val v: Variante) : TestRule {
    override fun apply(base: Statement, description: Description) = object : Statement() {
        override fun evaluate() {
            RuntimeEnvironment.setQualifiers("pt-rBR-w390dp-h844dp-port-${if (v.escuro) "night" else "notnight"}-xhdpi")
            Locale.setDefault(Locale.forLanguageTag("pt-BR"))
            base.evaluate()
        }
    }
}

private object SemNavegacao : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/**
 * Native captures of the conversation with the assistant (ADR-0044): each state of the roteiro with the recorded answers
 * of the example data, inside the app frame with Assistente selected, light and dark. Records
 * build/outputs/roborazzi/and-<id>-compact[-escuro].png with `-Proborazzi.test.record=true`.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class AssistantScreenshotTest(private val v: Variante) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        val estado = v.caso.estado
        val connectivity = FixedConnectivity()
        val viewModel = AssistantViewModel(
            FakeAssistantGateway(PrototypeConversations.start(estado)),
            connectivity,
            FakeSessionProvider(Session("guilherme", "family-1", "admin", displayName = "Guilherme")),
            SequentialIdGenerator(),
            PrototypeConversations.byState[estado] ?: Conversation(),
        )
        if (estado == "longa") viewModel.write(PrototypeConversations.longDraft)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides SemNavegacao) {
                MfpTheme(darkTheme = v.escuro) {
                    MfpNavigationSuite(destinations = destinos, selected = "assistente", onSelect = {}) {
                        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { AssistantRoute(viewModel) }
                    }
                }
            }
        }
        compose.waitForIdle()
        // The connection falls with the screen already open, as in the web capture.
        if (estado == "sem-conexao" || estado == "nao-enviada") compose.runOnIdle { connectivity.set(false) }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        repeat(4) {
            compose.mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()
        }
        captureScreenRoboImage("build/outputs/roborazzi/${v.arquivo}.png")
    }

    companion object {
        private val destinos = listOf(
            MfpNavGlyphs.destination("inicio", "Início", MfpNavGlyphs.HOME),
            MfpNavGlyphs.destination("alimentacao", "Alimentação", MfpNavGlyphs.FOOD, MfpModule.Alimentacao),
            MfpNavGlyphs.destination("saude", "Saúde", MfpNavGlyphs.HEALTH, MfpModule.Saude),
            MfpNavGlyphs.destination("assistente", "Assistente", MfpNavGlyphs.ASSISTANT, MfpModule.Assistente),
            MfpNavGlyphs.destination("familia", "Família", MfpNavGlyphs.FAMILY),
        )

        private val casos = listOf(
            Caso("inicio", "001", "006"),
            Caso("inicio-membro", "006"),
            Caso("inicio-dependente", "006"),
            Caso("pensando", "011", "006"),
            Caso("respondendo", "011"),
            Caso("interrompida", "011", "013"),
            Caso("erro", "008"),
            Caso("falha-parcial", "008"),
            Caso("nao-enviada", "013"),
            Caso("sem-conexao", "013"),
            Caso("limite", "012"),
            Caso("pausado", "018"),
            Caso("pausado-sem-data", "018"),
            Caso("muitos-pedidos", "012"),
            Caso("indisponivel", "012"),
            Caso("longa", "012"),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> = casos.flatMap { caso -> listOf(false, true).map { arrayOf<Any>(Variante(caso, it)) } }
    }
}
