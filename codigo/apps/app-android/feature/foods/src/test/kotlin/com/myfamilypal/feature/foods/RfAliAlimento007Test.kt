package com.myfamilypal.feature.foods

import androidx.compose.ui.test.hasContentDescription
import com.myfamilypal.feature.foods.adapters.inbound.FoodsNotice
import com.myfamilypal.feature.foods.domain.FoodsGateway
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class RfAliAlimento007Test : FoodsScreenTest() {
    /** The foods whose detail was read, in order. */
    private val reads = mutableListOf<String>()

    override fun world() = FoodsWorld { service ->
        object : FoodsGateway by service {
            override suspend fun getFood(familyId: String, foodId: String) = service.getFood(familyId, foodId).also { reads += foodId }
        }
    }

    private fun askDelete(id: String) {
        s.detail(id)
        compose.onNode(hasContentDescription("Mais ações")).performClickAndIdle(s)
        s.click("Excluir")
        s.exists("Ele sai da busca da família", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-007) C01 Exclusão de alimento sem uso`() {
        askDelete("alimento-granola-caseira")
        s.exists("Excluir “Granola caseira”?")
        compose.onAllNodes(androidx.compose.ui.test.hasText("Excluir") and androidx.compose.ui.test.hasClickAction())[0].performClickAndIdle(s)
        assertNull(s.world.food("alimento-granola-caseira"))
        assertEquals(FoodsNotice.Deleted, s.world.changes.notice.value)
    }

    /** The service would answer "not found" (ADR-0078), and the screen would show it while it leaves. */
    @Test
    fun `(RF-APP-DADOS-006) the detail of a deleted food is not read again`() {
        askDelete("alimento-granola-caseira")
        reads.clear()
        compose.onAllNodes(androidx.compose.ui.test.hasText("Excluir") and androidx.compose.ui.test.hasClickAction())[0].performClickAndIdle(s)
        assertNull(s.world.food("alimento-granola-caseira"))
        s.idle(400)
        assertEquals(emptyList(), reads)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-007) C02 Alimento em uso`() {
        askDelete("alimento-pao-de-queijo-da-vo")
        compose.onAllNodes(androidx.compose.ui.test.hasText("Excluir") and androidx.compose.ui.test.hasClickAction())[0].performClickAndIdle(s)
        s.exists("Este alimento está nas receitas “Café colonial de domingo”. Tire-o delas antes de excluir.")
        assertEquals("Pão de queijo da vó", s.world.food("alimento-pao-de-queijo-da-vo")?.name)
    }
}
