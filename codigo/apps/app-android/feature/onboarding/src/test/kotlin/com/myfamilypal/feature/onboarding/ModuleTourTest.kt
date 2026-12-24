package com.myfamilypal.feature.onboarding

import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.hasStateDescription
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipe
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpScene
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.feature.onboarding.adapters.inbound.ModuleTour
import com.myfamilypal.feature.onboarding.adapters.inbound.OnboardingOverlay
import com.myfamilypal.feature.onboarding.adapters.inbound.OnboardingViewModel
import com.myfamilypal.feature.onboarding.adapters.inbound.PageText
import com.myfamilypal.feature.onboarding.adapters.inbound.PageView
import com.myfamilypal.feature.onboarding.adapters.inbound.TourLayout
import com.myfamilypal.feature.onboarding.adapters.outbound.DataStoreSeenStore
import com.myfamilypal.feature.onboarding.adapters.outbound.PACKAGED_TOUR
import com.myfamilypal.feature.onboarding.domain.OpeningSituation
import com.myfamilypal.feature.onboarding.domain.Seen
import com.myfamilypal.feature.onboarding.domain.SeenStore
import com.myfamilypal.feature.onboarding.domain.mergeSeen
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

private const val WELCOME = "A casa inteira num lugar só"
private const val FAMILY = "Cada um tem o seu lugar"
private const val NUTRITION = "O jantar já está resolvido"
private const val HEALTH = "Treine sem perder a conta"
private const val TASKS = "A semana à vista de todos"
private const val ASSISTANT = "É só pedir"

