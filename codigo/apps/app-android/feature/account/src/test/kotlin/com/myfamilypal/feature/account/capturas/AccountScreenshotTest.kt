package com.myfamilypal.feature.account.capturas

import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpModule
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.inbound.BlockedAccountRoute
import com.myfamilypal.feature.account.adapters.inbound.BlockedAccountViewModel
import com.myfamilypal.feature.account.adapters.inbound.ChangePasswordRoute
import com.myfamilypal.feature.account.adapters.inbound.ConfirmEmailRoute
import com.myfamilypal.feature.account.adapters.inbound.ConfirmEmailViewModel
import com.myfamilypal.feature.account.adapters.inbound.CreateAccountRoute
import com.myfamilypal.feature.account.adapters.inbound.ForgotPasswordRoute
import com.myfamilypal.feature.account.adapters.inbound.NewPasswordRoute
import com.myfamilypal.feature.account.adapters.inbound.IntroRoute
import com.myfamilypal.feature.account.adapters.inbound.IntroViewModel
import com.myfamilypal.feature.account.adapters.inbound.TermsRoute
import com.myfamilypal.feature.account.adapters.inbound.TermsViewModel
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordRefusal
import com.myfamilypal.core.auth.Session
import com.myfamilypal.feature.account.ANA
import com.myfamilypal.feature.account.GOOD_PASSWORD
import com.myfamilypal.feature.account.PasswordWorld
import com.myfamilypal.feature.account.adapters.inbound.ProfileRoute
import com.myfamilypal.feature.account.adapters.inbound.ProfileViewModel
import com.myfamilypal.feature.account.domain.AccountContext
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

/** Tamanhos de tela do roteiro (mesmas larguras do comparar-design.cjs) e densidade fixa (2x). */
enum class Tamanho(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
}

