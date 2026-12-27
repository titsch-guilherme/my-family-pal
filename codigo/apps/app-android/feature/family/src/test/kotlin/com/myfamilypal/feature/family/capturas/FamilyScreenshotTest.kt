package com.myfamilypal.feature.family.capturas

import androidx.test.core.app.ApplicationProvider
import android.provider.Settings
import android.content.Context
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.focus.FocusManager
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.isDisplayed
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.World
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.feature.family.ABOUT_SAMPLE
import com.myfamilypal.feature.family.adapters.inbound.AboutFaqRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutLicenseRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutLicensesRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutViewModel
import com.myfamilypal.feature.family.adapters.inbound.AddMemberRoute
import com.myfamilypal.feature.family.adapters.inbound.AddMemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.InviteRoute
import com.myfamilypal.feature.family.adapters.inbound.InviteViewModel
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.PreferencesContent
import com.myfamilypal.feature.family.adapters.inbound.PreferencesSheet
import com.myfamilypal.feature.family.adapters.inbound.TrainingUi
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.feature.family.fake.FakeFamilyGateway
import com.myfamilypal.feature.family.fake.FakeFamilyGateway.FakeState
import com.myfamilypal.feature.family.testConfig
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.onFirst
import com.myfamilypal.core.common.MfpResult
import kotlinx.coroutines.flow.MutableStateFlow
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.Reauthentication
import com.myfamilypal.core.auth.PasswordChange
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.feature.family.adapters.inbound.loadFamily
import com.myfamilypal.feature.family.adapters.inbound.toSnapshot
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.MemberItem
import com.myfamilypal.feature.family.domain.MyContext
import com.myfamilypal.feature.family.domain.TrainingDefaults
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.runBlocking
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

/** Tamanhos de tela do roteiro (mesmas larguras do comparar-design.cjs) e densidade fixa (2x). */
enum class Tamanho(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
}

/**
 * Um estado de tela do `roteiro-de-captura.json` do módulo 01 (ADR-0044). `nome` cita os RFs, como os demais testes,
 * para a auditoria ligar o resultado ao RF; `id` é o mesmo do roteiro e do fluxo Maestro.
 */
class Caso(val rfs: List<String>, val id: String, val montar: (World) -> @Composable () -> Unit, val agir: ComposeContentTestRule.() -> Unit = {}, val usuario: String = "u-guilherme", val destino: Boolean = false, val detalhe: Boolean = false, val preparar: (World) -> Unit = {}, val tamanhos: List<Tamanho> = Tamanho.entries, val soltarFoco: Boolean = false) {
    override fun toString() = rfs.joinToString("") { "[$it]" } + " " + id
}

class Variante(val caso: Caso, val tamanho: Tamanho, val escuro: Boolean) {
    /** `<plataforma>-<id>-<tamanho>[-escuro]`, a convenção que a auditoria importa. */
    val arquivo get() = "and-${caso.id}-${tamanho.name}" + if (escuro) "-escuro" else ""
    override fun toString() = "$caso ${tamanho.name}" + if (escuro) " escuro" else ""
}

/** Aplica idioma, tamanho e tema antes de a regra do Compose abrir a Activity. */
class QualifiersRule(private val v: Variante) : TestRule {
    override fun apply(base: Statement, description: Description) = object : Statement() {
        override fun evaluate() {
            RuntimeEnvironment.setQualifiers("pt-rBR-${v.tamanho.qualifiers}-${if (v.escuro) "night" else "notnight"}-xhdpi")
            base.evaluate()
        }
    }
}

