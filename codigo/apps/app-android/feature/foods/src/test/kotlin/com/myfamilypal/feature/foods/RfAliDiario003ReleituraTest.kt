package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.adapters.inbound.DiaryRoute
import com.myfamilypal.feature.foods.adapters.inbound.DiaryViewModel
import com.myfamilypal.feature.foods.adapters.inbound.Load
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.RecentAndFavorites
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.runBlocking

/** The diary behind "Adicionar alimento" is read again after a log, whatever the other queries take (journey 02/03). */
class RfAliDiario003ReleituraTest : FoodsScreenTest() {
    private class SlowService(private val service: FoodsGateway) : FoodsGateway by service {
        var favoritesHang = false

        /** When set, the next reading of the day keeps its answer, taken now, until it is completed. */
        var holdNextDay: CompletableDeferred<Unit>? = null

        override suspend fun listRecentAndFavoriteItems(familyId: String, memberId: String): MfpResult<RecentAndFavorites> =
            if (favoritesHang) awaitCancellation() else service.listRecentAndFavoriteItems(familyId, memberId)

        override suspend fun getFoodDiary(familyId: String, memberId: String, date: LocalDate): MfpResult<FoodDiary> {
            val answer = service.getFoodDiary(familyId, memberId, date)
            holdNextDay?.let { hold ->
                holdNextDay = null
                hold.await()
            }
            return answer
        }
    }

    private lateinit var service: SlowService
    private val world = FoodsWorld { gateway -> SlowService(gateway).also { service = it } }
    private val screens by lazy { FoodsScreens(compose, world) }

    private fun openDiary() = DiaryViewModel(world.diary, world.useCases, world.changes, world.connectivity, world.notices).also { vm -> screens.show { DiaryRoute("lia", null, vm) } }

    /** Logged from another screen, as "Adicionar alimento" does. */
    private fun log(kcal: Double) {
        runBlocking { world.gateway.logFood((world.useCases.context() as MfpResult.Success).value.familyId, "lia", LocalDate.parse("2026-12-12"), Meal.AfternoonSnack, listOf(LogItem.Quick(Macros(kcal, 0.0, 0.0, 0.0), "Iogurte"))) }
        world.changes.changed()
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C03 O dia mostra o registro mesmo com os favoritos sem responder`() {
        openDiary()
        assertTrue(screens.hasLabel("Consumido 610 kcal hoje"))
        service.favoritesHang = true
        log(50.0)
        screens.idle(1_500)
        assertTrue(screens.hasLabel("Consumido 660 kcal hoje"))
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C03 Uma leitura antiga que chega depois não cobre a nova`() {
        openDiary()
        val late = CompletableDeferred<Unit>()
        service.holdNextDay = late
        world.changes.changed()
        screens.idle()
        log(50.0)
        screens.idle(1_500)
        assertTrue(screens.hasLabel("Consumido 660 kcal hoje"))
        late.complete(Unit)
        screens.idle()
        assertTrue(screens.hasLabel("Consumido 660 kcal hoje"))
    }

    @Test
    fun `(RF-ALI-DIARIO-003) Trocar de pessoa não mostra os favoritos da anterior`() {
        val vm = DiaryViewModel(world.diary, world.useCases, world.changes, world.connectivity, world.notices)
        screens.show { DiaryRoute("guilherme", null, vm) }
        fun day() = (vm.state.value as Load.Ready).value
        assertTrue(day().favorites.isNotEmpty())
        service.favoritesHang = true
        vm.go(memberId = "lia")
        screens.idle(1_500)
        assertTrue(screens.hasLabel("Consumido 610 kcal hoje"))
        assertEquals(emptySet(), day().favorites)
    }
}
