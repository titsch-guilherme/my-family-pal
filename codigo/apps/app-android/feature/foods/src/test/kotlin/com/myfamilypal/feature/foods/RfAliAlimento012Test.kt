package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertContentDescriptionEquals
import androidx.compose.ui.test.performClick
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliAlimento012Test : FoodsScreenTest() {
    /** The touchable part of the choice field, the one the screen reader reaches. */
    private fun category() = compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.DropdownList))

    @Test
    fun `(RF-ALI-ALIMENTO-012) C01 Escolher a categoria`() {
        s.form()
        s.fill(compose, "Nome", "Pão de forma integral")
        // The choice field says its name and value to the screen reader (DIV-1160).
        category().assertContentDescriptionEquals("Categoria").performClick()
        s.click("Pães e panificados")
        category().assertContentDescriptionEquals("Categoria: Pães e panificados")
        s.fill(compose, "Carboidrato, g", "43")
        s.fill(compose, "Proteína, g", "12")
        s.fill(compose, "Gordura, g", "4")
        s.click("Salvar")
        assertEquals("bread-and-bakery", s.world.state.family.first { it.name == "Pão de forma integral" }.category)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-012) C02 Filtrar a busca`() {
        s.list()
        s.click("Leite e derivados")
        s.exists("Iogurte natural integral")
        s.exists("Iogurte de morango da Lia")
        s.absent("Pão de queijo da vó")
        s.absent("Arroz branco cozido")
        // Tapping the chosen chip again goes back to all.
        s.click("Leite e derivados")
        s.exists("Pão de queijo da vó")
    }
}
