package com.myfamilypal.feature.menu

import androidx.compose.runtime.CompositionLocalProvider
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel
import com.myfamilypal.feature.menu.domain.Meal
import java.time.LocalDate
import kotlin.test.Test

private val SUNDAY: LocalDate = LocalDate.of(2026, 12, 13)

/** At most how long the screen takes to see the new day. */
private const val A_MINUTE = 60_100L

/** The app as the person leaves it and comes back to it. */
private class App : LifecycleOwner {
    override val lifecycle = LifecycleRegistry(this).apply { currentState = Lifecycle.State.RESUMED }
}

/** RF-ALI-CARDAPIO-001 C03 and RN-ALI-CARDAPIO-028: the menu open at midnight goes on to the new day. */
class RfAliCardapio001TurnOfDayTest : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-001) C03 Virada do dia - o Cardápio aberto em hoje passa sozinho para o domingo`() {
        val s = screens()
        s.week()
        s.exists("SÁBADO, 12 · HOJE")
        s.world.today = SUNDAY
        s.settle(A_MINUTE)
        s.exists("DOMINGO, 13 · HOJE")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-001) C03 Virada do dia - ao voltar para o app no domingo`() {
        val s = screens()
        val app = App()
        val vm = MenuWeekViewModel(s.world.useCases, s.world.changes)
        s.show { CompositionLocalProvider(LocalLifecycleOwner provides app) { MenuRoute(vm) } }
        app.lifecycle.currentState = Lifecycle.State.CREATED
        s.world.today = SUNDAY
        s.settle(A_MINUTE)
        s.exists("SÁBADO, 12 · HOJE")
        app.lifecycle.currentState = Lifecycle.State.RESUMED
        s.idle()
        s.exists("DOMINGO, 13 · HOJE")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-001) C03 no domingo à meia-noite, passa para a segunda da semana seguinte`() {
        val s = screens()
        s.world.today = SUNDAY
        s.week()
        s.exists("7 a 13 de dezembro", substring = true)
        s.world.today = SUNDAY.plusDays(1)
        s.settle(A_MINUTE)
        s.exists("Esta semana")
        s.exists("14 a 20 de dezembro", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-001) C03 quem tinha escolhido outro dia continua nele`() {
        val s = screens()
        s.week()
        s.click("Qua 9")
        s.world.today = SUNDAY
        s.settle(A_MINUTE)
        s.exists("Quarta, 9")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-001) C03 em Ajustar refeição a tela continua no sábado`() {
        val s = screens()
        s.meal(s.world.today, Meal.Lunch)
        s.exists("Sábado, 12", substring = true)
        s.world.today = SUNDAY
        s.settle(A_MINUTE)
        s.exists("Sábado, 12", substring = true)
        s.absent("Domingo", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-001) C03 com uma folha aberta, só passa depois de fechar`() {
        val s = screens()
        val vm = s.week()
        vm.askRemoval(MenuWeekViewModel.Removal.Day)
        s.idle()
        s.world.today = SUNDAY
        s.settle(A_MINUTE)
        s.exists("SÁBADO, 12 · HOJE")
        vm.cancelRemoval()
        s.idle()
        s.exists("DOMINGO, 13 · HOJE")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-011, RN-ALI-CARDAPIO-028) Hoje e Amanhã passam para os dias novos`() {
        val s = screens()
        s.today()
        s.exists("12", substring = true)
        s.world.today = SUNDAY
        s.settle(A_MINUTE)
        s.exists("13", substring = true)
        s.absent("12 ", substring = true)
    }
}
