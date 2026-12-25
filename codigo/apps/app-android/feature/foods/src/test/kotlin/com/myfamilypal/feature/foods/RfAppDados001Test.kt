package com.myfamilypal.feature.foods

import android.content.Context
import android.provider.Settings
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.hasTestTag
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.components.SKELETON_SHINE_TAG
import com.myfamilypal.core.designsystem.components.SKELETON_STILL_TAG
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodPage
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import kotlinx.coroutines.CompletableDeferred
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import java.time.LocalDate

/** RF-APP-DADOS-001 in Alimentos and in the Diário: the first load shows the skeleton of the screen's own content. */
class RfAppDados001Test : FoodsScreenTest() {
    /** The reads wait for [answer]; with [fails], they answer without connection. */
    private class Slow(private val real: FoodsGateway) : FoodsGateway by real {
        var answer = CompletableDeferred<Unit>()
        var holdContext: CompletableDeferred<Unit>? = null
        var fails = false

        private suspend fun <T> later(block: suspend () -> MfpResult<T>): MfpResult<T> {
            answer.await()
            return if (fails) MfpResult.Failure(MfpError.Network()) else block()
        }

        override suspend fun getContext(): MfpResult<FoodsContext?> {
            holdContext?.await()
            return real.getContext()
        }

        override suspend fun searchFoods(familyId: String, text: String?, category: String?, cursor: String?): MfpResult<FoodPage> =
            later { real.searchFoods(familyId, text, category, cursor) }

        override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> = later { real.getFood(familyId, foodId) }

        override suspend fun getFoodDiary(familyId: String, memberId: String, date: LocalDate): MfpResult<FoodDiary> =
            later { real.getFoodDiary(familyId, memberId, date) }
    }

    private lateinit var slow: Slow
    override fun world() = FoodsWorld { Slow(it).also { g -> slow = g } }

    private fun skeletons(tag: String = SKELETON_SHINE_TAG) = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes()

    /** Past the 300 ms in which nothing is drawn. */
    private fun late() {
        compose.mainClock.advanceTimeBy(400)
        s.idle()
    }

    /** One skeleton, announced once as [label], with its shapes out of the accessibility tree. */
    private fun assertAnnounced(label: String) {
        val node = skeletons().single()
        assertEquals(label, node.config[SemanticsProperties.ContentDescription].single())
        assertEquals(LiveRegionMode.Polite, node.config[SemanticsProperties.LiveRegion])
    }

    private fun answered(text: String) {
        slow.answer.complete(Unit)
        s.idle()
        assertTrue(skeletons().isEmpty(), "the skeleton leaves when the data arrives")
        s.exists(text, substring = true)
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - Alimentos mostra a busca e o esqueleto da lista`() {
        s.list()
        late()
        assertAnnounced("Carregando Alimentos…")
        assertTrue(s.hasLabel("Buscar", substring = true), "the search field is there from the start")
        answered("Pão")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - o que se digita durante a carga vale na primeira busca`() {
        val hold = CompletableDeferred<Unit>()
        s.world
        slow.holdContext = hold
        slow.answer.complete(Unit)
        s.list()
        late()
        s.type("Buscar", "banana")
        assertEquals("banana", s.valueOf("Buscar"))
        assertEquals(1, skeletons().size, "typing does not restart the skeleton")
        hold.complete(Unit)
        s.idle()
        assertEquals("banana", s.valueOf("Buscar"))
        s.exists("Banana", substring = true)
        s.absent("Pão italiano")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - o Diario mostra o dia e o esqueleto das refeicoes`() {
        s.diary()
        late()
        assertAnnounced("Carregando Diário…")
        assertTrue(s.hasLabel("Dia anterior"), "the arrows of the day are there from the start")
        answered("Pão italiano")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - o detalhe do alimento e a refeicao do diario`() {
        s.detail("pao-italiano")
        late()
        assertAnnounced("Carregando Alimentos…")
        s.meal("breakfast")
        late()
        assertAnnounced("Carregando Café da manhã…")
        slow.answer.complete(Unit)
        s.idle()
        assertTrue(skeletons().isEmpty())
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - a primeira leitura que falha troca o esqueleto pelo erro`() {
        s.list()
        late()
        assertEquals(1, skeletons().size)
        slow.fails = true
        slow.answer.complete(Unit)
        s.idle()
        assertTrue(skeletons().isEmpty())
        s.exists("Tentar de novo")
    }

    @Test
    fun `(RF-APP-DADOS-001) C01 Abrir com o que esta guardado - a lista fica na tela enquanto o que mudou e lido de novo`() {
        val vm = s.list()
        slow.answer.complete(Unit)
        s.idle()
        s.exists("Pão", substring = true)
        for (fails in listOf(false, true)) {
            slow.answer = CompletableDeferred()
            slow.fails = fails
            s.world.changes.changed()
            late()
            s.exists("Pão", substring = true)
            assertTrue(skeletons().isEmpty(), "data already shown is never covered")
            slow.answer.complete(Unit)
            s.idle(1_500)
            s.exists("Pão", substring = true)
            s.absent("Tentar de novo")
        }
        // Another category is another list: it has its own skeleton.
        slow.answer = CompletableDeferred()
        slow.fails = false
        compose.runOnIdle { vm.setCategory("fruit") }
        late()
        assertEquals(1, skeletons().size)
        slow.answer.complete(Unit)
        s.idle()
    }

    @Test
    fun `(RF-APP-DADOS-001) C03 Primeira vez com movimento reduzido - o esqueleto fica parado`() {
        val resolver = ApplicationProvider.getApplicationContext<Context>().contentResolver
        Settings.Global.putFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        try {
            s.list()
            late()
            assertEquals(1, skeletons(SKELETON_STILL_TAG).size, "still, without the shine")
            assertTrue(skeletons().isEmpty())
        } finally {
            Settings.Global.putFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
        }
    }

    @Test
    fun `(RF-APP-DADOS-001) C04 Carga rapida nao pisca - a resposta antes de 300 ms nao mostra o esqueleto`() {
        compose.mainClock.autoAdvance = false
        s.list()
        compose.mainClock.advanceTimeBy(250)
        assertTrue(skeletons().isEmpty())
        slow.answer.complete(Unit)
        repeat(10) {
            compose.mainClock.advanceTimeBy(100)
            s.idle()
            assertTrue(skeletons().isEmpty(), "never drawn")
        }
        s.exists("Pão", substring = true)
    }
}
