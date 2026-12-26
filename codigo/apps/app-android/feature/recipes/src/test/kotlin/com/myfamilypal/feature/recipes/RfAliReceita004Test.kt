package com.myfamilypal.feature.recipes

import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-RECEITA-004: edit a recipe (prototype Receitas, state `editar`). */
class RfAliReceita004Test : RecipesScreenTest() {
    @Test
    fun `(RF-ALI-RECEITA-004) C01 Alterar ingrediente - trocar a quantidade recalcula os valores por porção`() {
        s.form(RecipesScreens.CURRY)
        s.exists("620")
        s.click("Peito de frango")
        s.type("Quanto?", "250")
        s.clickLast("Salvar")
        s.exists("517")
        s.click("Salvar")
        assertEquals(516.8, s.world.recipe(RecipesScreens.CURRY)!!.perServing.kcal)
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-RECEITA-004) C01 Alterar ingrediente - uma quantidade de mil ou mais volta ao campo sem separador e é lida igual`() {
        s.form(RecipesScreens.CURRY)
        s.click("Peito de frango")
        s.type("Quanto?", "1250")
        s.clickLast("Salvar")
        s.click("Peito de frango")
        s.exists("1250")
        s.clickLast("Salvar")
        s.click("Salvar")
        assertEquals(1250.0, s.world.recipe(RecipesScreens.CURRY)!!.ingredients.first { it.name == "Peito de frango" }.quantity)
    }

    @Test
    fun `(RF-ALI-RECEITA-004) C01 Alterar ingrediente - o ponto do milhar digitado em português é lido como milhar`() {
        s.form(RecipesScreens.CURRY)
        s.click("Peito de frango")
        s.type("Quanto?", "1.250")
        s.clickLast("Salvar")
        s.click("Salvar")
        assertEquals(1250.0, s.world.recipe(RecipesScreens.CURRY)!!.ingredients.first { it.name == "Peito de frango" }.quantity)
    }

    @Test
    fun `(RF-ALI-RECEITA-004) C02 Cardápios existentes - ao editar, o app informa que o cardápio mantém os valores e pode ser gerado de novo`() {
        s.form(RecipesScreens.CURRY)
        s.exists("Esta receita está no cardápio de 7 a 13 de dezembro. Esse cardápio mantém os valores de quando ela entrou; gere de novo para usar a versão nova.")
    }
}
