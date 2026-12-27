package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.MenuGateway
import kotlinx.coroutines.CompletableDeferred
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-COMPRAS-006: change the order of the items (prototype ListaDeCompras, `arrastar` and `mover`). */
class RfAliCompras006Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-COMPRAS-006) C01 Arrastar um item - Cebola vai da terceira linha ao topo, sem abrir Mover`() {
        val s = screens()
        s.shopping()
        s.dragLines("Cebola", -2)
        assertEquals(listOf("Cebola · 2 grandes", "Parmesão", "Papel-toalha"), s.toBuy().take(3))
        s.absent("Mover para cima")
        assertEquals("cebola", s.world.state.shopping.toBuy[0].itemId)
    }

    @Test
    fun `(RF-ALI-COMPRAS-006) C01 Arrastar para baixo, e até o fim da lista`() {
        val s = screens()
        s.shopping()
        s.dragLines("Parmesão", 1)
        assertEquals(listOf("Papel-toalha", "Parmesão"), s.toBuy().take(2))
        s.dragLines("Parmesão", 50)
        assertEquals("Parmesão", s.toBuy().last())
        assertEquals("parmesao", s.world.state.shopping.toBuy.last().itemId)
    }

    @Test
    fun `(RF-ALI-COMPRAS-006) C02 Mover sem arrastar - Mover para cima leva Cebola ao segundo lugar`() {
        val s = screens()
        s.shopping()
        s.tap("Mover Cebola")
        s.click("Mover para cima")
        assertEquals(listOf("Parmesão", "Cebola · 2 grandes", "Papel-toalha"), s.toBuy().take(3))
        s.tap("Mover Cebola")
        s.click("Mover para baixo")
        assertEquals(listOf("Parmesão", "Papel-toalha", "Cebola · 2 grandes"), s.toBuy().take(3))
        assertEquals("cebola", s.world.state.shopping.toBuy[2].itemId)
    }

    @Test
    fun `(RF-ALI-COMPRAS-006) C02 Mover aberto antes de o serviço responder ao item novo ainda acha a linha`() {
        val answer = CompletableDeferred<Unit>()
        val s = screens(
            MenuWorld { real ->
                object : MenuGateway by real {
                    override suspend fun addShoppingItems(familyId: String, texts: List<String>): MfpResult<List<String>> {
                        answer.await()
                        return real.addShoppingItems(familyId, texts)
                    }
                }
            },
        )
        s.shopping()
        s.click("Adicionar item")
        s.type("Novo item", "Leite")
        s.leaveField()
        s.tap("Mover Leite")
        answer.complete(Unit)
        s.idle()
        s.click("Mover para cima")
        assertEquals(listOf("Leite", "Leite de coco"), s.world.state.shopping.toBuy.takeLast(2).map { it.name })
    }
}
