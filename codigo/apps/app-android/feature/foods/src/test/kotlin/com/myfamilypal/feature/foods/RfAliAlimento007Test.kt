package com.myfamilypal.feature.foods

import androidx.compose.ui.test.hasContentDescription
import com.myfamilypal.feature.foods.adapters.inbound.FoodsNotice
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class RfAliAlimento007Test : FoodsScreenTest() {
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

    @Test
    fun `(RF-ALI-ALIMENTO-007) C02 Alimento em uso`() {
        askDelete("alimento-pao-de-queijo-da-vo")
        compose.onAllNodes(androidx.compose.ui.test.hasText("Excluir") and androidx.compose.ui.test.hasClickAction())[0].performClickAndIdle(s)
        s.exists("Este alimento está nas receitas “Café colonial de domingo”. Tire-o delas antes de excluir.")
        assertEquals("Pão de queijo da vó", s.world.food("alimento-pao-de-queijo-da-vo")?.name)
    }
}
