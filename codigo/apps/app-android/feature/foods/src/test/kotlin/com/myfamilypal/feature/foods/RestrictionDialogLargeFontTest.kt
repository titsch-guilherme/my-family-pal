package com.myfamilypal.feature.foods

import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.foods.adapters.inbound.RestrictionDialog
import com.myfamilypal.feature.foods.adapters.inbound.RestrictionWarning
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.RestrictionConflict
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** RNF-USAB-005 on the warning of RN-ALI-DIARIO-012: with the font at 200% on a small phone, the answer is always in reach. */
@RunWith(ParameterizedRobolectricTestRunner::class)
@Config(sdk = [36])
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class RestrictionDialogLargeFontTest(private val screen: String, private val fontScale: Float) {
    companion object {
        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}, fonte {1}")
        fun screens() = listOf("w360dp-h640dp-port", "w640dp-h360dp-land").flatMap { s -> listOf(1f, 2f).map { arrayOf<Any>(s, it) } }
    }

    @get:Rule val compose = createComposeRule()

    private var logged = 0
    private var cancelled = 0
    private val avoids = DietaryRestrictions("vegan", listOf("lactose-intolerance", "allergy-peanut"), listOf("milk", "peanut"))

    private fun open(vararg conflicts: RestrictionConflict, total: Int) {
        RuntimeEnvironment.setQualifiers("pt-rBR-$screen-notnight-xhdpi")
        RuntimeEnvironment.setFontScale(fontScale)
        compose.setContent { MfpTheme { RestrictionDialog(RestrictionWarning(avoids, conflicts.toList(), total), "Guilherme", { logged++ }, { cancelled++ }) } }
        compose.waitForIdle()
    }

    private fun assertWhole(node: SemanticsNodeInteraction, what: String) {
        node.assertIsDisplayed()
        val at = node.getUnclippedBoundsInRoot()
        val root = compose.onNode(isDialog()).getUnclippedBoundsInRoot()
        assertTrue(at.top >= root.top && at.bottom <= root.bottom && at.bottom - at.top >= 40.dp, "$what is cut: $at in $root")
    }

    private fun assertAnswerable() {
        assertWhole(compose.onNodeWithText("Cancelar"), "Cancelar")
        assertWhole(compose.onNodeWithText("Registrar"), "Registrar")
        compose.onNodeWithText("Cancelar").performClick()
        compose.onNodeWithText("Registrar").performClick()
        assertEquals(1 to 1, cancelled to logged)
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RNF-USAB-005) aviso de vários itens - tudo se lê e os dois botões ficam à vista`() {
        open(
            RestrictionConflict("Iogurte natural integral", listOf("milk")),
            RestrictionConflict("Frango ao curry com arroz", listOf("milk", "peanut"), "vegan"),
            RestrictionConflict("Granola", listOf("peanut")),
            total = 4,
        )
        listOf("Atenção a 3 itens", "Granola", "O aviso não impede: registrar os 4 itens mesmo assim?").forEach { compose.onNodeWithText(it).performScrollTo().assertIsDisplayed() }
        assertAnswerable()
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RNF-USAB-005) aviso de um item - tudo se lê e os dois botões ficam à vista`() {
        open(RestrictionConflict("Frango ao curry com arroz", listOf("milk", "peanut"), "vegan"), total = 1)
        // A full stop between the reasons, none after the last, as on the web and the iPhone (DIV-2587, DIV-2622).
        compose.onNodeWithText("de Guilherme. Contém amendoim: ", substring = true).assertExists()
        compose.onNodeWithText("de Guilherme. Não combina com a dieta vegana de Guilherme", substring = true).assertExists()
        compose.onNodeWithText("O aviso não impede", substring = true).performScrollTo().assertIsDisplayed()
        assertAnswerable()
    }
}
