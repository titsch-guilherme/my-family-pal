package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.adapters.inbound.DiaryRoute
import com.myfamilypal.feature.foods.domain.EntryKind
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliDiario006Test : FoodsScreenTest() {
    private fun planned(member: String) = s.world.state.diary.entries.filter { it.memberId == member && it.entry.kind == EntryKind.Planned && it.entry.name == "Omelete de legumes" }

    @Test
    fun `(RF-ALI-DIARIO-006) C01 Comi o planejado - o jantar ganha a receita com a porção do cardápio e a marca do cardápio`() {
        s.diary()
        s.exists("Omelete de legumes", substring = true)
        s.exists("1,25 porção", substring = true)
        s.click("Comi o planejado")
        s.exists("Jantar registrado: Omelete de legumes, 1,25 porção.")
        s.absent("Comi o planejado")
        s.exists("1,25 porção · do cardápio")
        assertEquals(1, planned("guilherme").size)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C02 Comi diferente - mudar a porção para 1 mantém a marca do cardápio`() {
        s.diary()
        s.click("Comi o planejado")
        s.click("Omelete de legumes")
        s.click("Alterar quantidade, medida ou refeição")
        s.fill(compose, "Quantidade", "1")
        s.click("Salvar")
        val entry = planned("guilherme").single().entry
        assertEquals(1.0, entry.quantity)
        assertEquals(410.0, entry.values.kcal)
        s.exists("1 porção · do cardápio")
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
        s.click("Comi o planejado")
        s.exists("Jantar registrado: Omelete de legumes, 1 porção.")
        assertEquals(1.0, planned("lia").single().entry.quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C01 Comi o planejado - voltar ao diário mostra o cardápio aprovado depois da primeira leitura (DIV-1179)`() {
        val approved = s.world.state.diary.planned.toMap()
        s.world.state.diary.planned.clear()
        val vm = s.diary()
        s.absent("Comi o planejado")
        s.world.state.diary.planned.putAll(approved)
        s.show { DiaryRoute(null, null, vm) }
        s.idle(1_000)
        s.exists("Comi o planejado")
    }
}
