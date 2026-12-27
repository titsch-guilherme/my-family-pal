package com.myfamilypal.feature.menu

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
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import kotlinx.coroutines.CompletableDeferred
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import java.time.LocalDate

/** RF-APP-DADOS-001 in Cardápio: the first load shows the skeleton of the screen's own content. */
class RfAppDados001Test : MenuScreenTest() {
    /** The reads wait for [answer]; with [fails], they answer without connection. */
    private class Slow(private val real: MenuGateway) : MenuGateway by real {
        val answer = CompletableDeferred<Unit>()
        var holdContext: CompletableDeferred<Unit>? = null
        var fails = false

        override suspend fun getContext(): MfpResult<MenuContext?> {
            holdContext?.await()
            return real.getContext()
        }

        override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate): MfpResult<WeeklyMenu?> {
            answer.await()
            return if (fails) MfpResult.Failure(MfpError.Network()) else real.getWeeklyMenu(familyId, weekStart)
        }
    }

    private lateinit var slow: Slow
    private val s by lazy { screens(MenuWorld { Slow(it).also { g -> slow = g } }) }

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
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - o Cardapio mostra a semana e o esqueleto do dia`() {
        s.week()
        late()
        assertAnnounced("Carregando Cardápio…")
        s.exists("Esta semana")
        answered("aprovado")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - o esqueleto segue o mesmo da familia ate a semana`() {
        val hold = CompletableDeferred<Unit>()
        s.world
        slow.holdContext = hold
        s.week()
        late()
        val first = skeletons().single().id
        hold.complete(Unit)
        s.idle()
        s.exists("Esta semana")
        assertEquals(first, skeletons().single().id, "the same node: it neither restarts nor is announced again")
        answered("aprovado")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - o cardapio de hoje e a refeicao`() {
        s.today()
        late()
        assertAnnounced("Carregando Cardápio…")
        s.meal(WEEK, Meal.Dinner)
        late()
        assertAnnounced("Carregando Cardápio…")
        slow.answer.complete(Unit)
        s.idle()
        assertTrue(skeletons().isEmpty())
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - a primeira leitura que falha troca o esqueleto pelo erro`() {
        s.week()
        late()
        assertEquals(1, skeletons().size)
        slow.fails = true
        slow.answer.complete(Unit)
        s.idle()
        assertTrue(skeletons().isEmpty())
        s.exists("Tentar de novo")
    }

    @Test
    fun `(RF-APP-DADOS-001) C03 Primeira vez com movimento reduzido - o esqueleto fica parado`() {
        val resolver = ApplicationProvider.getApplicationContext<Context>().contentResolver
        Settings.Global.putFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        try {
            s.week()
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
        s.week()
        compose.mainClock.advanceTimeBy(250)
        assertTrue(skeletons().isEmpty())
        slow.answer.complete(Unit)
        repeat(10) {
            compose.mainClock.advanceTimeBy(100)
            s.idle()
            assertTrue(skeletons().isEmpty(), "never drawn")
        }
        s.exists("aprovado", substring = true)
    }
}
