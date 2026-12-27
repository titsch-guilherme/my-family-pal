package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.ShoppingChange
import com.myfamilypal.feature.menu.domain.ShoppingItem
import com.myfamilypal.feature.menu.domain.ShoppingList
import kotlinx.coroutines.CompletableDeferred
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-ALI-COMPRAS-004: add, edit and remove an item (prototype ListaDeCompras, `adicionar`, `editar`, `removido`). */
class RfAliCompras004Test : MenuScreenTest() {
    /** The changes the service got, over the in-memory one. */
    private class Recorded(private val real: MenuGateway) : MenuGateway by real {
        val added = mutableListOf<String>()
        val changed = mutableListOf<Pair<String, ShoppingChange>>()
        val restored = mutableListOf<List<String>>()
        override suspend fun addShoppingItems(familyId: String, texts: List<String>) = real.addShoppingItems(familyId, texts).also { added += texts }
        override suspend fun updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange) =
            real.updateShoppingItem(familyId, itemId, change).also { changed += itemId to change }
        override suspend fun restoreShoppingItems(familyId: String, itemIds: List<String>) = real.restoreShoppingItems(familyId, itemIds).also { restored += itemIds }
    }

    private lateinit var sent: Recorded
    private fun recorded() = MenuWorld { real -> Recorded(real).also { sent = it } }

    @Test
    fun `(RF-ALI-COMPRAS-004) C01 Adicionar vários itens seguidos - entram no fim e o campo continua aberto e vazio`() {
        val s = screens(recorded())
        s.shopping()
        s.click("Adicionar item")
        s.type("Novo item", "Leite")
        s.submit("Novo item")
        assertTrue(s.hasLabel("Novo item"))
        s.type("Novo item", " Pão ")
        s.submit("Novo item")
        s.type("Novo item", "Sal")
        s.leaveField() // leaving the field saves too
        assertEquals(listOf("Leite", "Pão", "Sal"), s.toBuy().takeLast(3))
        assertEquals(listOf("Leite", "Pão", "Sal"), s.world.state.shopping.toBuy.takeLast(3).map { it.name })
        assertEquals(listOf("Leite", "Pão", "Sal"), sent.added)
        assertFalse(s.hasLabel("Novo item"))
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C02 Texto vazio - nada é adicionado e o campo fecha`() {
        val s = screens(recorded())
        s.shopping()
        s.click("Adicionar item")
        s.type("Novo item", "   ")
        s.submit("Novo item")
        s.exists("Adicionar item")
        assertFalse(s.hasLabel("Novo item"))
        assertEquals(emptyList(), sent.added)
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C03 Editar um item escrito - muda o texto no mesmo lugar`() {
        val s = screens(recorded())
        s.shopping()
        s.click("Parmesão")
        s.type("Item", "Parmesão 200 g")
        s.submit("Item")
        assertEquals("Parmesão 200 g", s.toBuy()[0])
        assertEquals(listOf<Pair<String, ShoppingChange>>("parmesao" to ShoppingChange.Text("Parmesão 200 g")), sent.changed)
    }

    /** The service holds the answer of the first item added until [answer] is complete; a failure refuses it. */
    private fun slowToAdd(answer: CompletableDeferred<MfpError?>) = MenuWorld { real ->
        val recorded = Recorded(real).also { sent = it }
        object : MenuGateway by recorded {
            override suspend fun addShoppingItems(familyId: String, texts: List<String>) =
                answer.await()?.let { MfpResult.Failure(it) } ?: recorded.addShoppingItems(familyId, texts)
        }
    }

    private fun MenuScreens.addAndOpen(name: String) {
        shopping()
        click("Adicionar item")
        type("Novo item", name)
        submit("Novo item")
        click(name)
        assertTrue(hasLabel("Item"))
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C03 Editar um item recém-adicionado, antes de o serviço responder - o campo abre e guarda o que foi escrito`() {
        val answer = CompletableDeferred<MfpError?>()
        val s = screens(slowToAdd(answer))
        s.addAndOpen("Leite")
        s.type("Item", "Leite integral")
        answer.complete(null)
        s.idle()
        assertEquals("Leite", s.world.state.shopping.toBuy.last().name)
        assertTrue(s.hasLabel("Item"))
        s.exists("Leite integral")
        s.submit("Item")
        val saved = s.world.state.shopping.toBuy.last()
        assertEquals("Leite integral", saved.name)
        assertEquals("Leite integral", s.toBuy().last())
        assertEquals(listOf<Pair<String, ShoppingChange>>(saved.itemId to ShoppingChange.Text("Leite integral")), sent.changed)
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C03 Salvar a edição antes de o serviço responder - o texto novo vai com o id do serviço`() {
        val answer = CompletableDeferred<MfpError?>()
        val s = screens(slowToAdd(answer))
        s.addAndOpen("Leite")
        s.type("Item", "Leite integral")
        s.submit("Item")
        assertEquals("Leite integral", s.toBuy().last())
        answer.complete(null)
        s.idle()
        val saved = s.world.state.shopping.toBuy.last()
        assertEquals("Leite integral", saved.name)
        assertEquals(listOf<Pair<String, ShoppingChange>>(saved.itemId to ShoppingChange.Text("Leite integral")), sent.changed)
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C03 O item novo recusado enquanto é editado some, e só a recusa dele é explicada`() {
        val answer = CompletableDeferred<MfpError?>()
        val s = screens(slowToAdd(answer))
        s.addAndOpen("Leite")
        s.type("Item", "Leite integral")
        answer.complete(MfpError.Validation(code = "shopping-list-full"))
        s.idle()
        assertFalse(s.hasLabel("Item"))
        assertFalse(s.toBuy().any { it.startsWith("Leite integral") })
        s.exists("A lista chegou a 300 itens.", substring = true)
        assertEquals(emptyList(), sent.changed)
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C04 Editar um item do cardápio - vira item escrito, e sem mudar o texto continua do cardápio`() {
        val s = screens(recorded())
        s.shopping()
        s.click("Peito de frango", substring = true)
        s.submit("Item")
        assertEquals("Peito de frango · 875 g", s.toBuy()[5])
        assertEquals(emptyList(), sent.changed)
        s.click("Peito de frango", substring = true)
        s.type("Item", "Sobrecoxa 1 kg")
        s.submit("Item")
        assertEquals("Sobrecoxa 1 kg", s.toBuy()[5])
        assertEquals(ShoppingItem.Written("peito-de-frango", "Sobrecoxa 1 kg"), s.world.state.shopping.toBuy[5])
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) apagar o texto de um item não muda nada`() {
        val s = screens(recorded())
        s.shopping()
        s.click("Parmesão")
        s.type("Item", " ")
        s.submit("Item")
        assertEquals("Parmesão", s.toBuy()[0])
        assertEquals(emptyList(), sent.changed)
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C05 Remover e desfazer - Desfazer devolve ao mesmo lugar`() {
        val s = screens(recorded())
        s.shopping()
        s.click("Parmesão")
        s.tap("Remover")
        s.exists("Parmesão removido.")
        assertFalse("Parmesão" in s.toBuy())
        s.click("Desfazer")
        assertEquals("Parmesão", s.toBuy()[0])
        assertEquals(listOf(listOf("parmesao")), sent.restored)
        assertEquals(emptyList(), sent.changed)
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C06 Lista no limite - o item não entra e o app pede para marcar ou remover algum`() {
        val world = recorded()
        world.state.shopping = ShoppingList(toBuy = List(300) { ShoppingItem.Written("i-$it", "Item $it") })
        val s = screens(world)
        s.shopping()
        s.click("Adicionar item")
        s.exists("A lista chegou a 300 itens. Marque ou remova algum para adicionar outro.")
        assertFalse(s.hasLabel("Novo item"))
        assertEquals(emptyList(), sent.added)
    }

    @Test
    fun `(RF-ALI-COMPRAS-004) C06 Lista no limite por outra pessoa - a recusa do serviço tira o item da tela e explica`() {
        val s = screens(
            MenuWorld { real ->
                object : MenuGateway by real {
                    override suspend fun addShoppingItems(familyId: String, texts: List<String>) = MfpResult.Failure(MfpError.Validation(code = "shopping-list-full"))
                }
            },
        )
        s.shopping()
        s.click("Adicionar item")
        s.type("Novo item", "Leite")
        s.submit("Novo item")
        s.exists("A lista chegou a 300 itens.", substring = true)
        assertFalse("Leite" in s.toBuy())
    }
}