/** The tour with the real pages, over a Home, with a record in memory. No variant has the tasks module on Android yet. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class ModuleTourTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()

    private class MemoryStore(var seen: Seen = emptyMap()) : SeenStore {
        override suspend fun read(): Seen = seen
        override suspend fun record(change: Seen) {
            seen = mergeSeen(seen, change)
        }
    }

    private val store = MemoryStore()
    private var exits = 0
    private var covered = false
    private var situation by mutableStateOf(OpeningSituation(atHome = true, free = true, workoutInProgress = false))
    private var viewModel by mutableStateOf<OnboardingViewModel?>(null)

    /** Opens the app; again, it is the next opening. */
    private fun open(seenStore: SeenStore = store) {
        val first = viewModel == null
        viewModel = OnboardingViewModel(PACKAGED_TOUR, seenStore)
        if (first) {
            compose.setContent {
                MfpTheme {
                    BasicText("Boa noite, Guilherme")
                    viewModel?.let { OnboardingOverlay(situation, AvailableDestinations.All, onExit = { exits++ }, onOpenChange = { covered = it }, viewModel = it) }
                }
            }
        }
        compose.waitForIdle()
    }

    private fun show(vararg pages: PageView, still: Boolean = false, onClose: () -> Unit = {}) {
        compose.setContent { MfpTheme { ModuleTour(pages.toList(), 0, onNext = {}, onBack = {}, onClose = onClose, still = still) } }
        compose.waitForIdle()
    }

    private fun sees(text: String) = compose.onNodeWithText(text).assertIsDisplayed()
    private fun absent(text: String) = compose.onNodeWithText(text).assertDoesNotExist()
    private fun tap(text: String) = compose.onNodeWithText(text).performClick().also { compose.waitForIdle() }

    private fun swipe(dx: Float, dy: Float = 0f) {
        compose.onRoot().performTouchInput { swipe(center, center.copy(x = center.x + dx, y = center.y + dy), 200) }
        compose.waitForIdle()
    }

    private fun systemBack() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        compose.waitForIdle()
    }

    @Test
    fun `(RF-ONB-MODULOS-001) C05 Sem conexão - the whole tour opens from what is packed in the app`() {
        open()
        listOf(WELCOME, FAMILY, NUTRITION, HEALTH).forEach {
            sees(it)
            tap("Continuar")
        }
        sees(ASSISTANT)
    }

    @Test
    fun `(RF-ONB-MODULOS-001) C02 Quem entra por convite - nothing from the invite to the family, then the tour on the first Home`() {
        situation = OpeningSituation(atHome = false, free = true, workoutInProgress = null)
        open()
        absent(WELCOME)
        situation = OpeningSituation(atHome = true, free = true, workoutInProgress = false)
        compose.waitForIdle()
        sees(WELCOME)
    }

    @Test
    fun `(RF-ONB-MODULOS-007) C01 Aberto por um link - the screen of the link stays free, and the tour waits for the Home`() {
        situation = situation.copy(atHome = false)
        open()
        compose.mainClock.advanceTimeBy(60_000)
        absent(WELCOME)
        sees("Boa noite, Guilherme")
        situation = situation.copy(atHome = true)
        compose.waitForIdle()
        sees(WELCOME)
    }

    @Test
    fun `(RF-ONB-MODULOS-007) C02 Treino em andamento - stays for the next opening without one`() {
        situation = situation.copy(workoutInProgress = null)
        open()
        absent(WELCOME)
        situation = situation.copy(workoutInProgress = true)
        compose.waitForIdle()
        absent(WELCOME)
        situation = situation.copy(workoutInProgress = false)
        compose.waitForIdle()
        absent(WELCOME)
        assertEquals(emptyMap<String, Int>(), store.seen)
        open()
        sees(WELCOME)
    }

    @Test
    fun `(RF-ONB-MODULOS-002) C01 Avançar - by the button and by the finger, with the position`() {
        open()
        tap("Continuar")
        sees(FAMILY)
        swipe(dx = -400f)
        sees(NUTRITION)
        compose.onNode(hasStateDescription("Página 3 de 5")).assertExists()
        // Scrolling the text is not a swipe, nor is a short move.
        swipe(dx = -20f, dy = -400f)
        swipe(dx = -60f)
        sees(NUTRITION)
    }

    @Test
    fun `(RF-ONB-MODULOS-002) C02 Voltar - by the button, by the finger and by the system`() {
        open()
        tap("Continuar")
        val ways = listOf({ compose.onNodeWithContentDescription("Voltar").performClick() }, { swipe(dx = 400f) }, { systemBack() })
        for (back in ways) {
            tap("Continuar")
            sees(NUTRITION)
            back()
            compose.waitForIdle()
            sees(FAMILY)
        }
        assertEquals(0, exits)
    }

    @Test
    fun `(RF-ONB-MODULOS-002) C03 Voltar na primeira página - leaves the app and records nothing`() {
        open()
        compose.onNodeWithContentDescription("Voltar").assertDoesNotExist()
        swipe(dx = 400f)
        sees(WELCOME)
        systemBack()
        assertEquals(1, exits)
        assertEquals(emptyMap<String, Int>(), store.seen)
    }

    @Test
    fun `(RF-ONB-MODULOS-002) C04 Terminar - closes over the Home, with every page recorded`() {
        open()
        assertTrue(covered)
        repeat(4) { tap("Continuar") }
        absent("Pular")
        tap("Começar")
        absent(ASSISTANT)
        assertFalse(covered)
        sees("Boa noite, Guilherme")
        assertEquals(mapOf("family" to 1, "nutrition" to 1, "health" to 1, "assistant" to 1), store.seen)
    }

    @Test
    fun `(RF-ONB-MODULOS-002) C05 Nada avança sozinho - one minute later it is the same page`() {
        open()
        compose.mainClock.advanceTimeBy(60_000)
        sees(WELCOME)
    }

    @Test
    fun `(RF-ONB-MODULOS-003) C01 Pular na primeira página - closes without asking and records every module`() {
        open()
        tap("Pular")
        absent(WELCOME)
        assertEquals(mapOf("family" to 1, "nutrition" to 1, "health" to 1, "assistant" to 1), store.seen)
    }

    @Test
    fun `(RF-ONB-MODULOS-004) C01 Uma cena por módulo - each page has its own drawing, made of the same shapes`() {
        val scenes = PACKAGED_TOUR.pages.map { MfpScene.of(it.scene) }
        assertEquals(MfpScene.entries.toSet(), scenes.toSet())
        assertEquals(scenes.size, scenes.distinct().size)
        open()
        // The drawing says nothing to the screen reader: the page is its title and its text.
        tap("Continuar")
        sees(FAMILY)
    }

    @Test
    fun `(RF-ONB-MODULOS-004) C02 Movimento reduzido - the same text and actions, already in place`() {
        Settings.Global.putFloat(compose.activity.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        try {
            compose.mainClock.autoAdvance = false
            viewModel = OnboardingViewModel(PACKAGED_TOUR, store)
            compose.setContent { MfpTheme { OnboardingOverlay(situation, AvailableDestinations.All, {}, {}, viewModel!!) } }
            compose.mainClock.advanceTimeByFrame()
            compose.mainClock.advanceTimeByFrame()
            sees(WELCOME)
            sees("Continuar")
            sees("Pular")
        } finally {
            Settings.Global.putFloat(compose.activity.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
        }
    }

    @Test
    fun `(RF-ONB-MODULOS-004) C03 Trocar de página no meio da animação - the page does not wait for the scene`() {
        open()
        compose.mainClock.autoAdvance = false
        compose.onNodeWithText("Continuar").performClick()
        compose.mainClock.advanceTimeBy(100)
        compose.onNodeWithText("Continuar").performClick()
        compose.mainClock.advanceTimeBy(100)
        sees(NUTRITION)
    }

    @Test
    fun `(RF-ONB-MODULOS-005) C02 Letra grande ou janela baixa - the scene gives its height to the text (DEC-1376)`() {
        val phone = TourLayout(390.dp, 844.dp)
        val tablet = TourLayout(768.dp, 1024.dp)
        // Room to spare: 40% of the area on a phone, up to 240; 380 from 600 dp of width.
        assertEquals(200f, phone.artHeight(500.dp, 150.dp).value, 0.01f)
        assertEquals(240f, phone.artHeight(700.dp, 150.dp).value, 0.01f)
        assertEquals(380f, tablet.artHeight(800.dp, 150.dp).value, 0.01f)
        // The text fits exactly in what is left, and the scene is never under 96.
        assertEquals(130f, phone.artHeight(400.dp, 250.dp).value, 0.01f)
        assertEquals(222f, tablet.artHeight(500.dp, 250.dp).value, 0.01f)
        assertEquals(96f, phone.artHeight(400.dp, 900.dp).value, 0.01f)
    }

    @Test
    fun `(RF-ONB-MODULOS-005) C01 Leitor de tela - starts at the title, skips the drawing and hears the position`() {
        open()
        compose.onNodeWithText(WELCOME).assertIsFocused().assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Heading))
        tap("Continuar")
        tap("Continuar")
        compose.onNodeWithText(NUTRITION).assertIsFocused()
        compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.PaneTitle, "Conheça o app")).assertExists()
        compose.onNodeWithContentDescription("Progresso da apresentação").assert(hasStateDescription("Página 3 de 5"))
        compose.onNodeWithText("Continuar").assert(SemanticsMatcher.keyIsDefined(SemanticsActions.OnClick))
    }

    @Test
    fun `(RF-ONB-NOVIDADE-001) C01 Um módulo com novidade - one page, with Entendi and no progress`() {
        var closed = 0
        val news = PageText("A lista de compras se escreve sozinha", "O cardápio da semana vira uma lista com tudo o que falta comprar.")
        show(PageView(MfpScene.Nutrition, "Novidade em Alimentação", entries = listOf(news), firstTime = false), onClose = { closed++ })
        sees("Novidade em Alimentação")
        sees(news.title)
        absent("Pular")
        compose.onNodeWithContentDescription("Progresso da apresentação").assertDoesNotExist()
        tap("Entendi")
        assertEquals(1, closed)
    }

    @Test
    fun `(RF-ONB-NOVIDADE-002) C01 Módulo que chega com a atualização - only its page, with the badge`() {
        store.seen = mapOf("family" to 1, "nutrition" to 1, "health" to 1)
        open()
        sees(ASSISTANT)
        sees("Novo")
        absent(TASKS)
        tap("Entendi")
        absent(ASSISTANT)
    }

    @Test
    fun `(RF-ONB-REGISTRO-001) C05 Não foi possível gravar - closes with no message and does not come back in this opening`() {
        open(DataStoreSeenStore(BrokenFile))
        tap("Pular")
        sees("Boa noite, Guilherme")
        absent(WELCOME)
        situation = situation.copy(atHome = false)
        compose.waitForIdle()
        situation = situation.copy(atHome = true)
        compose.waitForIdle()
        absent(WELCOME)
    }

    @Test
    fun `(RF-ONB-REGISTRO-003) C01 Fechar no meio - goes on in Saúde, counting only what is left`() {
        open()
        repeat(3) { tap("Continuar") }
        sees(HEALTH)
        open()
        sees(HEALTH)
        compose.onNode(hasStateDescription("Página 1 de 2")).assertExists()
        // The record has only what was seen: what was left out comes back like a module that arrived later (DEC-1375).
        sees("Novo")
    }
}
