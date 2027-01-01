package com.myfamilypal.core.designsystem.components

import android.content.Context
import android.view.accessibility.AccessibilityManager
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpRect
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlin.math.abs
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/**
 * Position of the snackbar (DEC-751, prototypes' `proto-snackbar`): centred on the window, not on the pane beside the
 * rail; in Alimentação (`wideBottom = 84`) at least 84 above the bottom edge from 600 dp; the screens with
 * `proto-snackbar--no-tabbar` keep their own distance; a snackbar already higher (above a dock) does not come down.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class MfpSnackbarHostTest {
    @get:Rule val compose = createComposeRule()

    private var windowW = 0.dp
    private var windowH = 0.dp

    private data class Layout(val bottom: Dp, val wideBottom: Dp?, val rail: Dp)
    private val layout = mutableStateOf<Layout?>(null)

    /** A rail of [rail] and the pane with the host at the bottom, [bottom] above the pane's edge. */
    private fun show(bottom: Dp, wideBottom: Dp?, rail: Dp = 80.dp): DpRect {
        val first = layout.value == null
        layout.value = Layout(bottom, wideBottom, rail)
        if (first) compose.setContent {
            val config = LocalConfiguration.current
            windowW = config.screenWidthDp.dp
            windowH = config.screenHeightDp.dp
            val state = remember { SnackbarHostState() }
            LaunchedEffect(Unit) { state.showSnackbar("2 itens registrados", duration = SnackbarDuration.Indefinite) }
            val l = layout.value!!
            MfpTheme {
                Row(Modifier.fillMaxSize()) {
                    Box(Modifier.width(l.rail).fillMaxHeight())
                    Box(Modifier.weight(1f).fillMaxHeight()) {
                        MfpSnackbarHost(state, Modifier.align(Alignment.BottomCenter).padding(bottom = l.bottom), wideBottom = l.wideBottom)
                    }
                }
            }
        }
        compose.waitForIdle()
        return compose.onNodeWithText("2 itens registrados").getBoundsInRoot()
    }

    private fun near(expected: Dp, actual: Dp, what: String) =
        assertTrue(abs(expected.value - actual.value) <= 1.5f, "$what: esperado $expected, veio $actual")

    // The text sits inside the snackbar (padding 16 at the start): its centre is the snackbar's within a few dp.
    private fun centre(r: DpRect) = (r.left + r.right) / 2

    @Test
    @Config(qualifiers = "w1024dp-h768dp")
    fun `DEC-751 na alimentacao larga o aviso fica no centro da janela e 84 acima da borda`() {
        val r = show(bottom = 16.dp, wideBottom = 84.dp)
        assertTrue(abs(centre(r).value - windowW.value / 2) <= 60f, "centro ${centre(r)} longe de ${windowW / 2}")
        assertTrue(r.bottom <= windowH - 84.dp + 1.dp && r.bottom >= windowH - 84.dp - 20.dp, "fundo do texto ${r.bottom} fora dos 84 de $windowH")
    }

    @Test
    @Config(qualifiers = "w1024dp-h768dp")
    fun `DEC-751 sem altura larga (proto-snackbar--no-tabbar) o aviso fica onde a tela o pos`() {
        val lifted = show(bottom = 24.dp, wideBottom = 84.dp)
        val kept = show(bottom = 24.dp, wideBottom = null)
        near(lifted.left, kept.left, "mesmo centro")
        assertTrue(kept.bottom > lifted.bottom + 40.dp, "sem wideBottom o aviso não sobe: ${kept.bottom} contra ${lifted.bottom}")
        assertTrue(kept.bottom >= windowH - 24.dp - 20.dp, "fica a 24 da borda: ${kept.bottom}")
    }

    @Test
    @Config(qualifiers = "w1024dp-h768dp")
    fun `DEC-751 acima de um dock o aviso nao desce`() {
        val docked = show(bottom = 160.dp, wideBottom = 84.dp)
        val free = show(bottom = 160.dp, wideBottom = null)
        near(free.top, docked.top, "mesma altura acima do dock")
    }

    @Test
    @Config(qualifiers = "w1024dp-h768dp")
    fun `DEC-751 o centro e o da janela mesmo com o painel deslocado pelo trilho`() {
        val narrowRail = show(bottom = 16.dp, wideBottom = null, rail = 0.dp)
        val wideRail = show(bottom = 16.dp, wideBottom = null, rail = 320.dp)
        near(centre(narrowRail), centre(wideRail), "centro igual com e sem trilho")
    }

    @Test
    @Config(qualifiers = "w390dp-h844dp")
    fun `DEC-751 no celular o aviso nao sobe`() {
        val r = show(bottom = 16.dp, wideBottom = 84.dp, rail = 0.dp)
        assertTrue(r.bottom >= windowH - 16.dp - 30.dp, "no celular fica onde a tela o pôs: ${r.bottom} de $windowH")
    }

    private fun notice(reader: Boolean) {
        shadowOf(ApplicationProvider.getApplicationContext<Context>().getSystemService(AccessibilityManager::class.java)).apply {
            setEnabled(reader)
            setTouchExplorationEnabled(reader)
        }
        compose.mainClock.autoAdvance = false
        compose.setContent {
            val state = remember { SnackbarHostState() }
            LaunchedEffect(Unit) { state.showSnackbar("Saved", duration = SnackbarDuration.Indefinite) }
            MfpTheme { MfpSnackbarHost(state) }
        }
        compose.mainClock.advanceTimeBy(500)
    }

    /** TalkBack does not speak a text that shows together with its live region, on a screen that opens (DIV-2735). */
    @Test
    fun `(RNF-USAB-006) with a screen reader the notice of a screen that opens comes after the place that speaks it`() {
        notice(reader = true)
        compose.onNodeWithText("Saved").assertDoesNotExist()
        compose.onNode(SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion)).assertExists()
        compose.mainClock.advanceTimeBy(1_000)
        compose.onNodeWithText("Saved").assertExists()
    }

    @Test
    fun `(RNF-USAB-006) without a screen reader the notice of a screen that opens does not wait`() {
        notice(reader = false)
        compose.onNodeWithText("Saved").assertExists()
    }
}
