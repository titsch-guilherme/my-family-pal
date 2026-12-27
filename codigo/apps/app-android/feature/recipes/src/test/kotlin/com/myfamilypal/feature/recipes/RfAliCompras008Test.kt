package com.myfamilypal.feature.recipes

import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-ALI-COMPRAS-008: the shopping list opens from Receitas (prototype Receitas). */
class RfAliCompras008Test : RecipesScreenTest() {
    private val icon = "Lista de compras"

    @Test
    fun `(RF-ALI-COMPRAS-008) C01 Ícone nas quatro seções - em Receitas, o ícone abre a lista`() {
        s.list()
        s.tap(icon)
        assertEquals(listOf<MfpRoute>(MfpRoute.ShoppingList), s.world.navigator.routes)
    }

    @Test
    fun `(RF-ALI-COMPRAS-008) C04 Tela interna não mostra o ícone - Frango ao curry com arroz só tem Voltar e as ações`() {
        s.detail()
        s.exists("Frango ao curry com arroz")
        assertTrue(s.hasLabel("Voltar"))
        assertFalse(s.hasLabel(icon))
    }
}
