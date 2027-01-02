package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import java.time.LocalDate
import kotlin.test.Test
import kotlinx.coroutines.CompletableDeferred

/** RF-APP-DADOS-003 in Cardápio: opened without connection and with nothing stored, it says so and reads again by itself. */
class RfAppDados003Test : MenuScreenTest() {
    /** The service is out of reach while [down]. */
    private class Unreachable(private val real: MenuGateway) : MenuGateway by real {
        var down = true

        /** What is asked waits for it. */
        var answer: CompletableDeferred<Unit>? = null
        var onlyWeeksBefore: LocalDate? = null
        override suspend fun getContext(): MfpResult<MenuContext?> = answer?.await().let { if (down) MfpResult.Failure(MfpError.Network()) else real.getContext() }
        override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate): MfpResult<WeeklyMenu?> =
            if (down || onlyWeeksBefore?.let { weekStart < it } == true) MfpResult.Failure(MfpError.Network()) else real.getWeeklyMenu(familyId, weekStart)
    }

    private lateinit var service: Unreachable
    private val s by lazy { screens(MenuWorld { Unreachable(it).also { u -> service = u } }) }

    private fun opensWhenItReturns(loaded: String, open: () -> Unit) {
        s.world.connectivity.set(false)
        open()
        s.exists(OFFLINE)
        s.absent(FAILED)
        service.down = false
        // While it reads again, it says neither: it is loading.
        val answer = CompletableDeferred<Unit>().also { service.answer = it }
        s.world.connectivity.set(true)
        s.idle()
        s.absent(OFFLINE)
        s.absent(FAILED)
        service.answer = null
        answer.complete(Unit)
        s.idle()
        s.absent(OFFLINE)
        s.absent(FAILED)
        s.exists(loaded, substring = true)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - o cardápio da semana diz que falta conexão e abre sozinho (DIV-2805)`() = opensWhenItReturns("Frango ao curry") { s.week() }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - Hoje diz que falta conexão e abre sozinho (DIV-2805)`() = opensWhenItReturns("HOJE, SÁBADO 12") { s.today() }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - a refeição diz que falta conexão e abre sozinha (DIV-2805)`() =
        opensWhenItReturns("Omelete de legumes") { s.meal(WEEK.plusDays(5), Meal.Dinner) }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - o passo a passo diz que falta conexão e abre sozinho (DIV-2805)`() = opensWhenItReturns("Começar") { s.plan() }

    @Test
    fun `(RF-APP-DADOS-003) C02 com conexão, a leitura que falhou segue com Tentar de novo (DIV-2805)`() {
        s.week()
        s.exists(FAILED)
        s.absent(OFFLINE)
        service.down = false
        s.click("Tentar de novo")
        s.exists("Frango ao curry", substring = true)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 Repetir uma semana sem conexão não diz que não há semana anterior (DIV-2805)`() {
        s.world
        service.down = false
        s.week(NEXT_WEEK)
        service.onlyWeeksBefore = NEXT_WEEK
        s.world.connectivity.set(false)
        s.click("Repetir uma semana")
        s.exists(OFFLINE)
        service.onlyWeeksBefore = null
        s.world.connectivity.set(true)
        s.idle()
        s.absent(OFFLINE)
    }

    private companion object {
        const val OFFLINE = "Sem conexão. Tente quando estiver online"
        const val FAILED = "Não foi possível carregar"
    }
}
