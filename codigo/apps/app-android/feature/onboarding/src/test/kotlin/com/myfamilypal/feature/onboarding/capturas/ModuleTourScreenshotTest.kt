package com.myfamilypal.feature.onboarding.capturas

import androidx.compose.ui.test.junit4.createComposeRule
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.myfamilypal.core.designsystem.components.MfpScene
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.onboarding.adapters.inbound.ModuleTour
import com.myfamilypal.feature.onboarding.adapters.inbound.PageText
import com.myfamilypal.feature.onboarding.adapters.inbound.PageView
import com.myfamilypal.feature.onboarding.adapters.inbound.pageView
import com.myfamilypal.feature.onboarding.adapters.outbound.PACKAGED_TOUR
import com.myfamilypal.feature.onboarding.domain.TourPage
import java.util.Locale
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

/** Screen sizes of the capture script (same widths as comparar-design.cjs), at 2x. */
enum class Size(val qualifiers: String) {
    compact("w390dp-h844dp-port"),
    medium("w673dp-h841dp-port"),
    expanded("w1024dp-h768dp-land"),
}

/** A state of the prototype: the pages, or the news of its examples, and the page on screen. */
class Case(
    private val rfs: List<String>,
    val id: String,
    val start: Int = 0,
    val sizes: List<Size> = listOf(Size.compact),
    val still: Boolean = false,
    val fontScale: Float = 1f,
    val modules: List<TourPage> = tour,
    val news: List<PageView> = emptyList(),
) {
    override fun toString() = rfs.joinToString("") { "[$it]" } + " " + id
}

class Variant(val case: Case, val size: Size, val dark: Boolean) {
    /** `<platform>-<id>-<size>[-escuro]`, the convention the audit imports. */
    val file get() = "and-${case.id}-${size.name}" + if (dark) "-escuro" else ""
    override fun toString() = "$case ${size.name}" + if (dark) " escuro" else ""
}

private val tour = PACKAGED_TOUR.pages.map { if (it.destination == null) TourPage.Welcome(it) else TourPage.Module(it, isNew = false) }

class DeviceRule(private val v: Variant) : TestRule {
    override fun apply(base: Statement, description: Description) = object : Statement() {
        override fun evaluate() {
            RuntimeEnvironment.setQualifiers("pt-rBR-${v.size.qualifiers}-${if (v.dark) "night" else "notnight"}-xhdpi")
            RuntimeEnvironment.setFontScale(v.case.fontScale)
            Locale.setDefault(Locale.forLanguageTag("pt-BR"))
            base.evaluate()
        }
    }
}

/**
 * Native captures of the module tour on Android (ADR-0044): every state of ApresentacaoModulos in the capture script,
 * light and dark, with the scene already formed. The news are the examples of the prototype: none is published. Records
 * build/outputs/roborazzi/and-<id>-<size>[-escuro].png with `-Proborazzi.test.record=true`.
 */
@OptIn(ExperimentalRoborazziApi::class)
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class ModuleTourScreenshotTest(private val v: Variant) {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(DeviceRule(v)).around(compose)

    @Test
    fun capture() {
        compose.setContent {
            MfpTheme(darkTheme = v.dark) {
                val pages = v.case.news.ifEmpty { v.case.modules.map { pageView(it) } }
                ModuleTour(pages, v.case.start, onNext = {}, onBack = {}, onClose = {}, still = v.case.still)
            }
        }
        compose.mainClock.autoAdvance = false
        // 250 ms at the brand symbol, then 1.2 s until the last shape stops.
        repeat(4) {
            compose.mainClock.advanceTimeBy(500)
            ShadowLooper.idleMainLooper()
        }
        captureScreenRoboImage("build/outputs/roborazzi/${v.file}.png")
    }

    companion object {
        private val shopping = PageText("A lista de compras se escreve sozinha", "O cardápio da semana vira uma lista com tudo o que falta comprar.")
        private val timed = PageText("Exercícios por tempo", "Pranchas e alongamentos agora têm cronômetro no treino.")
        private val grams = PageText("Meta em gramas", "Defina proteína, carboidrato e gordura em gramas, sem fazer conta.")

        private fun news(scene: MfpScene, kicker: String, vararg entries: PageText) = PageView(scene, kicker, entries = entries.toList(), firstTime = false)

        private val cases = listOf(
            Case(listOf("RF-ONB-MODULOS-001", "RF-ONB-MODULOS-002", "RF-ONB-MODULOS-003", "RF-ONB-MODULOS-005"), "apresentacao-boas-vindas", sizes = Size.entries),
            Case(listOf("RF-ONB-MODULOS-002", "RF-ONB-MODULOS-004"), "apresentacao-familia", start = 1),
            Case(listOf("RF-ONB-MODULOS-004"), "apresentacao-alimentacao", start = 2),
            Case(listOf("RF-ONB-MODULOS-004"), "apresentacao-saude", start = 3),
            Case(listOf("RF-ONB-MODULOS-001", "RF-ONB-MODULOS-004"), "apresentacao-tarefas", start = 4),
            Case(listOf("RF-ONB-MODULOS-002", "RF-ONB-MODULOS-003", "RF-ONB-REGISTRO-001"), "apresentacao-assistente", start = 5, sizes = Size.entries),
            Case(listOf("RF-ONB-REGISTRO-003"), "apresentacao-continuar", modules = tour.drop(3).map { TourPage.Module(it.page, isNew = true) }),
            Case(listOf("RF-ONB-NOVIDADE-001"), "apresentacao-novidade", sizes = Size.entries, news = listOf(news(MfpScene.Nutrition, "Novidade em Alimentação", shopping))),
            Case(
                listOf("RF-ONB-NOVIDADE-001"),
                "apresentacao-novidades",
                news = listOf(news(MfpScene.Nutrition, "Novidade em Alimentação", shopping), news(MfpScene.Health, "Novidade em Saúde", timed)),
            ),
            Case(listOf("RF-ONB-NOVIDADE-003"), "apresentacao-acumuladas", news = listOf(news(MfpScene.Nutrition, "Novidades em Alimentação", shopping, grams))),
            Case(listOf("RF-ONB-NOVIDADE-002"), "apresentacao-modulo-novo", modules = listOf(TourPage.Module(tour[4].page, isNew = true))),
            Case(listOf("RF-ONB-MODULOS-004"), "apresentacao-movimento-reduzido", start = 2, still = true),
            Case(listOf("RF-ONB-MODULOS-005"), "apresentacao-letra-grande", start = 2, fontScale = 2f),
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variants(): List<Array<Any>> =
            cases.flatMap { c -> c.sizes.flatMap { s -> listOf(false, true).map { dark -> arrayOf<Any>(Variant(c, s, dark)) } } }
    }
}
