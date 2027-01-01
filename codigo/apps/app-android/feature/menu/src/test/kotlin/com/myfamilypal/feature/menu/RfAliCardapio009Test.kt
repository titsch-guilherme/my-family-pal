package com.myfamilypal.feature.menu

import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuFormat
import com.myfamilypal.feature.menu.domain.HandChanges
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.ServingChange
import com.myfamilypal.feature.menu.domain.Slot
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking

/** RF-ALI-CARDAPIO-009: warnings when the targets cannot be met (prototype Cardapio, `avisos`). */
class RfAliCardapio009Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-009) C01 Cobertura baixa - Meta de proteína de Marina não atendida e sugere receitas ou a meta`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.exists("Meta de proteína de Marina não atendida")
        s.exists("A meta de proteína de Marina ficou em 82% em Terça, 15. Mais 2 dias com meta fora da faixa. Cadastre mais receitas ou ajuste a meta.")
        s.click("Ver meta da Marina")
        assertEquals(MfpRoute.MacroTargets("marina"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C02 Ninguém tem meta - avisa que não há cobertura e leva a Metas diárias de macros`() {
        val w = MenuWorld().withDraft()
        w.state.menus = w.state.menus + (NEXT_WEEK to w.menu(NEXT_WEEK)!!.copy(coverage = emptyList(), warnings = listOf("no-targets")))
        val s = screens(w)
        s.week(NEXT_WEEK)
        s.exists("Ninguém da família tem meta")
        s.exists("O cardápio usa 1 porção para cada um e não há cobertura a calcular.")
        s.click("Metas diárias de macros")
        assertEquals(MfpRoute.MacroTargets("guilherme"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C03 Poucas receitas - repete receitas acima do limite de variedade e avisa`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.click("Mais 2 avisos")
        s.exists("Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana.")
        assertTrue(s.world.menu(NEXT_WEEK)!!.meals.count { it.recipeId == "receita-salada-de-grao-de-bico" } > 2)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C04 Vários avisos viram um`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.exists(PROTEIN)
        s.absent(FEW)
        s.click("Mais 2 avisos")
        s.exists(FEW)
        s.click("Mostrar menos")
        s.absent(FEW)
        s.exists("Mais 2 avisos")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C04 a ordem é a da RN-ALI-CARDAPIO-015`() {
        val res = ApplicationProvider.getApplicationContext<android.content.Context>().resources
        val members = listOf(Member("g", "Guilherme", dependent = false), Member("m", "Marina", dependent = false))
        val codes = listOf(
            "repeated-recipes", "restrictions:diet:vegetarian", "coverage:m:2026-12-15:protein:80", "coverage:m:2026-12-14:fat:70",
            "coverage:g:2026-12-14:kcal:80", "coverage:m:2026-12-16:fat:75", "no-recipes:dinner", "no-targets", "unknown",
        )
        val views = MenuFormat.warningViews(res, codes, members, "g")
        assertEquals(listOf("no-targets", "no-recipes:dinner", "coverage:g:kcal", "coverage:m:fat", "coverage:m:protein", "restrictions", "repeated"), views.map { it.key })
        assertEquals(listOf("coverage:m:2026-12-14:fat:70", "coverage:m:2026-12-16:fat:75"), views.first { it.key == "coverage:m:fat" }.codes)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C04 o aviso sobre quem saiu da família não aparece (DIV-2121)`() {
        val res = ApplicationProvider.getApplicationContext<android.content.Context>().resources
        val members = listOf(Member("g", "Guilherme", dependent = false))
        val codes = listOf("targets-changed:m", "coverage:m:2026-12-14:fat:70", "targets-changed:g", "coverage:g:2026-12-14:kcal:80", "repeated-recipes")
        assertEquals(listOf("targets-changed:g", "coverage:g:kcal", "repeated"), MenuFormat.warningViews(res, codes, members, "g").map { it.key })
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C05 Dispensar um aviso`() {
        val w = MenuWorld().withDraft()
        val s = screens(w)
        s.week(NEXT_WEEK)
        s.tap("Fechar aviso")
        s.absent(PROTEIN)
        s.exists("Mais 1 aviso")
        val closed = w.state.dismissedWarnings.getValue(NEXT_WEEK)
        assertEquals(setOf("guilherme"), closed.keys)
        assertEquals(w.menu(NEXT_WEEK)!!.warnings.filter { it.startsWith("coverage:marina:") }.toSet(), closed.getValue("guilherme"))
        // Opened again, the closed one is still gone; the last ones leave the plain banner and then nothing.
        s.week(NEXT_WEEK)
        s.absent(PROTEIN)
        s.tap("Fechar aviso")
        s.absent("Mais 1 aviso")
        s.tap("Fechar aviso")
        assertFalse(s.hasLabel("Fechar aviso"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C05 se o serviço recusa, o aviso volta com o erro`() {
        val s = screens(
            MenuWorld { real ->
                object : MenuGateway by real {
                    override suspend fun dismissWarnings(familyId: String, menuId: String, warnings: List<String>) = MfpResult.Failure(MfpError.NotFound("menu-not-found"))
                }
            }.withDraft(),
        )
        s.week(NEXT_WEEK)
        s.tap("Fechar aviso")
        s.exists(PROTEIN)
        s.exists("Mais 2 avisos")
        s.exists("Esta refeição não está mais no cardápio.")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C05 o erro da recusa não vai para outra semana`() {
        val s = screens(
            MenuWorld { real ->
                object : MenuGateway by real {
                    override suspend fun dismissWarnings(familyId: String, menuId: String, warnings: List<String>) = MfpResult.Failure(MfpError.NotFound("menu-not-found"))
                }
            }.withDraft(),
        )
        s.week(NEXT_WEEK)
        s.tap("Fechar aviso")
        s.exists("Esta refeição não está mais no cardápio.")
        s.tap("Semana anterior")
        s.absent("Esta refeição não está mais no cardápio.")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C05 salvo no serviço, o aviso não volta se a semana não puder ser lida de novo`() {
        var offline = false
        val s = screens(
            MenuWorld { real ->
                object : MenuGateway by real {
                    override suspend fun dismissWarnings(familyId: String, menuId: String, warnings: List<String>) =
                        real.dismissWarnings(familyId, menuId, warnings).also { offline = true }

                    override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate) =
                        if (offline) MfpResult.Failure(MfpError.Network()) else real.getWeeklyMenu(familyId, weekStart)
                }
            }.withDraft(),
        )
        s.week(NEXT_WEEK)
        s.tap("Fechar aviso")
        s.absent(PROTEIN)
        s.exists("Mais 1 aviso")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-009) C06 O aviso dispensado volta quando o cardápio muda`() {
        val w = MenuWorld().withDraft()
        val s = screens(w)
        s.week(NEXT_WEEK)
        s.tap("Fechar aviso")
        s.absent(PROTEIN)
        runBlocking {
            w.gateway.updateMeal("familia-exemplo", w.menu(NEXT_WEEK)!!.menuId, MealChange(Slot(LocalDate.of(2026, 12, 16), Meal.Dinner), byHand = HandChanges(servings = listOf(ServingChange("marina", 1.5)))))
        }
        s.week(NEXT_WEEK)
        s.exists(PROTEIN)
    }

    private companion object {
        const val PROTEIN = "Meta de proteína de Marina não atendida"
        const val FEW = "Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana."
    }
}
