package com.myfamilypal.feature.assistant.capturas

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasScrollToIndexAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeDown
import androidx.lifecycle.viewModelScope
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.designsystem.components.LocalMfpDocks
import com.myfamilypal.core.designsystem.components.MfpDocks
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
import com.myfamilypal.core.testing.SimulatedKeyboard
import com.myfamilypal.feature.assistant.ScriptedDictation
import com.myfamilypal.feature.assistant.ScriptedWorkout
import com.myfamilypal.feature.assistant.RecordedHistory
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantViewModel
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.ReducedPhoto
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.fake.FakeAssistantGateway
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import com.myfamilypal.feature.assistant.fake.PrototypeWorkouts
import java.util.Locale
import kotlinx.coroutines.launch
import kotlinx.coroutines.yield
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

/** The states that only answer in text, or show what was done: the same words as the web captures. */
private val answers: Map<String, Conversation> = mapOf(
    "acoes-do-dia" to RecordedHistory.actionsOfTheDay,
    "retomada" to RecordedHistory.resumed,
    "ditado-respondido" to answer("ditado-respondido", "quanta proteína comi hoje", MessagePart.Text("Até agora, 43 g de proteína, no almoço.")),
    "plano-recusado" to answer(
        "plano-recusado", "estou com dor no joelho, monta um treino de perna",
        MessagePart.Text("Com dor no joelho, não vou montar um treino de perna."),
        MessagePart.Text("Vale procurar um profissional de saúde ou de educação física antes de treinar."),
    ),
)

private fun answer(id: String, request: String, vararg parts: MessagePart) = Conversation(
    conversationId = "conv-$id",
    messages = listOf(
        Message("$id-1", Role.User, MessageState.Complete, listOf(MessagePart.Text(request))),
        Message("$id-2", Role.Assistant, MessageState.Complete, parts.toList()),
    ),
)

