package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import kotlin.test.Test
import kotlin.test.assertEquals

/** The chips of "Adicionar alimento" that open something are buttons for the screen reader, and not checkboxes (DIV-2622). */
class AddFoodActionsReaderTest : FoodsScreenTest() {
    @Test
    fun `(RNF-USAB-004) Código de barras, Calorias rápidas e Cadastrar são lidos como botões`() {
        FoodsScreens(compose).add(meal = "lunch")
        listOf("Código de barras", "Calorias rápidas", "Cadastrar").forEach { name ->
            val config = compose.onNode(hasText(name) and hasClickAction()).fetchSemanticsNode().config
            assertEquals(Role.Button, config.getOrNull(SemanticsProperties.Role), name)
            assertEquals(null, config.getOrNull(SemanticsProperties.ToggleableState), name)
        }
    }
}
