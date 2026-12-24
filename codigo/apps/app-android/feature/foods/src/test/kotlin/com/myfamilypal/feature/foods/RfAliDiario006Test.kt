package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.adapters.inbound.PlannedSwap
import com.myfamilypal.feature.foods.domain.EntryKind
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

// "Comi o planejado" opens "Registrar jantar" with each planned item checked (DEC-526, RN-ALI-DIARIO-007, -020).
class RfAliDiario006Test : FoodsScreenTest() {
    private fun fromMenu(member: String) = s.world.state.diary.entries.filter { it.memberId == member && it.entry.fromMenu }
    private fun planned(member: String) = fromMenu(member).filter { it.entry.kind == EntryKind.Planned && it.entry.name == "Omelete de legumes" }

    private fun openSheet() {
        s.click("Comi o planejado")
        s.exists("Registrar jantar")
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C01 Comi o planejado - o jantar ganha a receita com a porção do cardápio e a marca do cardápio`() {
        s.diary()
        s.exists("Omelete de legumes", substring = true)
        s.exists("1,25 porções", substring = true)
        openSheet()
        // Each item of the planned meal, checked, with the member's portion.
        s.exists("Do cardápio · 513 kcal")
        s.exists("1,25")
        s.click("Registrar tudo")
        s.exists("Jantar registrado: Omelete de legumes, 1,25 porções.")
        s.absent("Comi o planejado")
        s.exists("1,25 porções · do cardápio")
        assertEquals(1, planned("guilherme").size)
        assertEquals(1.25, planned("guilherme").single().entry.quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C02 Comi diferente - mudar a porção para 1 na folha registra 1 porção do cardápio`() {
        s.diary()
        openSheet()
        s.fill(compose, "Quantidade", "1")
        s.exists("Do cardápio · 410 kcal")
        s.click("Registrar tudo")
        s.exists("Jantar registrado: Omelete de legumes, 1 porção.")
        val entry = planned("guilherme").single().entry
        assertEquals(1.0, entry.quantity)
        assertEquals(410.0, entry.values.kcal)
        s.exists("1 porção · do cardápio")
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C02 Comi diferente - desmarcar o único item não registra nada e a porção fora da regra é recusada`() {
        s.diary()
        openSheet()
        s.clickLast("Omelete de legumes")
        s.click("Registrar tudo")
        assertEquals(0, fromMenu("guilherme").size)
        s.clickLast("Omelete de legumes")
        s.fill(compose, "Quantidade", "1,1")
        s.click("Registrar tudo")
        s.exists("Informe de 0,25 a 3 porções, de 0,25 em 0,25.")
        assertEquals(0, fromMenu("guilherme").size)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C03 Sem cardápio para a refeição - o almoço não mostra Comi o planejado`() {
        s.diary()
        // Only the dinner has a menu meal not logged yet (the lunch was logged from the menu).
        assertEquals(1, s.count("Comi o planejado"))
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C04 Membro sem meta - o registro usa 1 porção`() {
        s.diary(member = "lia")
        openSheet()
        s.click("Registrar tudo")
        s.exists("Jantar registrado: Omelete de legumes, 1 porção.")
        assertEquals(1.0, planned("lia").single().entry.quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C05 Trocar um item - a quantidade sugerida mantém as calorias (RN-ALI-DIARIO-020)`() {
        // The scenario's numbers: the salad's 350 kcal in rice at 115 kcal per escumadeira -> 3 escumadeiras.
        assertEquals(3.0, PlannedSwap.quantity(350.0, 115.0, PlannedSwap.step("medida-escumadeira"), 1.0))
        // Grams and milliliters go in steps of 5; servings and units in steps of 0.25.
        assertEquals(275.0, PlannedSwap.quantity(350.0, 1.28, PlannedSwap.step("gram"), 100.0))
        assertEquals(1.25, PlannedSwap.quantity(512.5, 410.0, PlannedSwap.step("serving"), 1.0))
        // Never below one step; without calories, the new item's default quantity.
        assertEquals(0.25, PlannedSwap.quantity(10.0, 410.0, 0.25, 1.0))
        assertEquals(1.0, PlannedSwap.quantity(0.0, 115.0, 0.25, 1.0))
        assertEquals(100.0, PlannedSwap.quantity(350.0, 0.0, 5.0, 100.0))
        assertTrue(PlannedSwap.validServings(2.75))
        assertTrue(!PlannedSwap.validServings(3.25) && !PlannedSwap.validServings(1.1) && !PlannedSwap.validServings(0.0))
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C05 Trocar um item - o arroz entra no lugar da omelete com 4,5 escumadeiras e a marca do cardápio`() {
        s.diary()
        openSheet()
        s.tap("Trocar Omelete de legumes")
        s.exists("Trocar Omelete de legumes")
        s.fill(compose, "Buscar alimento ou receita", "arroz")
        s.idle(400)
        s.click("Arroz branco cozido")
        s.exists("No lugar de Omelete de legumes · 518 kcal")
        s.exists("4,5")
        s.exists("Quantidade sugerida para manter as calorias. Você pode mudar.")
        s.fill(compose, "Quantidade", "4")
        s.click("Registrar tudo")
        s.exists("Jantar registrado: Arroz branco cozido, 4 escumadeira", substring = true)
        val entry = fromMenu("guilherme").single { it.entry.name == "Arroz branco cozido" }.entry
        assertEquals(EntryKind.Food, entry.kind)
        assertEquals(4.0, entry.quantity)
        assertEquals("medida-escumadeira", entry.measureId)
        // Logged from the menu: the dinner no longer offers "Comi o planejado" and the item says "do cardápio".
        s.absent("Comi o planejado")
        s.exists("do cardápio", substring = true)
    }
}