private object SemNavegacao : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/**
 * Testes de captura nativos do módulo 01 no Android (ADR-0044): cada estado do roteiro com os adaptadores simulados
 * (família semente de Guilherme, data fixa), nos tamanhos compact, medium e expanded, claro e escuro. Grava em
 * build/outputs/roborazzi/and-<id>-<tamanho>[-escuro].png com `-Proborazzi.test.record=true`.
 *
 * Fora daqui: `compartilhar-convite` (a folha de compartilhamento é do sistema; o fluxo Maestro a grava) e os itens
 * da conta (`login`, `termos`), em feature/account.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class FamilyScreenshotTest(private val v: Variante) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        val world = World(v.caso.usuario)
        // Persona "nova" (como na variante dev): Guilherme ainda sem família.
        world.state.users.getOrPut("u-nova") { FakeFamilyGateway.FakeUser("u-nova", "Guilherme Silva", "nova@example.test") }
        v.caso.preparar(world)
        val tela = v.caso.montar(world)
        var foco: FocusManager? = null
        compose.setContent {
            foco = LocalFocusManager.current
            CompositionLocalProvider(LocalMfpNavigator provides SemNavegacao) {
                // Fundo do app (no app, a moldura de navegação o desenha) e tema explícito
                MfpTheme(darkTheme = v.escuro) {
                    // Main destination (Família): inside the app frame, with the TabBar (compact) or the rail, as in the app.
                    // Detail screens (pushed on Família): the rail from medium on, no TabBar (RN-APP-NAV-006), as in MfpApp.
                    if (v.caso.destino || v.caso.detalhe) {
                        // Selo de Família (RF-APP-NAV-006, DEC-036): no app aparece depois que a lista do administrador carrega
                        // (o convite da Ana expirou). Os protótipos Familia e FamiliaAdaptativa o mostram; os perfis avulsos não.
                        // Familia · carregando draws no badge: the list is still refreshing.
                        val comSelo = (v.caso.destino && v.caso.id !in semSelo) || (v.tamanho == Tamanho.expanded && v.caso.id in listaDetalhe)
                        val itens = destinos.map { if (it.key == "familia" && comSelo) it.copy(badge = 1, badgeLabel = "1 convite falhou") else it }
                        MfpNavigationSuite(destinations = itens, selected = "familia", onSelect = {}, showTabBar = v.caso.destino) {
                            Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { tela() }
                        }
                    } else {
                        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { tela() }
                    }
                }
            }
        }
        compose.waitForIdle()
        // Relógio manual depois da ação: o cursor do campo em foco (diálogos de nome) pisca sem parar e nunca fica ocioso.
        compose.mainClock.autoAdvance = false
        v.caso.agir(compose)
        // The prototype shows the filled form at rest: no field in focus (no ring, no caret).
        if (v.caso.soltarFoco) compose.runOnIdle { foco?.clearFocus() }
        repeat(4) {
            compose.mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()   // anexa a janela do diálogo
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
        private fun familia(w: World): @Composable () -> Unit = { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        private fun membro(id: String): (World) -> @Composable () -> Unit = { w -> { MemberRoute(id, MemberViewModel(w.useCases, w.session, w.data)) } }
        /** `logado = false`: who opens the link has no session yet (AceitarConvite · valido, "Entrar com Google e aceitar"). */
        private fun convite(token: String, logado: Boolean = true): (World) -> @Composable () -> Unit = { w ->
            val session = if (logado) w.session else com.myfamilypal.core.testing.FakeSessionProvider(session = null, token = null)
            val tela: @Composable () -> Unit = { InviteRoute(token, viewModel = InviteViewModel(w.useCases, session, testConfig)) }
            tela
        }
        private fun adicionar(w: World): @Composable () -> Unit = { AddMemberRoute(AddMemberViewModel(w.useCases, testConfig)) }
        /** "Sobre o app" (SobreApp): the prototype's version and the sample license list (the build's one in the app). */
        private val sobreConfig = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "1.0.0", debug = true, buildNumber = "42")
        private fun sobre(tela: @Composable (AboutViewModel) -> Unit): (World) -> @Composable () -> Unit = { w ->
            val vm = AboutViewModel(w.useCases, w.data, { ABOUT_SAMPLE }, sobreConfig)
            val composable: @Composable () -> Unit = { tela(vm) }
            composable
        }
        /**
         * Preferências (Preferencias): the screen with the account's choices fixed, the system in Português (Brasil). `dependente`:
         * the linked dependent's family (Lia), with the note.
         */
        private fun preferencias(folha: PreferencesSheet? = null, granular: Boolean = false, unidades: UnitChoice? = null, dependente: Boolean = false, treinos: TrainingDefaults = TrainingDefaults(3, 12, 60, 90)): (World) -> @Composable () -> Unit = { w ->
            if (dependente) w.state.signInAsLinkedDependent()
            val familia = runBlocking { (w.useCases.loadFamily() as MfpResult.Success).value }
            val tela: @Composable () -> Unit = {
                PreferencesContent(null, unidades, familia, system = AppLanguage.Portuguese, initialSheet = folha, initialGranular = granular, onLanguage = {}, onUnits = {}, training = TrainingUi(saved = treinos))
            }
            tela
        }
        /** Taps where the text already shows, as the prototype does; scrolls (with the clock running) only when it is off screen. */
        private fun toque(texto: String): ComposeContentTestRule.() -> Unit = {
            val node = onNodeWithText(texto)
            if (!node.isDisplayed()) {
                mainClock.autoAdvance = true
                node.performScrollTo()
                mainClock.autoAdvance = false
            }
            node.performClick()
        }

        /** More than 5 minutes after the sign-in, and Guilherme is not the only admin (base proprioComSenha of the prototype). */
        private val loginAntigo: (World) -> Unit = { w ->
            runBlocking { w.useCases.changeRole("f-1", "m-marina1", MemberRole.Admin) }
            w.state.recentSignIn = false
            w.session.nextSignIn = SignInOutcome.Refused
        }

        /** The own profile of an account with a password; `resposta = null`: the answer about the password never comes. */
        private fun reautenticar(resposta: PasswordConfirmation? = PasswordConfirmation.Confirmed, comSenha: Boolean = true, comGoogle: Boolean = false): (World) -> @Composable () -> Unit = { w ->
            val conta = FakeSessionProvider(Session("u-guilherme", null, null, email = "guilherme@example.test", hasPassword = comSenha, hasGoogle = comGoogle))
            conta.nextSignIn = w.session.nextSignIn
            val senhas = object : PasswordLogin {
                override val available = MutableStateFlow(true)
                override suspend fun confirmPassword(password: String) = resposta ?: awaitCancellation()
            }
            val vm = MemberViewModel(w.useCases, conta, w.data, Reauthentication(conta, senhas), PasswordChange(conta, senhas))
            val tela: @Composable () -> Unit = { MemberRoute("m-guilherme", vm) }
            tela
        }

        /** PerfilAdulto · proprioComSenha: "Trocar senha" in the own profile of an account with a password. */
        private fun comSenha(w: World): @Composable () -> Unit {
            val conta = FakeSessionProvider(Session("u-guilherme", null, null, email = "guilherme@example.test", hasPassword = true))
            val senhas = object : PasswordLogin { override val available = MutableStateFlow(true) }
            val vm = MemberViewModel(w.useCases, conta, w.data, passwordChange = PasswordChange(conta, senhas))
            return { MemberRoute("m-guilherme", vm) }
        }

        private fun ComposeContentTestRule.assentar() = repeat(3) {
            mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()
        }

        private val pedirExclusao: ComposeContentTestRule.() -> Unit = {
            toque("Excluir conta")()
            assentar()
            onNodeWithText("Excluir minha conta").performClick()
            assentar()
        }

        private fun pedirSenha(confirmar: String? = null): ComposeContentTestRule.() -> Unit = {
            pedirExclusao()
            if (confirmar != null) {
                onNodeWithContentDescription("Senha atual").performTextInput("senha-errada")
                assentar()
                onNodeWithText(confirmar).performClick()
            }
        }

        /** Network that never answers: the refresh stays in progress (Familia · carregando). */
        private class SemResposta(d: FamilyGateway) : FamilyGateway by d {
            override suspend fun getMyContext(): MfpResult<MyContext?> = awaitCancellation()
        }

        /** Familia · carregando (RF-IDF-SOBRE-001 C04): the stored list on screen while it refreshes, "Sobre o app" still there. */
        private fun familiaCarregando(w: World): @Composable () -> Unit = { FamilyRoute(FamilyViewModel(FamilyUseCases(SemResposta(w.gateway)), w.data)) }

        /** The family answers and its members never do (DadosEConexao · primeiraVez). */
        private class SemMembros(d: FamilyGateway) : FamilyGateway by d {
            override suspend fun listMembers(familyId: String): MfpResult<List<MemberItem>> = awaitCancellation()
        }

        private fun primeiraVez(w: World): @Composable () -> Unit = { FamilyRoute(FamilyViewModel(FamilyUseCases(SemMembros(w.gateway)), w.data)) }

        /** DadosEConexao · primeiraVez: nothing stored and no members yet, with "Remover animações" on so the shine does not change the image. */
        private val semAnimacoes: (World) -> Unit = {
            Settings.Global.putFloat(ApplicationProvider.getApplicationContext<Context>().contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        }
        private val guardarLista: (World) -> Unit = { w ->
            runBlocking { (w.useCases.loadFamily() as MfpResult.Success).value.let { w.snapshots.write(it.toSnapshot(emptyMap(), World.NOW.toEpochMilli())) } }
        }

        /** The screen reader's "Atualizar" action (RF-APP-DADOS-002), the same as pulling to refresh. */
        private val atualizar: ComposeContentTestRule.() -> Unit = {
            val acao = SemanticsMatcher("Atualizar") { n -> n.config.getOrNull(SemanticsActions.CustomActions)?.any { it.label == "Atualizar" } == true }
            val no = onAllNodes(acao).onFirst().fetchSemanticsNode()
            runOnIdle { no.config[SemanticsActions.CustomActions].first { it.label == "Atualizar" }.action() }
        }

        /** PerfilAdulto · proprioAdmin: Guilherme is an admin but not the only one (Marina is admin too). */

        /**
         * Dialogs over Família and the member profiles: from 840 dp the screen under them is the list-detail
         * (FamiliaAdaptativa), which has no dialog prototype; they are proven in compact and medium, as on the web
         * (roteiro, decision of 2026-12-11).
         */
        private val semListaDetalhe = listOf(Tamanho.compact, Tamanho.medium)

        /** Perfis que, em expanded, são a lista-detalhe do FamiliaAdaptativa (roteiro, `design_por_tamanho`). */
        private val listaDetalhe = setOf("membro-adulto", "pendente-valido", "pendente-expirado", "dependente")

        /** The list is still loading: no badge on Família yet. */
        private val semSelo = setOf("familia-carregando", "dados-primeira-vez")

        val casos = listOf(
            Caso(listOf("RF-IDF-FAMILIA-002", "RF-IDF-CONVITE-003", "RF-IDF-CONVITE-005"), "familia-admin", ::familia, destino = true),
            Caso(listOf("RF-IDF-SOBRE-001"), "familia-carregando", ::familiaCarregando, atualizar, destino = true, preparar = guardarLista, tamanhos = semListaDetalhe),
            Caso(listOf("RF-APP-DADOS-003"), "dados-atualizando", ::familiaCarregando, atualizar, destino = true, preparar = guardarLista, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-APP-DADOS-001"), "dados-primeira-vez", ::primeiraVez, destino = true, preparar = semAnimacoes, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-FAMILIA-003"), "familia-renomear", ::familia, { onNodeWithContentDescription("Renomear a família").performClick() }, destino = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-CONVITE-001"), "adicionar-membro", ::adicionar, detalhe = true),
            Caso(listOf("RF-IDF-MEMBRO-001", "RF-IDF-CONVITE-001"), "adicionar-dependente", ::adicionar, {
                onNodeWithText("Como a família vai ver").performTextInput("Lia")
                onNodeWithText("É dependente").performClick()
            }, detalhe = true, soltarFoco = true),
            Caso(listOf("RF-IDF-MEMBRO-008", "RF-IDF-MEMBRO-010", "RF-IDF-FAMILIA-004", "RF-IDF-FAMILIA-006"), "membro-adulto", membro("m-marina1"), detalhe = true),
            // A member (not admin) opens another adult: no destructive action, so no danger zone (RF-IDF-MEMBRO-008 C04).
            Caso(listOf("RF-IDF-MEMBRO-008"), "membro-ve-outro", membro("m-guilherme"), usuario = "u-marina", detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-FAMILIA-004"), "promover-admin", membro("m-marina1"), toque("Tornar administrador"), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-FAMILIA-006"), "remover-membro", membro("m-marina1"), toque("Remover da família"), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-CONVITE-003", "RF-IDF-CONVITE-005", "RF-IDF-CONVITE-006", "RF-IDF-CONVITE-007"), "pendente-valido", membro("m-pedro2"), detalhe = true),
            Caso(listOf("RF-IDF-CONVITE-007"), "pendente-cancelar", membro("m-pedro2"), toque("Cancelar convite"), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-MEMBRO-009"), "pendente-corrigir-nome", membro("m-pedro2"), toque("Corrigir nome"), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-CONVITE-008", "RF-IDF-CONVITE-005"), "pendente-expirado", membro("m-ana3"), detalhe = true),
            Caso(listOf("RF-IDF-MEMBRO-002", "RF-IDF-MEMBRO-003", "RF-IDF-MEMBRO-004", "RF-IDF-MEMBRO-007", "RF-IDF-FAMILIA-007"), "dependente", membro("m-lia1"), detalhe = true),
            Caso(listOf("RF-IDF-CONVITE-009", "RF-IDF-CONVITE-004"), "aceitar-convite", convite(FakeState.PEDRO_TOKEN, logado = false)),
            Caso(listOf("RF-IDF-CONVITE-010", "RF-IDF-CONVITE-012"), "aceitar-convite-fluxo", convite(FakeState.PEDRO_TOKEN), toque("Aceitar convite")),
            Caso(listOf("RF-IDF-CONVITE-011"), "convite-indisponivel", convite(FakeState.ANA_TOKEN)),
            // Seu perfil with a family, as its only admin (PerfilAdulto · proprioUltimoAdmin); "Avatar/Seu perfil".
            Caso(listOf("RF-IDF-AUTH-008", "RF-IDF-AUTH-010", "RF-IDF-FAMILIA-008"), "perfil-proprio", membro("m-guilherme"), detalhe = true),
            Caso(listOf("RF-IDF-SENHA-007"), "perfil-com-senha", ::comSenha, detalhe = true, preparar = loginAntigo, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-AUTH-010"), "excluir-conta", membro("m-guilherme"), toque("Excluir conta"), detalhe = true),
            // "Confirme que é você" after the reinforced confirmation (PerfilAdulto · reautenticar*, RF-IDF-AUTH-010 C05 to C08).
            Caso(listOf("RF-IDF-AUTH-010"), "excluir-conta-senha", reautenticar(), pedirSenha(), detalhe = true, preparar = loginAntigo, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-AUTH-010"), "excluir-conta-senha-errada", reautenticar(PasswordConfirmation.Wrong), pedirSenha("Excluir minha conta"), detalhe = true, preparar = loginAntigo, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-AUTH-010"), "excluir-conta-senha-limite", reautenticar(PasswordConfirmation.TooManyAttempts), pedirSenha("Excluir minha conta"), detalhe = true, preparar = loginAntigo, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-AUTH-010"), "excluir-conta-senha-excluindo", reautenticar(null), pedirSenha("Excluir minha conta"), detalhe = true, preparar = loginAntigo, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-AUTH-010"), "excluir-conta-senha-ou-google", reautenticar(comGoogle = true), pedirSenha(), detalhe = true, preparar = loginAntigo, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-AUTH-010"), "excluir-conta-google", reautenticar(comSenha = false), pedirExclusao, detalhe = true, preparar = loginAntigo, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-AUTH-010"), "excluir-conta-recusada", reautenticar(comSenha = false), {
                pedirExclusao()
                onNodeWithText("Entrar de novo").performClick()
            }, detalhe = true, preparar = loginAntigo, tamanhos = listOf(Tamanho.compact)),
            Caso(listOf("RF-IDF-AUTH-008"), "sair-conta", membro("m-guilherme"), toque("Sair da conta"), detalhe = true),
            // Sobre o app (SobreApp): telas internas de Família, sem TabBar no compact (RF-APP-NAV-005, DEC-215).
            // Compact and medium: the SobreApp prototype draws only the full screen; from 840 dp About is the
            // list-detail detail, proven by AboutTest (DEC-213).
            Caso(listOf("RF-IDF-SOBRE-001", "RF-IDF-SOBRE-002", "RF-IDF-SOBRE-003"), "sobre-inicio", sobre { AboutRoute(it) }, detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-SOBRE-006"), "sobre-faq", sobre { AboutFaqRoute(it) }, detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-SOBRE-006"), "sobre-faq-aberta", sobre { AboutFaqRoute(it) }, toque("De onde vêm os dados nutricionais?"), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-SOBRE-004", "RF-IDF-SOBRE-005"), "sobre-licencas", sobre { AboutLicensesRoute(it) }, detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-SOBRE-004"), "sobre-licenca-detalhe", sobre { AboutLicenseRoute("Lucide@0.468.0", it) }, detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-SOBRE-003", "RF-IDF-SOBRE-005"), "sobre-sem-conexao", sobre { AboutRoute(it) }, toque("Termos de Uso"), detalhe = true,
                preparar = { it.connectivity.set(false) }, tamanhos = semListaDetalhe),
            // Licenses without connection (RF-IDF-SOBRE-004 C05): the list comes with the app.
            Caso(listOf("RF-IDF-SOBRE-004"), "sobre-licencas-sem-conexao", sobre { AboutLicensesRoute(it) }, detalhe = true,
                preparar = { it.connectivity.set(false) }, tamanhos = semListaDetalhe),
            // Preferências (r27/r28): the screen and its two sheets, without the list-detail (the prototype draws the full screen).
            Caso(listOf("RF-IDF-MEMBRO-011", "RF-IDF-MEMBRO-012", "RF-APP-NAV-010"), "preferencias", preferencias(), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-MEMBRO-011"), "preferencias-idioma", preferencias(PreferencesSheet.Language), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-MEMBRO-012"), "preferencias-unidades", preferencias(PreferencesSheet.Units), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-MEMBRO-012"), "preferencias-unidades-granular", preferencias(PreferencesSheet.Units, granular = true, unidades = UnitChoice.International.copy(trainingLoad = UnitChoice.Mass.Lb)), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-SAU-EXECUCAO-014"), "preferencias-som-descanso", preferencias(PreferencesSheet.RestSound), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-IDF-MEMBRO-011", "RF-IDF-MEMBRO-012"), "preferencias-dependente", preferencias(dependente = true), detalhe = true, tamanhos = semListaDetalhe),
            Caso(listOf("RF-SAU-TREINO-019"), "preferencias-treinos", preferencias(PreferencesSheet.Training, treinos = TrainingDefaults(4, 10, 45, 120)), detalhe = true, tamanhos = listOf(Tamanho.compact)),
            // 25 series and "Salvar": the field says the limit.
            Caso(listOf("RF-SAU-TREINO-019"), "preferencias-treinos-erro", preferencias(PreferencesSheet.Training, treinos = TrainingDefaults(4, 10, 45, 120)), {
                onNode(hasSetTextAction() and hasContentDescription("Séries", substring = true)).performTextReplacement("25")
                mainClock.advanceTimeByFrame()
                onNodeWithText("Salvar").performClick()
            }, detalhe = true, tamanhos = listOf(Tamanho.compact), soltarFoco = true),
            Caso(listOf("RF-SAU-TREINO-019"), "dependente-padroes-treino", membro("m-lia1"), toque("Padrões de treino"), detalhe = true, tamanhos = listOf(Tamanho.compact)),
            // Persona "nova": Guilherme ainda sem família; o nome sugerido vem do primeiro nome.
            Caso(listOf("RF-IDF-FAMILIA-001", "RF-IDF-AUTH-005"), "criar-familia", { w -> { CreateFamilyRoute(CreateFamilyViewModel(w.useCases, w.session)) } }, usuario = "u-nova"),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> =
            casos.flatMap { c -> c.tamanhos.flatMap { t -> listOf(false, true).map { e -> arrayOf<Any>(Variante(c, t, e)) } } }
    }
}
