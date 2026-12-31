package com.myfamilypal.feature.assistant.capturas

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.hasScrollToIndexAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeDown
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.SequentialIdGenerator
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantViewModel
import com.myfamilypal.feature.assistant.ScriptedDictation
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.ReducedPhoto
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
    override fun toString() = rfs.joinToString("") { if (it[0].isDigit()) "[RF-IA-CONVERSA-$it]" else "[RF-IA-$it]" } + " assistente-$estado"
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
        val dictation = ScriptedDictation(isSupported = true)
        val viewModel = AssistantViewModel(
            FakeAssistantGateway(PrototypeConversations.start(estado).copy(takesPhotos = true)),
            connectivity,
            FakeSessionProvider(Session("guilherme", "family-1", "admin", displayName = "Guilherme")),
            MemberPreferencesStore(),
            CreatedFood(),
            // The prototype draws a camera in the place of the photo, as the app does until it is open.
            { if (estado == "foto-recusada") ReducedPhoto.NotAccepted else ReducedPhoto.Ready(Photo(byteArrayOf(1))) },
            dictation,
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
        compose.runOnIdle {
            when (estado) {
                "foto-anexada" -> {
                    viewModel.write("registra meu almoço")
                    viewModel.pickPhoto("photo")
                }
                "foto-recusada" -> viewModel.pickPhoto("photo")
                "ditando" -> {
                    viewModel.dictate(isAllowed = true)
                    dictation.hears("quanta proteína comi hoje")
                }
                "microfone-negado" -> viewModel.dictate(isAllowed = false)
            }
        }
        compose.waitForIdle()
        // The connection falls with the screen already open, as in the web capture.
        if (estado == "sem-conexao" || estado == "nao-enviada") compose.runOnIdle { connectivity.set(false) }
        compose.waitForIdle()
        // The screen opens at the end of the conversation. The prototype and the web capture show its beginning.
        if (PrototypeConversations.byState[estado] != null) repeat(6) { compose.onNode(hasScrollToIndexAction()).performTouchInput { swipeDown() } }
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
            Caso("foto-anexada", "014"),
            Caso("foto-historico", "014"),
            Caso("foto-prato", "014", "REGISTRO-001"),
            Caso("foto-embalagem", "014"),
            Caso("foto-equipamento", "014"),
            Caso("foto-saude", "014"),
            Caso("foto-ilegivel", "014"),
            Caso("receita-foto", "RECEITA-001"),
            Caso("foto-recusada", "RECEITA-001"),
            Caso("receita", "RECEITA-001"),
            Caso("receita-pronta", "RECEITA-001"),
            Caso("receita-salva", "RECEITA-001"),
            Caso("ditando", "015"),
            Caso("microfone-negado", "015"),
            Caso("escolha", "004", "REGISTRO-001"),
            Caso("cartao-dia", "016"),
            Caso("cartao-dia-vazio", "016"),
            Caso("cartao-dia-dependente", "016"),
            Caso("cartao-cardapio", "016"),
            Caso("cartao-medida", "016"),
            Caso("treino-hoje", "016"),
            Caso("confirmacao", "LIMITES-004", "LIMITES-005", "LIMITES-001"),
            Caso("reforcada", "LIMITES-004"),
            Caso("confirmada", "LIMITES-005"),
            Caso("cancelada", "LIMITES-005"),
            Caso("expirada", "LIMITES-005"),
            Caso("lote", "LIMITES-011"),
            Caso("so-na-tela", "LIMITES-004"),
            Caso("convite", "010"),
            Caso("leitor", "010"),
            Caso("sem-permissao", "LIMITES-010"),
            Caso("plano", "PLANOS-001"),
            Caso("ajustar", "PLANOS-001"),
            Caso("plano-ajustado", "PLANOS-001"),
            Caso("plano-salvo", "PLANOS-001"),
            Caso("plano-dependente", "PLANOS-001"),
            Caso("plano-expirado", "PLANOS-001"),
            Caso("plano-descartado", "PLANOS-001"),
            Caso("plano-falha", "PLANOS-001"),
            Caso("refeicao", "REGISTRO-001"),
            Caso("refeicao-marcas", "REGISTRO-001"),
            Caso("refeicao-dependente", "REGISTRO-001"),
            Caso("refeicao-registrada", "REGISTRO-001"),
            Caso("refeicao-falha", "REGISTRO-001"),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> = casos.flatMap { caso -> listOf(false, true).map { arrayOf<Any>(Variante(caso, it)) } }
    }
}
