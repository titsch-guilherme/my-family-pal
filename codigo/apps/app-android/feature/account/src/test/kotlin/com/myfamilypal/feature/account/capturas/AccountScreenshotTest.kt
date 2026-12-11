package com.myfamilypal.feature.account.capturas

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createComposeRule
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.account.adapters.inbound.IntroRoute
import com.myfamilypal.feature.account.adapters.inbound.IntroViewModel
import com.myfamilypal.feature.account.adapters.inbound.TermsRoute
import com.myfamilypal.feature.account.adapters.inbound.TermsViewModel
import com.myfamilypal.feature.account.adapters.outbound.FakeAccountGateway
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.core.auth.Session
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
class Caso(val rfs: List<String>, val id: String, val montar: () -> @Composable () -> Unit) {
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
                    Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { tela() }
                }
            }
        }
        compose.waitForIdle()
        captureScreenRoboImage("build/outputs/roborazzi/${v.arquivo}.png")
    }

    companion object {
        private val config = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)

        val casos = listOf(
            Caso(listOf("RF-IDF-AUTH-002", "RF-IDF-AUTH-003"), "login") {
                { IntroRoute(IntroViewModel(FakeSessionProvider(session = null, token = null), config)) }
            },
            // Seu perfil sem família (PerfilAdulto · semFamilia): sair da conta e excluir conta.
            Caso(listOf("RF-IDF-AUTH-008", "RF-IDF-AUTH-010", "RF-IDF-FAMILIA-008"), "perfil-proprio") {
                {
                    ProfileRoute(
                        ProfileViewModel(
                            AccountUseCases(FakeAccountGateway(context = AccountContext("u-nova", "Guilherme Silva", null))),
                            FakeSessionProvider(Session(userId = "u-nova", familyId = null, role = null, displayName = "Guilherme Silva", email = "guilherme@exemplo.com")),
                        ),
                    )
                }
            },
            // Conta nova: sem termos aceitos e sem família.
            Caso(listOf("RF-IDF-AUTH-011"), "termos") {
                { TermsRoute(TermsViewModel(AccountUseCases(FakeAccountGateway(context = null)), FakeSessionProvider(Session(userId = "u-nova", familyId = null, role = null, displayName = "Guilherme Silva")), config)) }
            },
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> =
            casos.flatMap { c -> Tamanho.entries.flatMap { t -> listOf(false, true).map { e -> arrayOf<Any>(Variante(c, t, e)) } } }
    }
}

