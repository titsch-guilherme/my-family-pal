package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.click
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipe
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.testing.SimulatedKeyboard
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowDialog
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-APP-TELA-002 on the approved Sheet (RN-APP-TELA-004 to -007), with the gesture of the Material 3 sheet. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w390dp-h844dp-xhdpi")
class MfpSheetTest {
    @get:Rule val compose = createComposeRule()

    private var closed = 0

    @Composable
    private fun Rows(count: Int) = Column { repeat(count) { Text("Linha $it", Modifier.fillMaxWidth().height(56.dp)) } }

    private fun open(busy: Boolean = false, content: @Composable () -> Unit) {
        compose.setContent {
            MfpTheme {
                var shown by remember { mutableStateOf(true) }
                if (shown) MfpSheet(onDismiss = { closed++; shown = false }, title = "Pedro", busy = busy, actions = { MfpButton("Salvar", {}, Modifier.fillMaxWidth()) }) { content() }
            }
        }
        compose.waitForIdle()
    }

    private fun openRename() = open {
        var name by remember { mutableStateOf("Família Silva") }
        MfpField("Nome da família", name, { name = it }, help = "Todos veem este nome")
    }

    private fun field() = compose.onNodeWithContentDescription("Nome da família")

    private fun drag(node: SemanticsNodeInteraction, by: Float, ms: Long = 400) {
        node.performTouchInput { swipe(center, center.copy(y = center.y + by), ms) }
        compose.waitForIdle()
    }

    private fun back() {
        compose.runOnIdle { @Suppress("DEPRECATION") ShadowDialog.getShownDialogs().last { it.isShowing }.onBackPressed() }
        compose.waitForIdle()
    }

    private fun tapOutside() {
        compose.onNodeWithContentDescription("Close sheet").performTouchInput { click(Offset(centerX, 200f)) }
        compose.waitForIdle()
    }

    private fun keyboard(heightPx: Int) {
        compose.runOnIdle { SimulatedKeyboard.show(heightPx) }
        compose.waitForIdle()
    }

    @Test fun `(RF-APP-TELA-002) C01 Arrastar para fechar`() {
        open { Rows(3) }
        drag(compose.onNodeWithText("Linha 1"), by = 900f)
        assertEquals(1, closed)
        compose.onNodeWithText("Pedro").assertDoesNotExist()
    }

    @Test fun `(RF-APP-TELA-002) C02 Desistir de arrastar`() {
        open { Rows(3) }
        val before = compose.onNodeWithText("Pedro").fetchSemanticsNode().positionInWindow
        drag(compose.onNodeWithText("Linha 1"), by = 60f, ms = 1500)
        assertEquals(0, closed)
        assertEquals(before, compose.onNodeWithText("Pedro").fetchSemanticsNode().positionInWindow)
    }

    @Test fun `(RF-APP-TELA-002) C03 Folha com conteudo rolado`() {
        open { Rows(40) }
        drag(compose.onNodeWithText("Linha 8"), by = -700f, ms = 1200)
        val before = compose.onNodeWithText("Linha 12").fetchSemanticsNode().positionInWindow.y
        drag(compose.onNodeWithText("Linha 12"), by = 250f, ms = 1200)
        assertEquals(0, closed)
        assertTrue(compose.onNodeWithText("Linha 12").fetchSemanticsNode().positionInWindow.y > before, "a lista rola")
        compose.onNodeWithText("Salvar").assertExists()
    }

    @Test fun `(RF-APP-TELA-002) C04 Campo dentro da folha`() {
        openRename()
        field().performClick()
        keyboard(600)
        val keyboardTop = compose.onAllNodes(isDialog()).onFirst().fetchSemanticsNode().size.height - 600
        val save = compose.onNodeWithText("Salvar").fetchSemanticsNode().boundsInWindow
        val help = compose.onNodeWithText("Todos veem este nome").fetchSemanticsNode().boundsInWindow
        assertTrue(save.bottom <= keyboardTop && save.height > 0, "Salvar em ${save.bottom}, teclado em $keyboardTop")
        assertTrue(help.height > 0 && help.bottom <= save.top, "a ajuda do campo fica acima da acao")
    }

    @Test fun `(RF-APP-TELA-002) C05 Enviando`() {
        open(busy = true) { Rows(3) }
        drag(compose.onNodeWithText("Linha 1"), by = 900f)
        tapOutside()
        back()
        assertEquals(0, closed)
        compose.onNodeWithText("Pedro").assertExists()
    }

