package com.myfamilypal.feature.recipes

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
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeSummary
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import kotlinx.coroutines.CompletableDeferred
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** RF-APP-DADOS-001 in Receitas: the first load shows the skeleton of the screen's own content. */
class RfAppDados001Test : RecipesScreenTest() {
    /** The reads wait for [answer]; with [fails], they answer without connection. */
    private class Slow(private val real: RecipesGateway) : RecipesGateway by real {
        var answer = CompletableDeferred<Unit>()
        var fails = false

        /** Only the searches with a text wait and fail; the whole list answers at once. */
        var typedOnly = false

        private suspend fun <T> later(block: suspend () -> MfpResult<T>): MfpResult<T> {
            answer.await()
            return if (fails) MfpResult.Failure(MfpError.Network()) else block()
        }

        override suspend fun searchRecipes(familyId: String, text: String?): MfpResult<List<RecipeSummary>> =
            if (typedOnly && text == null) real.searchRecipes(familyId, text) else later { real.searchRecipes(familyId, text) }

        override suspend fun searchAppRecipes(familyId: String, text: String?) = later { real.searchAppRecipes(familyId, text) }

        override suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeDetail> = later { real.getRecipe(familyId, recipeId) }
    }

    private lateinit var slow: Slow
    override fun world() = RecipesWorld { Slow(it).also { g -> slow = g } }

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
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - Receitas mostra a busca e o esqueleto dos cartoes`() {
        s.list()
        late()
        assertAnnounced("Carregando Receitas…")
        assertTrue(s.hasLabel("Buscar", substring = true), "the search field is there from the start")
        answered("Frango ao curry com arroz")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - o que se digita durante a carga vale na primeira lista`() {
        s.list()
        late()
        s.type("Buscar", "omelete")
        assertEquals(1, skeletons().size, "typing does not restart the skeleton")
        slow.answer.complete(Unit)
        s.idle(400)
        s.exists("Omelete de legumes")
        s.absent("Frango ao curry com arroz")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - a receita e o formulario dela`() {
        s.detail()
        late()
        assertAnnounced("Carregando Receitas…")
        s.form(RecipesScreens.CURRY)
        late()
        assertAnnounced("Carregando Receitas…")
        answered("Salvar")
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
    fun `(RF-APP-DADOS-001) C01 Abrir com o que esta guardado - a busca fica na tela enquanto o que mudou e lido de novo`() {
        s.list()
        slow.answer.complete(Unit)
        s.idle()
        s.type("Buscar", "omelete")
        s.idle(400)
        s.exists("Omelete de legumes")
        for (fails in listOf(false, true)) {
            slow.answer = CompletableDeferred()
            slow.typedOnly = true
            slow.fails = fails
            s.world.changes.changed()
            late()
            s.exists("Omelete de legumes")
            assertTrue(skeletons().isEmpty(), "data already shown is never covered")
            slow.answer.complete(Unit)
            s.idle(1_500)
            s.exists("Omelete de legumes")
            s.absent("Tentar de novo")
        }
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - tentar de novo guarda a busca que falhou, e nao a da carga`() {
        val vm = s.list()
        late()
        s.type("Buscar", "omelete")
        slow.answer.complete(Unit)
        s.idle(400)
        slow.typedOnly = true
        slow.fails = true
        s.type("Buscar", "frango")
        s.idle(400)
        s.exists("Tentar de novo")
        slow.fails = false
        compose.runOnIdle { vm.retry() }
        s.idle(400)
        s.exists("frango")
        s.exists("Frango ao curry com arroz")
        s.absent("Omelete de legumes")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - Do app tocado durante a carga abre nas receitas do app`() {
        s.list()
        late()
        s.click("Do app")
        assertEquals(1, skeletons().size, "the chip does not restart the skeleton")
        s.exists("Receitas prontas do app.", substring = true)
        answered("Feijão caseiro")
        s.absent("Feijoada")
    }

    @Test
    fun `(RF-APP-DADOS-001) C01 Abrir com o que esta guardado - as receitas do app ficam na tela enquanto sao lidas de novo`() {
        s.list()
        slow.answer.complete(Unit)
        s.idle()
        s.click("Do app")
        s.exists("Feijão caseiro")
        slow.answer = CompletableDeferred()
        slow.typedOnly = true
        slow.fails = true
        s.world.changes.changed()
        late()
        s.exists("Feijão caseiro")
        assertTrue(skeletons().isEmpty(), "data already shown is never covered")
        slow.answer.complete(Unit)
        s.idle(1_500)
        s.exists("Feijão caseiro")
        s.absent("Tentar de novo")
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
        s.exists("Frango ao curry com arroz", substring = true)
    }
}
