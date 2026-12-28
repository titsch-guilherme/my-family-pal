package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-002: generate the week's menu (prototype Cardapio, states `gerar`, `gerando` and `rascunho`). */
class RfAliCardapio002Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-002) C01 Geração - cria o cardápio em Rascunho com receitas da família e mostra a cobertura`() {
        val s = screens()
        s.week(NEXT_WEEK)
        s.click("Gerar cardápio")
        s.exists("Gerar cardápio · 14 a 20 dez")
        s.generate()
        s.exists("14 a 20 de dezembro · rascunho")
        val menu = s.world.menu(NEXT_WEEK)!!
        assertEquals(MenuStatus.Draft, menu.status)
        val recipes = s.world.state.recipes.associateBy { it.recipeId }
        assertTrue(menu.meals.all { m -> recipes[m.recipeId]?.meals?.contains(m.meal) == true })
        s.exists("Rascunho. Ajuste o que quiser", substring = true)
        assertTrue(s.hasLabel("Segunda, 14"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-002) C01 Geração - o cardápio que demora a aparecer na leitura entra sozinho na tela (DIV-1176)`() {
        val s = screens(MenuWorld(service = ::LateReads))
        s.week(NEXT_WEEK)
        s.click("Gerar cardápio")
        s.click("Gerar")
        s.absent("Ver agora")
        s.idle(ms = 1_500)
        s.click("Ver agora")
        s.exists("14 a 20 de dezembro · rascunho")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-002) C02 Sem permissão - o dependente não vê Gerar cardápio nem o ajuste das refeições`() {
        val s = screens(MenuWorld(FakeMenuPersona.Dependent))
        s.week(NEXT_WEEK)
        s.exists("Ainda não há cardápio para esta semana")
        s.absent("Gerar cardápio")
        s.tap("Semana anterior")
        s.exists("Pão com ovos mexidos")
        assertFalse(s.hasLabel("Ajustar ", substring = true))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-002) C03 Sem receitas - explica que é preciso cadastrar receitas e leva a Nova receita`() {
        val s = screens(MenuWorld(FakeMenuPersona.EmptyFamily))
        s.week()
        s.click("Gerar cardápio")
        s.click("Gerar")
        s.exists("É preciso cadastrar receitas")
        s.click("Nova receita")
        assertEquals(MfpRoute.RecipeCreate, s.world.navigator.routes.last())
    }
}

/** The service as in the cloud: the read right after generating still says the week is empty. */
private class LateReads(private val real: MenuGateway) : MenuGateway by real {
    private var late = false

    override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>?) =
        real.generateMenu(familyId, weekStart, replaceExisting, includeLateSnack, choices).also { late = true }

    override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate): MfpResult<WeeklyMenu?> =
        if (late) MfpResult.Success(null).also { late = false } else real.getWeeklyMenu(familyId, weekStart)
}
