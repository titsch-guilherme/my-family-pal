package com.myfamilypal.feature.recipes

import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.recipes.RecipesScreens.Companion.CURRY
import org.junit.After
import org.junit.Before
import kotlin.test.Test
import kotlin.test.assertEquals

/**
 * RF-ALI-ALIMENTO-011 C02 (RN-ALI-ALIMENTO-011, DIV-336): the ingredient amounts in the units of the account; the service
 * keeps g and mL and the macros keep grams, as the web's `rf-ali-alimento-011-unidades.test.tsx`.
 */
class RfAliAlimento011UnidadesTest : RecipesScreenTest() {
    @Before fun imperial() = UnitsInUse.set(UnitChoice.Imperial)

    @After fun back() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a receita mostra os ingredientes em oz`() {
        s.detail()
        s.exists("17,6 oz")
        s.click("Peito de frango", substring = true)
        s.exists("Por porção: 4,4 oz · 206 kcal · C 0 g · P 38,8 g · G 4,5 g")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - o ingrediente é digitado em oz e guardado em gramas`() {
        s.form()
        s.type("Nome", "Mingau de aveia")
        s.click("Café da manhã")
        s.type("Rende (porções)", "2")
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", "aveia")
        s.click("Aveia em flocos")
        s.hasLabel("Medida: onças")
        s.type("Quanto?", "2,8")
        s.exists("2,8 oz = ", substring = true)
        s.clickLast("Adicionar")
        s.exists("2,8 oz")
        s.click("Salvar receita")
        val oats = s.world.state.recipes.last().ingredients.single()
        assertEquals("gram", oats.measureId)
        assertEquals(79.4, oats.quantity, 0.05)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - editar sem mudar a quantidade mantém os gramas guardados`() {
        val before = s.world.recipe(CURRY)!!.ingredients.first { it.name.startsWith("Peito de frango") }
        s.form(CURRY)
        s.click(before.name)
        s.exists("17,6")
        s.click("Salvar")
        s.clickLast("Salvar")
        assertEquals(before.quantity, s.world.recipe(CURRY)!!.ingredients.first { it.foodId == before.foodId }.quantity)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega com o ingrediente aberto não troca a quantidade`() {
        UnitsInUse.set(UnitChoice.International)
        val before = s.world.recipe(CURRY)!!.ingredients.first { it.name.startsWith("Peito de frango") }
        s.form(CURRY)
        s.click(before.name)
        s.exists("500")
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        s.exists("17,6")
        s.click("Salvar")
        s.clickLast("Salvar")
        assertEquals(before.quantity, s.world.recipe(CURRY)!!.ingredients.first { it.foodId == before.foodId }.quantity)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega não mexe na quantidade em xícaras`() {
        UnitsInUse.set(UnitChoice.International)
        val before = s.world.recipe(CURRY)!!.ingredients.first { it.name == "Arroz branco cru" }
        s.form(CURRY)
        s.click(before.name)
        s.type("Quanto?", "2")
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        s.click("Salvar")
        s.clickLast("Salvar")
        assertEquals(2.0, s.world.recipe(CURRY)!!.ingredients.first { it.foodId == before.foodId }.quantity)
    }

    /** 400 oz is 11.340 g, and the service takes up to 10.000 of an ingredient. */
    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - o limite da quantidade vale em gramas`() {
        s.form()
        s.click("Adicionar ingrediente")
        s.type("Buscar alimento", "aveia")
        s.click("Aveia em flocos")
        s.type("Quanto?", "400")
        s.clickLast("Adicionar")
        s.exists("Informe uma quantidade menor.")
        s.type("Quanto?", "0")
        s.exists("Informe uma quantidade maior que 0.")
        s.type("Quanto?", "350")
        s.absent("Informe uma quantidade", substring = true)
    }
}