private fun said(state: String) = PrototypeConversations.byState[state] ?: answers[state]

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
        val workout = ScriptedWorkout(PrototypeWorkouts.byState[estado])
        val dictation = ScriptedDictation(isSupported = estado != "sem-ditado")
        val viewModel = AssistantViewModel(
            FakeAssistantGateway(PrototypeConversations.start(estado).copy(takesPhotos = true)),
            connectivity,
            FakeSessionProvider(Session("guilherme", "family-1", "admin", displayName = "Guilherme")),
            MemberPreferencesStore(),
            CreatedFood(),
            // The prototype draws a camera in the place of the photo, as the app does until it is open.
            { if (estado == "foto-recusada") ReducedPhoto.NotAccepted else ReducedPhoto.Ready(Photo(byteArrayOf(1))) },
            dictation,
            workout,
            SequentialIdGenerator(),
            said(estado) ?: Conversation(),
        )
        if (estado == "longa") viewModel.write(PrototypeConversations.longDraft)
        compose.setContent {
            val docks = remember { MfpDocks() }
            CompositionLocalProvider(LocalMfpNavigator provides SemNavegacao, LocalMfpDocks provides docks) {
                MfpTheme(darkTheme = v.escuro) {
                    MfpNavigationSuite(destinations = destinos, selected = "assistente", onSelect = {}, showTabBar = !docks.hidesTabBar) {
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
                "treino-recolhido-saida" -> viewModel.coach.run { enter(); leave() }
                "treino-serie-voz", "treino-serie-desfeita", "treino-ultima", "treino-desatualizado" -> viewModel.arrives(PrototypeConversations.byState.getValue(estado), workout, estado)
                "treino-nao-sincronizado" -> {
                    workout.workout = PrototypeWorkouts.last
                    workout.saved = PrototypeWorkouts.finished.copy(isSynced = false)
                    viewModel.viewModelScope.launch {
                        yield()
                        viewModel.coach.finish()
                    }
                }
                "microfone-negado" -> viewModel.dictate(isAllowed = false)
            }
            if (estado in PrototypeWorkouts.byState && estado != "treino-em-andamento" && estado != "treino-recolhido-saida") viewModel.coach.enter()
        }
        compose.waitForIdle()
        // The prototype leaves the keyboard itself out.
        if (estado == "treino-recolhido") compose.runOnIdle { SimulatedKeyboard.show(1) }
        // The connection falls with the screen already open, as in the web capture.
        if (estado == "sem-conexao" || estado == "nao-enviada" || estado == "treino-sem-conexao" || estado == "treino-nao-sincronizado") compose.runOnIdle { connectivity.set(false) }
        compose.waitForIdle()
        // The screen opens at the end of the conversation. The prototype and the web capture show its beginning.
        if (said(estado) != null) repeat(6) { compose.onNode(hasScrollToIndexAction()).performTouchInput { swipeDown() } }
        compose.waitForIdle()
        if (estado == "nao-ajudou") for (label in listOf("Não ajudou", "Não entendeu o pedido")) {
            compose.onNode((hasText(label) or hasContentDescription(label)) and hasClickAction()).performClick()
            compose.waitForIdle()
        }
        compose.mainClock.autoAdvance = false
        repeat(4) {
            compose.mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()
        }
        captureScreenRoboImage("build/outputs/roborazzi/${v.arquivo}.png")
    }

    /** What was asked of the workout with the screen open: the undo is only of what this screen did. */
    private fun AssistantViewModel.arrives(said: Conversation, workout: ScriptedWorkout, estado: String) {
        workout.workout = if (estado == "treino-ultima") PrototypeWorkouts.beforeLast else PrototypeWorkouts.set.copy(revision = if (estado == "treino-desatualizado") 9 else 7)
        coach.forget()
        viewModelScope.launch {
            coach.follow(said)
            when (estado) {
                "treino-serie-desfeita" -> coach.undo(MessagePart.SessionAction.key("$estado-2", 0))
                "treino-ultima" -> Unit
                else -> workout.workout = PrototypeWorkouts.rest
            }
        }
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
            Caso("desfeito", "005"),
            Caso("avaliada", "017"),
            Caso("acoes-do-dia", "LIMITES-013"),
            Caso("retomada", "009"),
            Caso("nao-ajudou", "017"),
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
            Caso("ditado-respondido", "015"),
            Caso("sem-ditado", "015"),
            Caso("resultado", "LIMITES-004"),
            Caso("planejado", "REGISTRO-001"),
            Caso("plano-recusado", "PLANOS-001"),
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
            Caso("treino-em-andamento", "TREINO-001"),
            Caso("treino-sem-plano", "TREINO-001"),
            Caso("treino-inicio", "TREINO-001", "TREINO-002"),
            Caso("treino-serie", "TREINO-002", "TREINO-003", "TREINO-006", "TREINO-008"),
            Caso("treino-descanso", "TREINO-004"),
            Caso("treino-serie-voz", "015", "TREINO-003"),
            Caso("treino-serie-desfeita", "TREINO-003"),
            Caso("treino-desatualizado", "TREINO-003"),
            Caso("treino-fora-do-limite", "TREINO-003"),
            Caso("treino-duvida", "TREINO-005"),
            Caso("treino-dor", "TREINO-005"),
            Caso("treino-quanto-falta", "TREINO-006"),
            Caso("treino-troca", "TREINO-006"),
            Caso("treino-recolhido", "TREINO-002"),
            Caso("treino-ultima", "TREINO-007"),
            Caso("treino-confirmar-fim", "TREINO-007"),
            Caso("treino-descartar", "TREINO-007"),
            Caso("treino-concluido", "TREINO-007"),
            Caso("treino-nao-sincronizado", "TREINO-007"),
            Caso("treino-sem-conexao", "TREINO-008"),
            Caso("treino-parado", "TREINO-008"),
            Caso("treino-recolhido-saida", "TREINO-001"),
            Caso("treino-dependente", "TREINO-002"),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> = casos.flatMap { caso -> listOf(false, true).map { arrayOf<Any>(Variante(caso, it)) } }
    }
}
