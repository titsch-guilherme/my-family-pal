package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.fake.FakeFood
import kotlin.test.Test
import kotlin.test.assertEquals

/**
 * Branded products of Open Food Facts (RF-ALI-ALIMENTO-020). C04 to C07 are of the service: the order of the search, the
 * code in both sources, the name in Portuguese and what stays out of the load.
 */
class RfAliAlimento020Test : FoodsScreenTest() {
    private val bar = "Honey oat granola bar"
    private val barId = "off-00078000000017"
    private val code = "0078000000017"
    private val source = "Fonte: Open Food Facts (ODbL)."

    private fun changeBar(change: (FakeFood) -> FakeFood) {
        s.world.state.extra = s.world.state.extra.map { if (it.foodId == barId) change(it) else it }
    }

    @Test
    fun `(RF-ALI-ALIMENTO-020) C01 Fonte do produto no detalhe`() {
        s.detail(barId)
        s.exists(bar)
        s.exists("Petiscos · catálogo base · Green Field · Código de barras $code")
        s.exists(source)
        s.exists("40 g", substring = true)
        s.exists("450 kcal")
        s.absent("USDA", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-020) C01 o código digitado leva a Quanto, com a fonte, também quando a equipe conferiu`() {
        changeBar { it.copy(verified = true) }
        s.openReader()
        s.click("Digitar o código")
        s.type("Código de barras", code)
        s.click("Buscar")
        s.exists("Petiscos · Green Field · Código de barras $code", substring = true)
        s.exists("Fonte: Open Food Facts (ODbL), conferido pela equipe.")
        s.exists("Alérgenos não informados")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-020) C01 o alimento do USDA continua com a fonte dele`() {
        s.detail("alimento-arroz-branco-cozido")
        s.exists("USDA FoodData Central", substring = true)
        s.absent("Open Food Facts", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-020) C02 A cópia da família mantém a fonte`() {
        s.detail(barId)
        s.click("Adicionar ao catálogo da família")
        val copy = s.world.state.family.single { it.name == bar }
        s.detail(copy.foodId)
        s.exists(source)
        s.exists("Green Field", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-020) C03 Alérgenos que a fonte não informa, mesmo quando ela conhece a dieta`() {
        changeBar { it.copy(notForDiets = listOf("vegan")) }
        s.detail(barId)
        s.exists("Alérgenos não informados")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-020) C03 a cópia não ganha selo de dieta que a embalagem não confirma`() {
        val branded = s.world.state.extra.single { it.foodId == barId }.copy(foodId = "wheat-bar", name = "Wheat bar", allergens = listOf("wheat"))
        s.world.state.family = s.world.state.family + branded + branded.copy(foodId = "own-bar", name = "Own bar", branded = false)
        s.detail("own-bar")
        s.exists("Vegano")
        s.detail("wheat-bar")
        s.exists("Contém trigo")
        assertEquals(0, s.count("Vegano"))
    }
}
