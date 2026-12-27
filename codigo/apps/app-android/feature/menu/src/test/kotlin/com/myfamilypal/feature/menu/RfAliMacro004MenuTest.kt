package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuTodayRoute
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals

/** The menu follows what changes in the other screens while it waits behind them (RF-ALI-MACRO-004 C01). */
class RfAliMacro004MenuTest : MenuScreenTest() {
    private val thisWeek = LocalDate.of(2026, 12, 7)
    private var offline = false

    private fun world() = MenuWorld(service = { real ->
        object : MenuGateway by real {
            override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate): MfpResult<WeeklyMenu?> =
                if (offline) MfpResult.Failure(MfpError.Network()) else real.getWeeklyMenu(familyId, weekStart)
        }
    }).withTargetMet()

    /** A bigger target for Marina: the same meals cover less of it. */
    private fun MenuWorld.marinaTargetGrows() {
        val menu = state.menus.getValue(thisWeek)
        state.menus += thisWeek to menu.copy(coverage = menu.coverage.map { if (it.memberId == "marina") it.copy(kcal = 70.0) else it })
    }

    @Test
    fun `(RF-ALI-MACRO-004) C01 Alterar para outra, e o cardápio aberto lê a semana de novo ao voltar`() {
        val s = screens(world())
        val vm = s.week()
        assertEquals(listOf("coverage-marina-met"), s.coverageTags("marina"))
        s.show {}
        s.world.marinaTargetGrows()
        s.show { MenuRoute(vm) }
        assertEquals(listOf("coverage-marina"), s.coverageTags("marina"))
    }

    @Test
    fun `(RF-ALI-MACRO-004) C01 sem conexão ao voltar, a semana continua na tela`() {
        val s = screens(world())
        val vm = s.week()
        s.show {}
        offline = true
        s.show { MenuRoute(vm) }
        assertEquals(listOf("coverage-marina-met"), s.coverageTags("marina"))
    }

    @Test
    fun `(RF-ALI-MACRO-004) C01 as refeições de hoje também são lidas de novo ao voltar`() {
        val s = screens(world())
        val vm = s.today()
        val dinner = s.world.meal(LocalDate.of(2026, 12, 12), Meal.Dinner)!!
        s.exists(dinner.recipeName)
        s.show {}
        val menu = s.world.state.menus.getValue(thisWeek)
        s.world.state.menus += thisWeek to menu.copy(meals = menu.meals.map { if (it == dinner) it.copy(recipeName = "Sopa de abóbora") else it })
        s.show { MenuTodayRoute(vm) }
        s.exists("Sopa de abóbora")
    }
}
