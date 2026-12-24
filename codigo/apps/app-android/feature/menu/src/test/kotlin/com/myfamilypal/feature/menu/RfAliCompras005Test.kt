package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.MenuGateway
import kotlinx.coroutines.CompletableDeferred
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse

/** RF-ALI-COMPRAS-005: check as bought and uncheck (prototype ListaDeCompras, `comprados`). */
class RfAliCompras005Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-COMPRAS-005) C01 Marcar um item - sai de a comprar e a contagem passa a 5 comprados`() {
        val s = screens()
        s.shopping()
        s.tap("Parmesão")
        s.exists("5 comprados")
        assertFalse("Parmesão" in s.toBuy())
        assertEquals("parmesao", s.world.state.shopping.checked[0].itemId)
    }

    @Test
    fun `(RF-ALI-COMPRAS-005) C02 Ver os comprados - do marcado por último ao mais antigo`() {
        val s = screens()
        s.shopping()
        s.click("4 comprados")
        assertEquals(listOf("Ovos", "Limão", "Extrato de baunilha", "Tortilha"), s.bought())
    }

    @Test
    fun `(RF-ALI-COMPRAS-005) C03 Desmarcar - volta ao fim de a comprar`() {
        val s = screens()
        s.shopping()
        s.click("4 comprados")
        s.tap("Limão")
        assertEquals("Limão", s.toBuy().last())
        s.exists("3 comprados")
    }

    @Test
    fun `(RF-ALI-COMPRAS-005) marcar o item que acabou de ser escrito usa o id que o serviço deu`() {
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
        s.tap("Leite") // before the service answers
        s.exists("5 comprados")
        answer.complete(Unit)
        s.idle()
        assertEquals("Leite", s.world.state.shopping.checked[0].name)
        s.exists("5 comprados")
    }

    @Test
    fun `(RF-ALI-COMPRAS-005) o item que outra pessoa já tirou - avisa e a lista volta a ser a do serviço`() {
        val s = screens(
            MenuWorld { real ->
                object : MenuGateway by real {
                    override suspend fun setShoppingItemsChecked(familyId: String, itemIds: List<String>, checked: Boolean) = MfpResult.Failure(MfpError.NotFound("shopping-item-not-found"))
                }
            },
        )
        s.shopping()
        s.tap("Parmesão")
        s.exists("Este item já saiu da lista.")
        s.exists("4 comprados")
    }
}
