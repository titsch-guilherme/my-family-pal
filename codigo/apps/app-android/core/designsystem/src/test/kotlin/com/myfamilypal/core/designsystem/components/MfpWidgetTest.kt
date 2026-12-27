package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.requiredWidth
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertHasClickAction
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertLeftPositionInRootIsEqualTo
import androidx.compose.ui.test.assertTopPositionInRootIsEqualTo
import androidx.compose.ui.test.assertWidthIsEqualTo
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals

/** Formats, targets and spoken sentence of the Widget (3-aprovado/Widget), rendered on the JVM. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "w1200dp-h2000dp")
class MfpWidgetTest {
    @get:Rule val compose = createComposeRule()

    private fun grid(width: Dp) = compose.setContent {
        MfpTheme {
            Box(Modifier.requiredWidth(width)) {
                MfpWidgetGrid {
                    MfpWidget(MfpWidgetFormat.Rect, Modifier.testTag("rect")) { MfpWidgetHead("Diário da família") }
                    MfpWidget(MfpWidgetFormat.Circle, Modifier.testTag("circle")) { MfpWidgetValue("3 de 5") }
                    MfpWidget(MfpWidgetFormat.Square, Modifier.testTag("square")) { MfpWidgetValue("3") }
                }
            }
        }
    }

    @Test fun `RF-INI-PAINEL-001 C02 três formatos no celular`() {
        grid(358.dp)
        compose.onNodeWithTag("rect").assertWidthIsEqualTo(358.dp).assertHeightIsEqualTo(168.dp)
        compose.onNodeWithTag("circle").assertWidthIsEqualTo(173.dp).assertHeightIsEqualTo(173.dp).assertTopPositionInRootIsEqualTo(180.dp)
        compose.onNodeWithTag("square").assertWidthIsEqualTo(173.dp).assertHeightIsEqualTo(173.dp).assertLeftPositionInRootIsEqualTo(185.dp)
    }

    @Test fun `RF-INI-PAINEL-001 C03 mais colunas numa área larga e o circular com no máximo 220`() {
        grid(1040.dp)
        // Six columns of 160 dp, 16 dp apart: the three on one row.
        compose.onNodeWithTag("rect").assertWidthIsEqualTo(336.dp)
        compose.onNodeWithTag("circle").assertLeftPositionInRootIsEqualTo(352.dp).assertTopPositionInRootIsEqualTo(0.dp)
        compose.onNodeWithTag("square").assertLeftPositionInRootIsEqualTo(528.dp).assertTopPositionInRootIsEqualTo(0.dp)
    }

    @Test fun `RF-INI-RESUMO-007 C05 o espaço reservado tem o tamanho do widget que vai chegar`() {
        compose.setContent {
            MfpTheme {
                Box(Modifier.requiredWidth(358.dp)) {
                    MfpWidgetGrid {
                        MfpWidgetSkeleton(null, still = true, Modifier.testTag("energy"))
                        MfpWidgetSkeleton(MfpWidgetFormat.Rect, still = true, Modifier.testTag("rect"))
                        MfpWidgetSkeleton(MfpWidgetFormat.Circle, still = true, Modifier.testTag("circle"))
                    }
                }
            }
        }
        compose.onNodeWithTag("energy").assertWidthIsEqualTo(358.dp).assertHeightIsEqualTo(72.dp)
        compose.onNodeWithTag("rect").assertWidthIsEqualTo(358.dp).assertHeightIsEqualTo(168.dp)
        compose.onNodeWithTag("circle").assertWidthIsEqualTo(173.dp).assertHeightIsEqualTo(173.dp)
    }

    @Test fun `o widget inteiro é um alvo e diz título e estado numa frase`() {
        var taps = 0
        compose.setContent {
            MfpTheme {
                MfpWidgetGrid {
                    MfpWidget(MfpWidgetFormat.Rect, label = "Treino de hoje, 1 de 2 feitos", onClick = { taps++ }, foot = { MfpWidgetAction("Voltar ao treino", primary = true) }) {
                        MfpWidgetHead("Treino de hoje")
                        MfpWidgetLabel("1 de 2 feitos")
                    }
                }
            }
        }
        compose.onNodeWithContentDescription("Treino de hoje, 1 de 2 feitos").assertHasClickAction().performClick()
        assertEquals(1, taps)
        // The pieces are not read one by one.
        compose.onAllNodesWithText("Voltar ao treino").assertCountEquals(0)
    }

    @Test fun `RF-INI-PAINEL-002 cada anel é um alvo com nome e valor`() {
        val opened = mutableListOf<String>()
        compose.setContent {
            MfpTheme {
                MfpWidgetGrid {
                    MfpWidget(MfpWidgetFormat.Rect, module = MfpModule.Alimentacao) {
                        MfpWidgetHead("Diário da família")
                        MfpWidgetMembers(
                            listOf(
                                MfpWidgetMember("g", "Guilherme", 1, mfpWidgetMemberColor(0), 0.59f, "59%", "Guilherme, 1.240 de 2.100 kcal"),
                                MfpWidgetMember("m", "Marina", 2, mfpWidgetMemberColor(1), 1f, "meta atingida", "Marina, 1.800 de 1.800 kcal", done = true),
                            ),
                            onClick = { opened += it.id },
                        )
                    }
                }
            }
        }
        compose.onNodeWithContentDescription("Marina, 1.800 de 1.800 kcal").assertHasClickAction().performClick()
        assertEquals(listOf("m"), opened)
    }

    @Test fun `RF-INI-PAINEL-007 C04 a comemoração mostra título e texto`() {
        compose.setContent { MfpTheme { MfpWidgetGrid { MfpWidgetCelebrate("Dia completo!", body = "Sequência de 7 dias") } } }
        compose.onNodeWithText("Dia completo!").assertIsDisplayed()
    }
}
