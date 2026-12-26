package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-ALI-COMPRAS-008: the shopping list opens from Diário and Alimentos (prototypes Diario and Alimentos). */
class RfAliCompras008Test : FoodsScreenTest() {
    private val icon = "Lista de compras"

    @Test
    fun `(RF-ALI-COMPRAS-008) C01 e C02 Ícone nas quatro seções - no Diário, o ícone abre a lista`() {
        s.diary()
        assertTrue(s.hasLabel("Mais ações"))
        s.tap(icon)
        assertEquals(listOf<MfpRoute>(MfpRoute.ShoppingList), s.world.navigator.routes)
    }

    @Test
    fun `(RF-ALI-COMPRAS-008) C01 Ícone nas quatro seções - em Alimentos, a dependente com conta também abre a lista`() {
        val s = FoodsScreens(compose, FoodsWorld(FakePersona.Dependent))
        s.list()
        s.tap(icon)
        assertEquals(listOf<MfpRoute>(MfpRoute.ShoppingList), s.world.navigator.routes)
    }

    @Test
    fun `(RF-ALI-COMPRAS-008) C04 Tela interna não mostra o ícone - detalhe do alimento`() {
        s.detail("alimento-pao-de-queijo-da-vo")
        assertTrue(s.hasLabel("Voltar"))
        assertFalse(s.hasLabel(icon))
    }
}
