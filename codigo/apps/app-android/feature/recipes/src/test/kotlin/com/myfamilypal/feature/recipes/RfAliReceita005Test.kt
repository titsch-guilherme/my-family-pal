package com.myfamilypal.feature.recipes

import com.myfamilypal.feature.recipes.domain.RecipesGateway
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** RF-ALI-RECEITA-005: delete a recipe (prototype Receitas, states `acoes` and `excluir`). */
class RfAliReceita005Test : RecipesScreenTest() {
    /** The recipes whose detail was read, in order. */
    private val reads = mutableListOf<String>()

    override fun world() = RecipesWorld { service ->
        object : RecipesGateway by service {
            override suspend fun getRecipe(familyId: String, recipeId: String) = service.getRecipe(familyId, recipeId).also { reads += recipeId }
        }
    }

    /** The service would answer "not found" (ADR-0078), and the screen would show it while it leaves. */
    @Test
    fun `(RF-APP-DADOS-006) the detail of a deleted recipe is not read again`() {
        s.detail("receita-omelete-de-legumes")
        s.tap("Mais ações")
        s.click("Excluir")
        reads.clear()
        s.clickLast("Excluir")
        assertNull(s.world.recipe("receita-omelete-de-legumes"))
        s.idle(400)
        assertEquals(emptyList(), reads)
    }

    @Test
    fun `(RF-ALI-RECEITA-005) C01 Exclusão confirmada - a receita deixa o catálogo`() {
        s.detail("receita-omelete-de-legumes")
        s.tap("Mais ações")
        s.click("Excluir")
        s.exists("Excluir “Omelete de legumes”?")
        s.exists("Os cardápios já planejados não mudam, e os registros do diário guardam os valores.")
        s.clickLast("Excluir")
        assertNull(s.world.recipe("receita-omelete-de-legumes"))
        assertEquals(1, s.world.navigator.backs)
        assertEquals(com.myfamilypal.feature.recipes.adapters.inbound.RecipesNotice.Deleted, s.world.changes.take())
    }

    @Test
    fun `(RF-ALI-RECEITA-005) C02 Receita em cardápio vigente - o aviso de confirmação cita as semanas em que ela aparece`() {
        s.detail()
        s.tap("Mais ações")
        s.click("Excluir")
        s.exists("Esta receita está no cardápio de 7 a 13 de dezembro. Os cardápios já planejados não mudam, e os registros do diário guardam os valores.")
    }
}
