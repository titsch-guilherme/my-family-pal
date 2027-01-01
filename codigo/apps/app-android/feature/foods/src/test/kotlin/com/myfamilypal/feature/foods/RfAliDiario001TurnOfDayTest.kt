package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import java.time.LocalDate
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals

private val SUNDAY = LocalDateTime.of(2026, 12, 13, 0, 1)
private val SATURDAY_NIGHT = LocalDateTime.of(2026, 12, 12, 23, 59)

/** At most how long the screen takes to see the new day. */
private const val A_MINUTE = 60_100L

/** RF-ALI-DIARIO-001 C05 and RN-ALI-CARDAPIO-028: the diary open at midnight goes on to the new day. */
class RfAliDiario001TurnOfDayTest : FoodsScreenTest() {
    private fun day(vm: com.myfamilypal.feature.foods.adapters.inbound.DiaryViewModel) =
        (vm.state.value as com.myfamilypal.feature.foods.adapters.inbound.Load.Ready).value

    private fun midnight() {
        s.world.now = SUNDAY
        s.settle(A_MINUTE)
    }

    @Test
    fun `(RF-ALI-DIARIO-001) C05 Virada do dia - o diário de hoje passa sozinho para o domingo`() {
        s.world.now = SATURDAY_NIGHT
        val vm = s.diary()
        s.exists("Pão italiano", substring = true)
        midnight()
        assertEquals(SUNDAY.toLocalDate(), day(vm).date)
        assertEquals(SUNDAY.toLocalDate(), day(vm).today)
        s.absent("Pão italiano", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-001) C05 quem tinha escolhido outro dia continua nele`() {
        s.world.now = SATURDAY_NIGHT
        val vm = s.diary()
        vm.go(LocalDate.of(2026, 12, 1))
        s.idle()
        midnight()
        assertEquals(LocalDate.of(2026, 12, 1), day(vm).date)
        assertEquals(SUNDAY.toLocalDate(), day(vm).today)
    }

    @Test
    fun `(RF-ALI-DIARIO-001) C05 registrando um alimento, ele entra no sábado`() {
        s.world.now = SATURDAY_NIGHT
        s.diary()
        s.clickLast("Adicionar")
        // The sheet that asks the meal is open: what is picked goes to the day it was opened on.
        midnight()
        s.clickLast("Jantar")
        val route = s.world.navigator.routes.last() as MfpRoute.DiaryAdd
        assertEquals("2026-12-12", route.date)
    }

    @Test
    fun `(RF-ALI-DIARIO-001) C05 a página de uma refeição continua no dia dela, e o que se escolheu ver em Ver diário também`() {
        s.world.now = SATURDAY_NIGHT
        val page = s.meal("breakfast")
        midnight()
        assertEquals(LocalDate.of(2026, 12, 12), day(page).date)
        assertEquals(SUNDAY.toLocalDate(), day(page).today)

        s.world.now = SATURDAY_NIGHT
        val vm = s.diary()
        s.world.changes.viewDay("guilherme", LocalDate.of(2026, 12, 12))
        s.world.now = SUNDAY
        vm.load(null, null)
        s.settle(A_MINUTE)
        assertEquals(LocalDate.of(2026, 12, 12), day(vm).date)
        assertEquals(SUNDAY.toLocalDate(), day(vm).today)
    }

    /** The sheet of one entry was open at midnight: what it changes is still the entry of Saturday. */
    @Test
    fun `(RF-ALI-DIARIO-001) C05 o registro aberto antes da meia-noite abre para alterar e é salvo no sábado`() {
        s.world.now = SATURDAY_NIGHT
        s.diary()
        s.click("Pão italiano")
        midnight()
        s.click("Alterar quantidade, medida ou refeição")
        s.edit()
        s.absent("Não foi possível carregar", substring = true)
        s.type("Quantidade", "1")
        s.click("Salvar")
        val entry = s.world.state.diary.entries.single { it.memberId == "guilherme" && it.entry.name == "Pão italiano" && it.date == SATURDAY_NIGHT.toLocalDate() }.entry
        assertEquals(1.0, entry.quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-001) C05 as calorias rápidas começadas antes da meia-noite entram no sábado`() {
        s.world.now = SATURDAY_NIGHT
        val before = s.world.state.diary.entries.toSet()
        s.add(meal = "dinner")
        s.click("Calorias rápidas")
        s.type("Calorias", "250")
        midnight()
        s.clickLast("Registrar")
        val new = s.world.state.diary.entries.filterNot { it in before }
        assertEquals(listOf(SATURDAY_NIGHT.toLocalDate()), new.map { it.date })
    }
}
