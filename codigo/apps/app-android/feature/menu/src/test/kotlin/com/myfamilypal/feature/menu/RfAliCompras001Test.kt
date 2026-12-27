package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.ShoppingItem
import com.myfamilypal.feature.menu.domain.ShoppingSnapshot
import com.myfamilypal.feature.menu.fake.FAKE_SHOPPING
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertIs
import kotlin.test.assertTrue

/** RF-ALI-COMPRAS-001: see the family's shopping list (prototype ListaDeCompras). */
class RfAliCompras001Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-COMPRAS-001) C01 Abrir a lista pelo Cardápio - o ícone do topo abre o que falta e 4 comprados recolhido`() {
        val s = screens()
        s.week()
        s.tap("Lista de compras")
        assertEquals(listOf<MfpRoute>(MfpRoute.ShoppingList), s.world.navigator.routes)
        s.shopping()
        assertTrue(s.toBuy().containsAll(listOf("Parmesão", "Peito de frango · 875 g")), "${s.toBuy()}")
        s.exists("4 comprados")
        assertEquals(emptyList(), s.bought())
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) C03 Lista vazia - explica de onde vêm os itens e oferece Adicionar item e Ver cardápio`() {
        val s = screens(MenuWorld(FakeMenuPersona.EmptyFamily))
        s.shopping()
        s.exists("Nada para comprar")
        s.exists("Aprove o cardápio da semana", substring = true)
        s.click("Ver cardápio")
        assertEquals(1, s.world.navigator.backs)
        s.click("Adicionar item")
        assertTrue(s.hasLabel("Novo item"))
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) C04 Dependente com conta usa a lista - vê o ícone no Cardápio e adiciona Maçã`() {
        val s = screens(MenuWorld(FakeMenuPersona.Dependent))
        s.week()
        assertTrue(s.hasLabel("Lista de compras"))
        s.shopping()
        s.click("Adicionar item")
        s.type("Novo item", "Maçã")
        s.submit("Novo item")
        assertEquals("Maçã", assertIs<ShoppingItem.Written>(s.world.state.shopping.toBuy.last()).text)
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) C05 Sem conexão - a lista guardada continua com o aviso da hora, e nada pode ser mudado`() {
        val s = screens()
        s.shopping()
        s.click("4 comprados")
        s.world.connectivity.set(false)
        s.idle()
        s.exists("Sem conexão, mostrando dados de 09:30. Conecte-se para mudar a lista.")
        assertEquals(9, s.toBuy().size)
        assertTrue(s.isDisabled("Parmesão"))
        assertTrue(s.isTextDisabled("Parmesão"))
        assertTrue(s.isTextDisabled("Limpar comprados"))
        s.absent("Adicionar item")
        assertFalse(s.hasLabel("Mover Parmesão"))
        // Back online: it is read again and can be changed.
        s.world.state.shopping = s.world.state.shopping.without("papel-toalha")
        s.world.connectivity.set(true)
        s.idle()
        assertEquals(8, s.toBuy().size)
        assertFalse(s.isDisabled("Parmesão"))
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) C05 Abrir o app já sem conexão mostra a lista guardada no aparelho`() {
        val world = MenuWorld()
        world.snapshots.stored = ShoppingSnapshot("familia-exemplo", FAKE_SHOPPING, SHOPPING_NOW)
        world.connectivity.set(false)
        val s = screens(world)
        s.shopping()
        assertEquals(9, s.toBuy().size)
        s.exists("Sem conexão, mostrando dados de 09:30.", substring = true)
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) quem entrou em outra família não vê a lista da anterior - mesmo com a leitura da nova falhando`() {
        val world = MenuWorld { real -> object : MenuGateway by real { override suspend fun getShoppingList(familyId: String) = MfpResult.Failure(MfpError.Network()) } }
        world.snapshots.stored = ShoppingSnapshot("outra-familia", FAKE_SHOPPING, SHOPPING_NOW)
        val s = screens(world)
        s.shopping()
        assertEquals(emptyList(), s.toBuy())
        assertNull(world.snapshots.stored)
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) quem saiu da família não vê mais a lista dela - quando só a alimentação já sabe`() {
        val world = MenuWorld { real -> object : MenuGateway by real { override suspend fun getShoppingList(familyId: String) = MfpResult.Failure(MfpError.Forbidden("not-a-family-member")) } }
        world.snapshots.stored = ShoppingSnapshot("familia-exemplo", FAKE_SHOPPING, SHOPPING_NOW)
        val s = screens(world)
        s.shopping()
        assertEquals(emptyList(), s.toBuy())
        assertNull(world.snapshots.stored)
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) quem saiu da família não vê mais a lista dela - a cópia do aparelho é apagada`() {
        val world = MenuWorld { real -> object : MenuGateway by real { override suspend fun getContext() = MfpResult.Success(null) } }
        world.snapshots.stored = ShoppingSnapshot("familia-exemplo", FAKE_SHOPPING, SHOPPING_NOW)
        val s = screens(world)
        s.shopping()
        assertEquals(emptyList(), s.toBuy())
        world.connectivity.set(false)
        s.shopping()
        assertEquals(emptyList(), s.toBuy())
        assertNull(world.snapshots.stored)
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) sem conexão e sem lista guardada - explica, e carrega quando a conexão volta`() {
        val s = screens()
        s.world.connectivity.set(false)
        s.shopping()
        assertEquals(emptyList(), s.toBuy())
        s.absent("Nada para comprar")
        s.world.connectivity.set(true)
        s.idle()
        assertEquals(9, s.toBuy().size)
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) primeiro uso - a lista que ainda não existe é preparada antes de aparecer`() {
        var prepared = 0
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun prepareShoppingList(familyId: String): MfpResult<Unit> {
                    prepared++
                    return real.prepareShoppingList(familyId)
                }
            }
        }
        world.state.shopping = FAKE_SHOPPING.copy(ready = false)
        val s = screens(world)
        s.shopping()
        assertEquals(9, s.toBuy().size)
        assertEquals(1, prepared)
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) a leitura que falha oferece Tentar de novo`() {
        val s = screens()
        s.world.state.failWith = MfpError.Server(500)
        s.shopping()
        s.world.state.failWith = null
        s.click("Tentar de novo")
        assertEquals(9, s.toBuy().size)
    }
}
