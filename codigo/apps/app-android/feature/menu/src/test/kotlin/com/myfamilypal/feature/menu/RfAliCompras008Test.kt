package com.myfamilypal.feature.menu

import com.myfamilypal.core.navigation.MfpNavState
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-COMPRAS-008: the shopping list goes back to the section it was opened from (prototype ListaDeCompras). */
class RfAliCompras008Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-COMPRAS-008) C01 Ícone nas quatro seções - no Cardápio, o ícone abre a lista`() {
        val s = screens()
        s.week()
        s.tap("Lista de compras")
        assertEquals(listOf<MfpRoute>(MfpRoute.ShoppingList), s.world.navigator.routes)
    }

    @Test
    fun `(RF-ALI-COMPRAS-008) C02 e C03 Voltar na lista leva à seção de origem, e não ao Cardápio`() {
        val s = screens()
        s.shopping()
        s.tap("Voltar")
        assertEquals(1, s.world.navigator.backs)
        listOf(MfpRoute.Diary(), MfpRoute.Menu, MfpRoute.Recipes(), MfpRoute.Foods).forEach { section ->
            val stacks = MfpNavState(MfpRoute.Home)
            stacks.navigate(MfpRoute.Menu)
            stacks.navigate(section)
            stacks.navigate(MfpRoute.ShoppingList)
            stacks.back()
            assertEquals<Any?>(section, stacks.top)
        }
    }

    @Test
    fun `(RF-ALI-COMPRAS-008) C03 Ver cardápio, na lista vazia aberta de outra seção, leva ao Cardápio`() {
        val s = screens(MenuWorld(FakeMenuPersona.EmptyFamily))
        s.shopping()
        s.click("Ver cardápio")
        assertEquals(listOf<MfpRoute>(MfpRoute.Menu), s.world.navigator.routes)
    }
}
