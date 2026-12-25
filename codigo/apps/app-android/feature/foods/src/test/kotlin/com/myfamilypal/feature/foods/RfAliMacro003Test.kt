package com.myfamilypal.feature.foods

import androidx.compose.ui.test.hasContentDescription
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodsFormat
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import java.time.ZoneId
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliMacro003Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-003) C01 Ver a própria meta`() {
        s.targets()
        s.exists("2.200")
        s.exists("248 g", substring = true)
        s.exists("Definida por calorias e %. Sugerida em 20 nov a partir do objetivo “Chegar a 78 kg”.")
    }

    /** The legend is drawn only, so the chart's label has the grams too (DIV-1173). */
    @Test
    fun `(RF-ALI-MACRO-003) C01 Ver a própria meta - o leitor de tela recebe os gramas (DIV-1173)`() {
        s.targets()
        compose.onNode(hasContentDescription("Carboidrato 248 g, Proteína ", substring = true)).assertExists()
    }

    @Test
    fun `(RF-ALI-MACRO-003) C01 Ver a própria meta - a última alteração sai no dia de quem lê, não em UTC (DIV-1172)`() {
        assertEquals("23 dez", FoodsFormat.shortDate("2026-12-24T00:55:00.000Z", ZoneId.of("America/Sao_Paulo")))
    }

    @Test
    fun `(RF-ALI-MACRO-003) C02 Sem meta`() {
        s.noTarget().targets()
        s.exists("Você ainda não tem meta")
        s.exists("o cardápio calcula as suas porções", substring = true)
    }
}