/** Um estado de tela do `roteiro-de-captura.json` do módulo 01 (ADR-0044); `toString` cita os RFs. */
class Caso(val rfs: List<String>, val id: String, val detalhe: Boolean = false, val tocar: String? = null, val tocarTexto: String? = null, val montar: () -> @Composable () -> Unit) {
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
 * Testes de captura nativos da conta (módulo 01, ADR-0044): introdução sem sessão e Termos no primeiro acesso, com os
 * adaptadores simulados, nos tamanhos compact, medium e expanded, claro e escuro. Grava em
 * build/outputs/roborazzi/and-<id>-<tamanho>[-escuro].png com `-Proborazzi.test.record=true`.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class AccountScreenshotTest(private val v: Variante) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        val tela = v.caso.montar()
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides SemNavegacao) {
                // Fundo do app (no app, a moldura de navegação o desenha) e tema explícito
                MfpTheme(darkTheme = v.escuro) {
                    // Seu perfil is pushed on Família (MfpRoute.Account is not an entry flow): the rail from medium on.
                    if (v.caso.detalhe) {
                        MfpNavigationSuite(destinations = destinos, selected = "familia", onSelect = {}, showTabBar = false) {
                            Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { tela() }
                        }
                    } else {
                        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { tela() }
                    }
                }
            }
        }
        compose.waitForIdle()
        v.caso.tocar?.let {
            compose.onNodeWithContentDescription(it).performScrollTo().performClick()
            compose.waitForIdle()
        }
        v.caso.tocarTexto?.let {
            compose.onNodeWithText(it).performScrollTo().performClick()
            compose.waitForIdle()
        }
        captureScreenRoboImage("build/outputs/roborazzi/${v.arquivo}.png")
    }

    companion object {
        private val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)

        private val destinos = listOf(
            MfpNavGlyphs.destination("inicio", "Início", MfpNavGlyphs.HOME),
            MfpNavGlyphs.destination("alimentacao", "Alimentação", MfpNavGlyphs.FOOD, MfpModule.Alimentacao),
            MfpNavGlyphs.destination("saude", "Saúde", MfpNavGlyphs.HEALTH, MfpModule.Saude),
            MfpNavGlyphs.destination("assistente", "Assistente", MfpNavGlyphs.ASSISTANT, MfpModule.Assistente),
            MfpNavGlyphs.destination("familia", "Família", MfpNavGlyphs.FAMILY),
        )

        /** Account that accepted an older version of the terms (Termos · novaVersao). */
        private val antiga = AccountContext("u-guilherme", "Guilherme Silva", "Família de Guilherme", "m-guilherme", termsAcceptedVersion = "terms-0.0+privacy-0.0")

        private fun termos(conta: AccountContext?) = TermsViewModel(
            AccountUseCases(FakeAccountGateway(context = conta)),
            FakeSessionProvider(Session(userId = "u-guilherme", familyId = null, role = null, displayName = "Guilherme Silva")),
            config,
        )

        private fun contaBloqueada() = BlockedAccountViewModel(FakeSessionProvider(session = null, token = null))

        private fun entrar(recusa: PasswordRefusal?, preenchido: Boolean = true): @Composable () -> Unit {
            val vm = PasswordWorld().apply { recusa?.let(::refusing) }.intro()
            if (preenchido) {
                vm.setEmail(ANA)
                vm.setPassword("minha frase de senha")
            }
            if (recusa != null) vm.signInWithPassword()
            return { IntroRoute(vm) }
        }

        private fun criar(email: String = ANA, senha: String = GOOD_PASSWORD, aceite: Boolean = true, enviar: Boolean = false): @Composable () -> Unit {
            val vm = PasswordWorld().create()
            vm.setName("Ana Lima")
            vm.setEmail(email)
            vm.setPassword(senha)
            vm.setAccepted(aceite)
            if (enviar) vm.submit("pt-BR")
            return { CreateAccountRoute(vm) }
        }

        private fun confirmar(recusa: PasswordRefusal? = null, reenviado: Boolean = false, preparar: ConfirmEmailViewModel.() -> Unit): @Composable () -> Unit {
            // The prototype shows "Reenviar código" when the code is typed, and the wait only right after another one.
            val vm = PasswordWorld().apply { confirming = recusa }.run { if (reenviado) confirm(resent = true) else confirm(sentSecondsAgo = 60) }
            vm.preparar()
            return { ConfirmEmailRoute(vm) }
        }

        private fun trocar(errada: Boolean): @Composable () -> Unit {
            val vm = PasswordWorld().apply { if (errada) current = PasswordConfirmation.Wrong }.changePassword()
            vm.setCurrent(if (errada) "wrong password" else GOOD_PASSWORD)
            vm.setPassword(GOOD_PASSWORD)
            if (errada) vm.submit()
            return { ChangePasswordRoute(vm) }
        }

        val casos = listOf(
            Caso(listOf("RF-IDF-AUTH-012"), "conta-bloqueada") { { BlockedAccountRoute(remember { contaBloqueada() }) } },
            Caso(listOf("RF-IDF-AUTH-012"), "conta-bloqueada-copiado", tocar = "Copiar endereço de e-mail") { { BlockedAccountRoute(remember { contaBloqueada() }) } },
            Caso(listOf("RF-IDF-AUTH-002", "RF-IDF-AUTH-003"), "login") {
                { IntroRoute(IntroViewModel(FakeSessionProvider(session = null, token = null), config)) }
            },
            // Login por e-mail e senha (LoginComSenha, CriarConta, CodigoEmail e EsqueciSenha), com os dois toggles ligados.
            Caso(listOf("RF-IDF-SENHA-001", "RF-IDF-SENHA-003", "RF-IDF-SENHA-009"), "login-senha") { entrar(null, preenchido = false) },
            Caso(listOf("RF-IDF-SENHA-003"), "login-senha-visivel", tocar = "Mostrar senha") { entrar(null) },
            Caso(listOf("RF-IDF-SENHA-003"), "login-senha-incorretos") { entrar(PasswordRefusal.WrongCredentials) },
            Caso(listOf("RF-IDF-SENHA-006"), "login-senha-bloqueio") { entrar(PasswordRefusal.TooManyAttempts) },
            Caso(listOf("RF-IDF-SENHA-003"), "login-senha-erro-rede") { entrar(PasswordRefusal.Failed) },
            Caso(listOf("RF-IDF-SENHA-001"), "criar-conta") { criar() },
            Caso(listOf("RF-IDF-SENHA-001"), "criar-conta-sem-aceite") { criar(aceite = false) },
            Caso(listOf("RF-IDF-SENHA-005"), "criar-conta-digitando") { criar(senha = "minha f") },
            Caso(listOf("RF-IDF-SENHA-001"), "criar-conta-email-invalido") { criar(email = "ana.lima@exemplo", enviar = true) },
            Caso(listOf("RF-IDF-SENHA-001", "RF-IDF-SENHA-005"), "criar-conta-senha-curta") { criar(senha = "minha f", enviar = true) },
            Caso(listOf("RF-IDF-SENHA-002"), "codigo-email") { confirmar { setCode("482913") } },
            Caso(listOf("RF-IDF-SENHA-002", "RF-IDF-SENHA-004"), "codigo-email-errado") { confirmar(PasswordRefusal.CodeMismatch) { setCode("000000"); submit() } },
            Caso(listOf("RF-IDF-SENHA-002"), "codigo-email-reenviado") { confirmar(reenviado = true) { } },
            Caso(listOf("RF-IDF-SENHA-004"), "nova-senha") { PasswordWorld().newPassword().let { vm -> { NewPasswordRoute(vm) } } },
            Caso(listOf("RF-IDF-SENHA-004"), "esqueci-senha") { PasswordWorld().forgot().apply { setEmail(ANA) }.let { vm -> { ForgotPasswordRoute(vm) } } },
            Caso(listOf("RF-IDF-SENHA-007"), "trocar-senha") { trocar(errada = false) },
            Caso(listOf("RF-IDF-SENHA-007"), "trocar-senha-errada") { trocar(errada = true) },
            // Seu perfil sem família (PerfilAdulto · semFamilia): sair da conta e excluir conta.
            // Conta nova: sem termos aceitos e sem família.
            Caso(listOf("RF-IDF-AUTH-011"), "termos") {
                { TermsRoute(TermsViewModel(AccountUseCases(FakeAccountGateway(context = null)), FakeSessionProvider(Session(userId = "u-nova", familyId = null, role = null, displayName = "Guilherme Silva")), config)) }
            },
            Caso(listOf("RF-IDF-AUTH-011"), "termos-nova-versao") { { TermsRoute(remember { termos(antiga) }) } },
            Caso(listOf("RF-IDF-AUTH-011"), "termos-recusou", tocarTexto = "Não aceito") { { TermsRoute(remember { termos(null) }) } },
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> =
            casos.flatMap { c -> Tamanho.entries.flatMap { t -> listOf(false, true).map { e -> arrayOf<Any>(Variante(c, t, e)) } } }
    }
}
