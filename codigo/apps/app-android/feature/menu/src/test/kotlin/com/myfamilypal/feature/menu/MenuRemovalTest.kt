package com.myfamilypal.feature.menu

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.StateRestorationTester
import androidx.compose.ui.test.onAllNodesWithText
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuGateway
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlinx.coroutines.CompletableDeferred

/** Found in the review of PR 1011: the menu changes, or the process dies, around a removal. */
class MenuRemovalTest : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-019) outra pessoa descartou - limpar é recusado e a semana é lida de novo`() {
        val s = screens()
        s.week()
        s.settle(6_000)
        s.world.state.menus = s.world.state.menus - WEEK
        s.tap("Mais ações")
        s.click("Limpar sábado, 12")
        s.click("Limpar o dia")
        s.settle(6_000)
        s.exists("Ainda não há cardápio para esta semana")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) a resposta se perde depois de o serviço descartar - a semana é lida de novo`() {
        val s = screens(MenuWorld(service = { real ->
            object : MenuGateway by real {
                override suspend fun discardMenu(familyId: String, menuId: String): MfpResult<Unit> {
                    real.discardMenu(familyId, menuId)
                    return MfpResult.Failure(MfpError.Network())
                }
            }
        }))
        s.week()
        s.settle(6_000)
        s.tap("Mais ações")
        s.click("Descartar o cardápio")
        s.click("Descartar")
        s.settle(6_000)
        s.exists("Ainda não há cardápio para esta semana")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) gerar em outra semana enquanto a primeira gera espera a vez`() {
        val asked = mutableListOf<LocalDate>()
        val answer = CompletableDeferred<Unit>()
        val s = screens(MenuWorld(service = { real ->
            object : MenuGateway by real {
                override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>?): MfpResult<List<String>> {
                    asked += weekStart
                    answer.await()
                    return real.generateMenu(familyId, weekStart, replaceExisting, includeLateSnack, choices)
                }
            }
        }))
        s.week(NEXT_WEEK)
        s.click("Gerar cardápio")
        s.click("Gerar")
        s.tap("Próxima semana")
        s.click("Gerar cardápio")
        s.click("Gerar")
        // One at a time: the sheet waits, open, for the first one.
        s.exists("Gerar cardápio · 21 a 27 dez")
        answer.complete(Unit)
        s.settle(6_000)
        s.click("Gerar")
        s.settle(6_000)
        assertEquals(listOf(NEXT_WEEK, NEXT_WEEK.plusWeeks(1)), asked)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) o processo morre com a confirmação aberta - ela não volta apontando para outra semana`() {
        val world = MenuWorld().withDraft()
        var vm = MenuWeekViewModel(world.useCases, world.changes)
        val tester = StateRestorationTester(compose)
        tester.setContent { CompositionLocalProvider(LocalMfpNavigator provides world.navigator) { MfpTheme { MenuRoute(vm) } } }
        val s = MenuScreens(compose, world)
        s.idle()
        vm.goWeek(NEXT_WEEK)
        s.idle()
        s.tap("Mais ações")
        s.click("Descartar o cardápio")
        s.exists("Descartar o cardápio de 14 a 20 dez?")
        vm = MenuWeekViewModel(world.useCases, world.changes)
        tester.emulateSavedInstanceStateRestore()
        s.idle()
        assertEquals(0, compose.onAllNodesWithText("Descartar o cardápio de 7 a 13 dez?").fetchSemanticsNodes().size)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) o cardápio some com a confirmação aberta - ela fecha`() {
        val s = screens()
        val vm = s.week()
        s.tap("Mais ações")
        s.click("Descartar o cardápio")
        s.world.state.menus = s.world.state.menus - WEEK
        vm.shown()
        s.settle(6_000)
        s.absent("Descartar o cardápio de 7 a 13 dez?")
    }
}
