package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.DiaryRules
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.fake.DIARY_TODAY
import com.myfamilypal.feature.foods.adapters.inbound.DiaryRoute
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.adapters.inbound.DiaryFormat
import com.myfamilypal.feature.foods.adapters.inbound.FoodsFormat
import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario006Test : FoodsScreenTest() {
    private fun planned(member: String) = s.world.state.diary.entries.filter { it.memberId == member && it.entry.kind == EntryKind.Planned && it.entry.name == "Omelete de legumes" }

    @Test
    fun `(RF-ALI-DIARIO-006) C01 Comi o planejado - o jantar ganha a receita com a porção do cardápio e a marca do cardápio`() {
        s.diary()
        s.exists("Omelete de legumes", substring = true)
        s.exists("1,25 porção", substring = true)
        s.click("Comi o planejado")
        s.exists("Registrar jantar")
        s.exists("Do cardápio · 513 kcal")
        assertEquals("1,25", s.valueOf("Quantidade"))
        s.click("Registrar tudo")
        s.exists("Jantar registrado: Omelete de legumes, 1,25 porção.")
        s.absent("Comi o planejado")
        s.exists("1,25 porção · do cardápio")
        assertEquals(1, planned("guilherme").size)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C02 Comi diferente - só a omelete, com 1 porção e a marca do cardápio`() {
        val dinner = s.world.state.diary.planned.getValue("guilherme").getValue(DIARY_TODAY).single()
        val salad = PlannedMeal(Meal.Dinner, "receita-salada-de-grao-de-bico", "Salada de grão-de-bico", 1.0, 350.0)
        s.world.state.diary.planned["guilherme"] = mapOf(DIARY_TODAY to listOf(dinner, salad))
        s.diary()
        s.click("Comi o planejado")
        s.click("Salada de grão-de-bico")
        s.type("Quantidade", "1")
        s.click("Registrar tudo")
        val entry = planned("guilherme").single().entry
        assertEquals(1.0, entry.quantity)
        assertEquals(410.0, entry.values.kcal)
        assertEquals(0, s.world.state.diary.entries.count { it.entry.name == "Salada de grão-de-bico" })
        s.exists("1 porção · do cardápio")
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C02 Comi diferente - fora de 0,25 a 3 porções não registra`() {
        s.diary()
        s.click("Comi o planejado")
        s.type("Quantidade", "1,3")
        s.click("Registrar tudo")
        s.exists("Informe de 0,25 a 3 porções, de 0,25 em 0,25.")
        assertEquals(0, planned("guilherme").size)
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
        assertEquals("1", s.valueOf("Quantidade"))
        s.click("Registrar tudo")
        s.exists("Jantar registrado: Omelete de legumes, 1 porção.")
        assertEquals(1.0, planned("lia").single().entry.quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C05 Trocar um item - a quantidade mantém as calorias e dá para mudar`() {
        s.diary()
        s.click("Comi o planejado")
        s.tap("Trocar Omelete de legumes")
        s.type("Buscar alimento ou receita", "arroz")
        s.click("Arroz branco cozido")
        s.exists("No lugar de Omelete de legumes · 518 kcal")
        s.exists("Quantidade sugerida para manter as calorias. Você pode mudar.")
        assertEquals("4,5", s.valueOf("Quantidade"))
        s.type("Quantidade", "3")
        s.click("Registrar tudo")
        s.exists("Jantar registrado: Arroz branco cozido, 3 escumadeiras", substring = true)
        val entry = s.world.state.diary.entries.last().entry
        assertEquals("alimento-arroz-branco-cozido", entry.sourceId)
        assertEquals(3.0, entry.quantity)
        assertEquals(345.6, entry.values.kcal, 0.01)
        s.absent("Comi o planejado")
    }

    @Test
    fun `(RN-ALI-DIARIO-020) a quantidade sugerida é a mais próxima das calorias, de um passo no mínimo`() {
        assertEquals(3.0, DiaryRules.swapQuantity(350.0, 115.0, DiaryRules.quantityStep("escumadeira"), 1.0))
        assertEquals(270.0, DiaryRules.swapQuantity(350.0, 1.3, DiaryRules.quantityStep("gram"), 100.0))
        assertEquals(0.25, DiaryRules.swapQuantity(5.0, 115.0, 0.25, 1.0))
        assertEquals(100.0, DiaryRules.swapQuantity(0.0, 1.3, 5.0, 100.0))
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C05 Trocar um item - uma sugestão acima do limite pede outra quantidade`() {
        val before = s.world.state.diary.entries.size
        s.diary()
        s.click("Comi o planejado")
        s.tap("Trocar Omelete de legumes")
        s.type("Buscar alimento ou receita", "Café coado")
        s.clickLast("Café coado")
        s.click("Medida")
        s.clickLast("mililitros")
        assertTrue(s.valueOf("Quantidade").toDouble() > 9_999, s.valueOf("Quantidade"))
        s.click("Registrar tudo")
        s.exists("Informe uma quantidade maior que 0.")
        assertEquals(before, s.world.state.diary.entries.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C05 Trocar um item - acima de mil gramas a sugestão registra a quantidade inteira`() {
        val dinner = s.world.state.diary.planned.getValue("guilherme").getValue(DIARY_TODAY).single()
        s.world.state.diary.planned["guilherme"] = mapOf(DIARY_TODAY to listOf(dinner.copy(portion = 3.0, kcal = 4000.0, ingredients = null)))
        s.diary()
        s.click("Comi o planejado")
        s.tap("Trocar Omelete de legumes")
        s.type("Buscar alimento ou receita", "arroz")
        s.click("Arroz branco cozido")
        s.click("Medida")
        s.clickLast("gramas")
        // Without the thousands separator, which the field would read back as a decimal.
        val suggested = s.valueOf("Quantidade")
        assertTrue(suggested.toDouble() > 1_000, suggested)
        s.click("Registrar tudo")
        assertEquals(suggested.toDouble(), s.world.state.diary.entries.last().entry.quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-006) C06 Refeição que já tem registro - mesmo fora do cardápio, não oferece Comi o planejado`() {
        val diary = s.world.state.diary
        diary.beforeLunch()
        diary.entries = diary.entries + diary.entries.first().let { it.copy(entry = it.entry.copy(entryId = "registro-do-almoco", meal = Meal.Lunch, fromMenu = false)) }
        s.diary()
        // Only the dinner, which has nothing logged, still offers it.
        assertEquals(1, s.count("Comi o planejado"))
        // The only entry of the lunch leaves, and it is back.
        s.clickLast("Pão italiano")
        s.click("Remover")
        assertEquals(2, s.count("Comi o planejado"))
    }

    @Test
    fun `(RF-ALI-DIARIO-008) a quantidade no campo não leva separador de milhar`() {
        for (language in listOf("pt-BR", "en-US")) {
            val before = Locale.getDefault()
            try {
                Locale.setDefault(Locale.forLanguageTag(language))
                for (q in listOf(1_250.0, 9_999.0, 1.25, 0.5, 100.0)) assertEquals(q, DiaryFormat.parseQuantity(FoodsFormat.fieldQuantity(q)), "$language $q")
            } finally {
                Locale.setDefault(before)
            }
        }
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
