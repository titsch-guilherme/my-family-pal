package com.myfamilypal.feature.menu.capturas

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusManager
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.test.junit4.ComposeContentTestRule
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavSection
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.DestinationSections
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.MfpRoute
import org.junit.rules.TestRule
import org.junit.runner.Description
import org.junit.runners.model.Statement
import org.robolectric.RuntimeEnvironment
import org.robolectric.shadows.ShadowLooper
import java.util.Locale

/** Screen sizes of the roteiro (same widths as comparar-design.cjs) and a fixed density (2x). */
enum class Tamanho(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
    large("w1440dp-h900dp-land"),
}

/**
 * A state of the module 02 `roteiro-de-captura.json` (ADR-0044). The name cites the RFs, like the other tests; `id` is
 * the roteiro's. `secao` is the Alimentação section of the screen (0 Cardápio, 1 Diário, 2 Receitas, 3 Alimentos);
 * `abas` says whether it is a root screen (TabBar in compact, RN-APP-NAV-006). `roteiro` leads the screens to the state.
 */
class Caso<S>(
    val rfs: List<String>,
    val id: String,
    val secao: Int,
    val abas: Boolean = false,
    /** Keeps the focus in the capture: a field of the shopping list saves and closes when it is left. */
    val comFoco: Boolean = false,
    /** Clock time between the last step and the capture, for what moves. */
    val espera: Long = 2_000,
    val roteiro: S.() -> Unit,
) {
    override fun toString() = rfs.joinToString("") { "[$it]" } + " " + id
}

class Variante<S>(val caso: Caso<S>, val tamanho: Tamanho, val escuro: Boolean) {
    /** `<platform>-<id>-<size>[-escuro]`, the convention the audit imports. */
    val arquivo get() = "and-${caso.id}-${tamanho.name}" + if (escuro) "-escuro" else ""
    override fun toString() = "$caso ${tamanho.name}" + if (escuro) " escuro" else ""
}

class QualifiersRule(private val v: Variante<*>) : TestRule {
    override fun apply(base: Statement, description: Description) = object : Statement() {
        override fun evaluate() {
            RuntimeEnvironment.setQualifiers("pt-rBR-${v.tamanho.qualifiers}-${if (v.escuro) "night" else "notnight"}-xhdpi")
            Locale.setDefault(Locale.forLanguageTag("pt-BR"))
            base.evaluate()
        }
    }
}

/** The app frame of Alimentação (MfpApp): theme, the navigation suite with the destination selected and its sections. */
object Moldura {
    private var foco: FocusManager? = null

    private val destinos = listOf(
        MfpNavGlyphs.destination("inicio", "Início", MfpNavGlyphs.HOME),
        MfpNavGlyphs.destination("alimentacao", "Alimentação", MfpNavGlyphs.FOOD, MfpModule.Alimentacao),
        MfpNavGlyphs.destination("saude", "Saúde", MfpNavGlyphs.HEALTH, MfpModule.Saude),
        MfpNavGlyphs.destination("assistente", "Assistente", MfpNavGlyphs.ASSISTANT, MfpModule.Assistente),
        MfpNavGlyphs.destination("familia", "Família", MfpNavGlyphs.FAMILY),
    )

    /** Sections of Alimentação (RF-APP-NAV-007), in the app's order. */
    private val secoes = listOf<Triple<Int, String, MfpRoute>>(
        // Diário first (DEC-526, MfpDestinations). The number is the `secao` of the cases, which did not change.
        Triple(1, "Diário", MfpRoute.Diary()),
        Triple(0, "Cardápio", MfpRoute.Menu),
        Triple(2, "Receitas", MfpRoute.Recipes()),
        Triple(3, "Alimentos", MfpRoute.Foods),
    )

    fun de(v: Variante<*>): @Composable (@Composable () -> Unit) -> Unit = { tela ->
        val sections = DestinationSections(
            label = "Seções de alimentação",
            items = secoes.map { (secao, label, route) -> DestinationSections.Item(label, route, secao == v.caso.secao) },
        )
        foco = LocalFocusManager.current
        CompositionLocalProvider(LocalDestinationSections provides sections) {
            MfpTheme(darkTheme = v.escuro) {
                MfpNavigationSuite(
                    destinations = destinos,
                    selected = "alimentacao",
                    onSelect = {},
                    showTabBar = v.caso.abas,
                    drawerSections = sections.items.map { MfpNavSection(it.route, it.label, it.selected) },
                ) {
                    Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { tela() }
                }
            }
        }
    }

    /** Lets the animations and the Snackbar settle, then records build/outputs/roborazzi/<arquivo>.png. */
    @OptIn(ExperimentalRoborazziApi::class)
    fun gravar(compose: ComposeContentTestRule, v: Variante<*>) {
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        if (!v.caso.comFoco) compose.runOnIdle { foco?.clearFocus() }
        repeat(4) {
            compose.mainClock.advanceTimeBy(v.caso.espera / 4)
            ShadowLooper.idleMainLooper()
        }
        captureScreenRoboImage("build/outputs/roborazzi/${v.arquivo}.png")
    }

    /**
     * compact, medium and expanded, as the Android captures of modules 01 and 03: the `large` drawer of the design system
     * (MfpNavigationSuite) has no brand header and is 360 dp wide, so it cannot be compared with the prototypes' drawer
     * until the component gets them (DEC-332).
     */
    fun <S> variantes(casos: List<Caso<S>>): List<Array<Any>> =
        casos.flatMap { c -> Tamanho.entries.filter { it != Tamanho.large }.flatMap { t -> listOf(false, true).map { e -> arrayOf<Any>(Variante(c, t, e)) } } }
}