    @Test fun `(RF-APP-TELA-002) C06 Alteracao nao salva`() {
        openRename()
        field().performClick()
        field().performTextReplacement("Família Souza")
        drag(compose.onNodeWithText("Pedro"), by = 900f)
        assertEquals(0, closed)
        compose.onNodeWithText("Descartar o que você mudou?").assertExists()
        compose.onNodeWithText("Continuar editando").performClick()
        field().assertExists()
        assertEquals(0, closed)
        back()
        compose.onNodeWithText("Descartar").performClick()
        compose.waitForIdle()
        assertEquals(1, closed)
    }

    @Test fun `(RF-APP-TELA-002) C06 A pergunta espera soltar o dedo`() {
        openRename()
        field().performClick()
        field().performTextReplacement("Família Souza")
        compose.onNodeWithText("Pedro").performTouchInput { down(center); repeat(10) { moveBy(Offset(0f, 60f)) } }
        compose.waitForIdle()
        compose.onNodeWithText("Descartar o que você mudou?").assertDoesNotExist()
        compose.onNodeWithText("Pedro").performTouchInput { up() }
        compose.waitForIdle()
        compose.onNodeWithText("Descartar o que você mudou?").assertExists()
        assertEquals(0, closed)
    }

    @Test fun `(RF-APP-TELA-002) C06 A pergunta espera soltar o dedo tambem ao lado da alca`() {
        openRename()
        field().performClick()
        field().performTextReplacement("Família Souza")
        val title = compose.onNodeWithText("Pedro").fetchSemanticsNode().boundsInWindow
        val sheet = compose.onAllNodes(isDialog()).onFirst()
        // 31 dp above the title: the row of the handle, near the left edge.
        sheet.performTouchInput { down(Offset(60f, title.top - 62f)); repeat(10) { moveBy(Offset(0f, 60f)) } }
        compose.waitForIdle()
        assertTrue(compose.onNodeWithText("Pedro").fetchSemanticsNode().positionInWindow.y > title.top + 100, "a folha segue o dedo")
        compose.onNodeWithText("Descartar o que você mudou?").assertDoesNotExist()
        sheet.performTouchInput { up() }
        compose.waitForIdle()
        compose.onNodeWithText("Descartar o que você mudou?").assertExists()
        assertEquals(0, closed)
    }

    @Test fun `(RF-APP-TELA-002) C06 Sem mudanca fecha direto`() {
        openRename()
        field().performClick()
        field().performTextReplacement("Família Souza")
        field().performTextReplacement("Família Silva")
        back()
        assertEquals(1, closed)
    }

    private fun openChoices() = open {
        var day by remember { mutableStateOf(false) }
        var kind by remember { mutableStateOf(false) }
        MfpCheckbox("Repetir na quarta", day, { day = it })
        MfpCheckboxCard("É dependente", kind, { kind = it })
    }

    @Test fun `(RF-APP-TELA-002) C08 So uma escolha mudou`() {
        listOf("Repetir na quarta", "É dependente").let { options ->
            openChoices()
            options.forEach { option ->
                compose.onNodeWithText(option).performClick()
                back()
                assertEquals(0, closed)
                compose.onNodeWithText("Descartar o que você mudou?").assertExists()
                compose.onNodeWithText("Continuar editando").performClick()
                compose.onNodeWithText(option).performClick()
                compose.waitForIdle()
            }
        }
        back()
        assertEquals(1, closed)
    }

    @Test fun `(RF-APP-TELA-002) C08 Escolha que chegou sozinha nao e mudanca`() {
        var loaded by mutableStateOf(false)
        open { MfpCheckbox("Incluir a ceia", loaded, {}) }
        compose.runOnIdle { loaded = true }
        compose.waitForIdle()
        back()
        assertEquals(1, closed)
    }

    @Test fun `(RF-APP-TELA-002) C03 Folha comprida ocupa no maximo 90 por cento da tela`() {
        open { Rows(40) }
        val title = compose.onNodeWithText("Pedro").fetchSemanticsNode().boundsInWindow
        val density = compose.density.density
        assertTrue(title.top >= 844 * density * 0.1f, "titulo em ${title.top}")
    }

    @Test fun `(RF-APP-TELA-002) C07 Fechar sem arrastar`() {
        open { Rows(3) }
        compose.onNodeWithContentDescription("Fechar").performClick()
        assertEquals(1, closed)
    }

    @Test fun `(RF-APP-TELA-002) C07 Fechar tocando fora`() {
        open { Rows(3) }
        tapOutside()
        assertEquals(1, closed)
    }

    @Test fun `(RF-APP-TELA-002) C07 Fechar pelo voltar do sistema`() {
        open { Rows(3) }
        back()
        assertEquals(1, closed)
    }
}
