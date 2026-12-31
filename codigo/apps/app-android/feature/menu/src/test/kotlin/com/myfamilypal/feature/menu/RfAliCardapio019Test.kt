package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.map
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse

/** RF-ALI-CARDAPIO-019: clear a day (prototype Cardapio, `maisAcoes`, `limparDia` and `diaLimpo`). C04 and C05 are of the service. */
class RfAliCardapio019Test : MenuScreenTest() {
    private fun MenuScreens.askToClear() {
        tap("Mais ações")
        exists("Tira as 4 refeições do dia")
        click("Limpar sábado, 12")
        exists("Limpar sábado, 12?")
        exists("As 4 refeições desse dia saem do cardápio da família. O que já está no diário continua lá.")
    }

    private fun MenuScreens.clear() {
        askToClear()
        click("Limpar o dia")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019) C01 Limpar o dia - confirma, o dia fica sem refeições e o cardápio continua aprovado`() {
        val s = screens()
        s.week()
        val before = s.world.menu(WEEK)!!
        s.clear()
        s.exists("Sábado, 12 ficou sem refeições.")
        val now = s.world.menu(WEEK)!!
        assertEquals(before.meals.filter { it.date != FAKE_MENU_TODAY }, now.meals)
        assertEquals(MenuStatus.Approved, now.status)
        s.exists("7 a 13 de dezembro · aprovado")
        assertEquals(4, s.count("Sem refeição"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019) C02 Cancelar - nada muda`() {
        val s = screens()
        s.week()
        val before = s.world.menu(WEEK)
        s.askToClear()
        s.click("Cancelar")
        s.absent("Limpar sábado, 12?")
        assertEquals(before, s.world.menu(WEEK))
        s.absent("Sem refeição")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019) C03 Escolher de novo depois de limpar - Escolher abre a refeição daquele dia`() {
        val s = screens()
        s.week()
        s.clear()
        s.tap("Escolher jantar")
        assertEquals(listOf<MfpRoute>(MfpRoute.MenuMeal("2026-12-12", "dinner")), s.world.navigator.routes)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019) C03 a receita escolhida entra na refeição, e só nela`() {
        val s = screens()
        s.world.clearSaturday()
        s.meal(FAKE_MENU_TODAY, Meal.Dinner)
        s.exists("Escolher a receita")
        s.exists("Sábado, 12 · Jantar")
        s.click("Omelete de legumes")
        assertEquals(listOf(Meal.Dinner to "Omelete de legumes"), s.world.menu(WEEK)!!.meals.filter { it.date == FAKE_MENU_TODAY }.map { it.meal to it.recipeName })
        assertEquals(1, s.world.navigator.backs)
        s.week()
        s.exists("Refeição salva.")
        assertEquals(3, s.count("Sem refeição"))
        assertFalse(s.hasLabel("Escolher jantar"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019) C03 fechar a lista deixa a refeição vazia, com Escolher a receita para abrir de novo`() {
        val s = screens()
        s.world.clearSaturday()
        s.meal(FAKE_MENU_TODAY, Meal.Dinner)
        s.tap("Fechar")
        s.exists("Sem refeição")
        s.absent("Omelete de legumes")
        s.click("Escolher a receita")
        s.exists("Omelete de legumes")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019, RF-ALI-RESTRICAO-004) C03 sem a lista de membros, a refeição vazia recebe a receita, e a restrição é perguntada (DIV-2583)`() {
        val s = screens(MenuWorld { real ->
            object : MenuGateway by real {
                // As the gateway answers when only the read of the list fails.
                override suspend fun getContext() = real.getContext().map { it?.copy(members = emptyList()) }
            }
        })
        s.world.clearSaturday()
        s.meal(FAKE_MENU_TODAY, Meal.Dinner)
        s.click("Frango ao curry com arroz")
        // Nobody's restrictions were read: what the list of dishes says is asked first, without a name.
        s.exists("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Leite.", substring = true)
        assertEquals(0, s.world.navigator.backs)
        s.click("Usar mesmo assim")
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019) C06 Dia já vazio - a ação não aparece`() {
        val s = screens()
        s.week()
        s.clear()
        s.tap("Mais ações")
        s.absent("Limpar sábado, 12")
        s.exists("Descartar o cardápio")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019) C07 Sem permissão ou semana passada - a ação não é oferecida`() {
        val dependent = screens(MenuWorld(FakeMenuPersona.Dependent))
        dependent.week()
        dependent.exists("7 a 13 de dezembro · aprovado")
        assertFalse(dependent.hasLabel("Mais ações"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-019) C07 semana passada - só consulta`() {
        val s = screens()
        s.week(LocalDate.of(2026, 11, 30))
        s.exists("30 de novembro a 6 de dezembro", substring = true)
        assertFalse(s.hasLabel("Mais ações"))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-024) quem não edita vê só que o dia não tem refeições`() {
        val s = screens(MenuWorld(FakeMenuPersona.Dependent))
        s.world.state.menus = s.world.state.menus.mapValues { (_, m) -> m.copy(meals = m.meals.filter { it.date != FAKE_MENU_TODAY }) }
        s.week()
        s.absent("Sem refeição")
        assertFalse(s.hasLabel("Escolher jantar"))
        s.exists("Sem refeições planejadas neste dia.")
    }

    private fun MenuWorld.clearSaturday() {
        state.menus = state.menus.mapValues { (_, m) -> m.copy(meals = m.meals.filter { it.date != FAKE_MENU_TODAY }) }
    }
}
