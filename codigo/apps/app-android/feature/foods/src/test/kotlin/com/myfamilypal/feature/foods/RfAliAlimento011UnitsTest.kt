package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Measure
import kotlin.test.AfterTest
import kotlin.test.Test
import kotlin.test.assertEquals

// RF-ALI-ALIMENTO-011 C02 Unidade imperial: the service keeps grams and millilitres, the screens show and take oz and
// fl oz (RN-ALI-ALIMENTO-011; one decimal, DEC-647). The nutrients keep their units and the values stay per 100 g or
// 100 mL. The same cases as the web's `rf-ali-alimento-011-unidades.test.tsx`.
class RfAliAlimento011UnitsTest : FoodsScreenTest() {
    @AfterTest fun international() = UnitsInUse.set(UnitChoice.International)

    private fun withJuice() {
        val juice = s.world.state.family[0].copy(
            foodId = "suco-integral",
            name = "Suco de laranja integral",
            liquid = true,
            per100 = Macros(45.0, 0.7, 10.0, 0.2),
            measures = listOf(Measure("medida-porcao", "serving", "porção", 200.0)),
            allergens = emptyList(),
            notForDiets = emptyList(),
        )
        s.world.state.family = s.world.state.family + juice
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a porção de 200 mL aparece como 6,8 fl oz`() {
        UnitsInUse.set(UnitChoice.Imperial)
        withJuice()
        s.detail("suco-integral")
        s.exists("6,8 fl oz", substring = true)
        // The values stay per 100 mL: the nutrients keep the unit of the label.
        s.exists("Informação nutricional (por 100 mL)")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - no sistema internacional a porção segue em mL`() {
        withJuice()
        s.detail("suco-integral")
        s.exists("200 mL", substring = true)
        s.absent("fl oz", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - o diário mostra os gramas em oz`() {
        UnitsInUse.set(UnitChoice.Imperial)
        s.diary()
        // 2 fatias de pão italiano são 100 g.
        s.exists("2 fatias · 3,5 oz")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a medida nova é digitada em oz e guardada em gramas`() {
        UnitsInUse.set(UnitChoice.Imperial)
        s.measures("alimento-granola-caseira")
        s.fill(compose, "Equivale a, oz", "1")
        s.fill(compose, "Nome", "punhado")
        s.click("Adicionar medida")
        val added = s.world.food("alimento-granola-caseira")!!.measures.last()
        assertEquals("punhado", added.name)
        // 1 oz are 28,35 g.
        assertEquals(28.35, added.baseAmount)
        s.exists("1 oz", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - os gramas guardados aparecem e voltam iguais`() {
        UnitsInUse.set(UnitChoice.Imperial)
        val f = com.myfamilypal.feature.foods.adapters.inbound.FoodsFormat
        assertEquals(6.8, f.shownFood(200.0, liquid = true))
        assertEquals(3.5, f.shownFood(100.0, liquid = false))
        assertEquals(141.75, f.storedQuantity(5.0, "gram"))
        assertEquals(2.0, f.storedQuantity(2.0, "medida-fatia"))
        UnitsInUse.set(UnitChoice.International)
        assertEquals(200.0, f.shownFood(200.0, liquid = true))
        assertEquals(5.0, f.storedQuantity(5.0, "gram"))
    }
}
