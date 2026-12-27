package com.myfamilypal.feature.recipes

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.isToggleable
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performClick
import com.myfamilypal.feature.recipes.RecipesScreens.Companion.CURRY
import com.myfamilypal.feature.recipes.domain.FoodDetail
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-RECEITA-012: mark an ingredient as flexible. C05 and C06 are of the service (the menu and the app's recipes). */
class RfAliReceita012Test : RecipesScreenTest() {
    private val note = "O cardápio ajusta os flexíveis à meta de cada pessoa. Aqui estão as quantidades da receita."
    private val rice = "Arroz branco cru"

    private fun checkboxes() = compose.onAllNodes(isToggleable()).fetchSemanticsNodes()
    private fun checked() = checkboxes().single().config[SemanticsProperties.ToggleableState] == ToggleableState.On
    private fun toggle(s: RecipesScreens) {
        compose.onNode(isToggleable()).performScrollTo().performClick()
        s.idle()
    }
    private fun RecipesScreens.flexible() = world.recipe(CURRY)!!.ingredients.filter { it.flexible }.map { it.name }

    @Test
    fun `(RF-ALI-RECEITA-012) C01 Marcar como flexível`() {
        s.form(CURRY)
        s.click("Salvar")
        val before = s.world.recipe(CURRY)!!.perServing
        s.form(CURRY)
        s.click(rice)
        assertEquals(false, checked())
        toggle(s)
        s.click("Salvar")
        s.click("Salvar")
        assertEquals(listOf(rice), s.flexible())
        assertEquals(before, s.world.recipe(CURRY)!!.perServing)
        s.detail()
        assertEquals(1, s.count("Flexível"))
        s.exists(note)
    }

    @Test
    fun `(RF-ALI-RECEITA-012) C02 Ingrediente novo vem fixo`() {
        s.form(CURRY)
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", "ovo")
        s.click("Ovo")
        assertEquals(false, checked())
        s.exists("O cardápio pode aumentar ou diminuir este ingrediente para chegar à meta de cada pessoa. Os outros ficam como na receita.")
        s.type("Quanto?", "1")
        s.clickLast("Adicionar")
        s.click("Salvar")
        assertEquals(emptyList(), s.flexible())
    }

    @Test
    fun `(RF-ALI-RECEITA-012) C03 Desmarcar - o selo some`() {
        val s = RecipesScreens(compose, RecipesWorld(FakeRecipesPersona.Flexible))
        s.form(CURRY)
        s.click(rice)
        assertEquals(true, checked())
        toggle(s)
        s.click("Salvar")
        s.click("Salvar")
        assertEquals(listOf("Peito de frango"), s.flexible())
        s.detail()
        assertEquals(1, s.count("Flexível"))
    }

    @Test
    fun `(RF-ALI-RECEITA-012) C04 Ingrediente sem calorias não oferece a opção`() {
        s.world.state.foods = s.world.state.foods + FoodDetail("alimento-sal", false, "Sal", false, Macros.Zero, emptyList(), true)
        s.form()
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", "sal")
        s.click("Sal")
        s.exists("Quanto?")
        assertEquals(0, checkboxes().size)
    }

    @Test
    fun `(RF-ALI-RECEITA-012) receita sem ingrediente flexível fica como antes`() {
        s.detail()
        s.absent("Flexível")
        s.absent(note)
    }
}
