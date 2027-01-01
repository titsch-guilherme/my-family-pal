package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.RecipeHit
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlinx.coroutines.CompletableDeferred

/** "Registrar" of "Quanto?" always says what the member avoids first, also when the reads are late or fail (DIV-2471). */
class RnAliDiario012RegistrarTest : FoodsScreenTest() {
    /** The reads the warning depends on: held until [release] while [hold] is on, and failing while [offline] is on. */
    private class Reads(private val real: FoodsGateway) : FoodsGateway by real {
        var hold: CompletableDeferred<Unit>? = null
        var offline = false

        private suspend fun <T> read(answer: suspend () -> MfpResult<T>): MfpResult<T> {
            hold?.await()
            return if (offline) MfpResult.Failure(MfpError.Network()) else answer()
        }

        override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> = read { real.getDietaryRestrictions(familyId, memberId) }
        override suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeHit> = read { real.getRecipe(familyId, recipeId) }
        override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> = read { real.getFood(familyId, foodId) }
    }

    private lateinit var reads: Reads
    private val slow by lazy { FoodsScreens(compose, FoodsWorld { real -> Reads(real).also { reads = it } }) }
    private val question = "O aviso não impede: registrar mesmo assim?"

    private fun registerOnce(before: Int) {
        slow.exists(question, substring = true)
        slow.exists("atenção à intolerância à lactose de Guilherme", substring = true)
        assertEquals(before, slow.before, "nothing is logged before the answer")
        slow.clickLast("Registrar")
        slow.absent(question, substring = true)
        assertEquals(before + 1, slow.before)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-005, RN-ALI-DIARIO-012) a receita registrada antes de as restrições chegarem espera por elas e pergunta`() {
        slow.world // builds the gateway
        reads.hold = CompletableDeferred()
        slow.add(meal = "lunch")
        slow.openFood("frango", "Frango ao curry com arroz")
        val before = slow.before
        slow.clickLast("Registrar")
        assertEquals(before, slow.before, "the restrictions were not read yet")
        reads.hold!!.complete(Unit)
        slow.idle()
        registerOnce(before)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-005, RN-ALI-DIARIO-012) sem conseguir ler as restrições, nada é registrado e a pessoa tenta de novo`() {
        slow.world
        reads.offline = true
        slow.add(meal = "lunch")
        slow.openFood("frango", "Frango ao curry com arroz")
        val before = slow.before
        slow.clickLast("Registrar")
        slow.exists("conexão", substring = true)
        assertEquals(before, slow.before)
        reads.offline = false
        slow.clickLast("Registrar")
        registerOnce(before)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-005, RN-ALI-DIARIO-012) o alimento registrado antes de o detalhe dele chegar também pergunta`() {
        slow.world
        slow.add(meal = "breakfast")
        reads.hold = CompletableDeferred()
        slow.openFood("iogurte", "Iogurte natural integral")
        val before = slow.before
        slow.clickLast("Registrar")
        assertEquals(before, slow.before)
        reads.hold!!.complete(Unit)
        slow.idle()
        registerOnce(before)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-005, RN-ALI-DIARIO-012) a receita de Recentes, que chega sem os alérgenos, também pergunta`() {
        slow.world
        slow.add(meal = "lunch")
        slow.openFood("frango", "Frango ao curry com arroz")
        slow.clickLast("Registrar")
        registerOnce(slow.before)
        // The same recipe is now in "Recentes".
        slow.add(meal = "dinner")
        slow.click("Frango ao curry com arroz")
        slow.exists("Contém leite: atenção à intolerância à lactose de Guilherme")
        slow.clickLast("Registrar")
        registerOnce(slow.before)
        assertEquals(EntryKind.Recipe, slow.logged().last().kind)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-005, RN-ALI-DIARIO-012) Cancelar não registra, e o que a pessoa pode comer é registrado sem pergunta`() {
        slow.world
        slow.add(meal = "lunch")
        slow.openFood("frango", "Frango ao curry com arroz")
        val before = slow.before
        slow.clickLast("Registrar")
        slow.click("Cancelar")
        slow.absent(question, substring = true)
        assertEquals(before, slow.before)
        slow.add(meal = "lunch")
        slow.openFood("arroz", "Arroz branco cozido")
        slow.clickLast("Registrar")
        slow.absent(question, substring = true)
        assertEquals(before + 1, slow.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-019, RN-ALI-DIARIO-022) o detalhe de outra receita, que chega tarde, não toma o lugar da receita aberta`() {
        slow.world
        slow.add(meal = "lunch")
        val late = CompletableDeferred<Unit>()
        reads.hold = late
        slow.openFood("omelete", "Omelete de legumes")
        slow.tap("Voltar")
        reads.hold = null
        slow.openFood("frango", "Frango ao curry com arroz")
        slow.exists("Outros ingredientes")
        late.complete(Unit)
        slow.idle()
        slow.exists("Outros ingredientes")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-005, RN-ALI-DIARIO-012) voltar antes de a resposta chegar não pergunta nem registra o que tem restrição`() {
        slow.world
        slow.add(meal = "breakfast")
        reads.hold = CompletableDeferred()
        slow.openFood("iogurte", "Iogurte natural integral")
        val before = slow.before
        slow.clickLast("Registrar")
        slow.tap("Voltar")
        reads.hold!!.complete(Unit)
        slow.idle()
        assertEquals(before, slow.before)
        slow.absent(question, substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-003, RN-ALI-DIARIO-012) a quantidade mudada durante a espera é a que vale, e apagada não registra`() {
        slow.world
        slow.add(meal = "breakfast")
        reads.hold = CompletableDeferred()
        slow.openFood("banana", "Banana")
        val before = slow.before
        slow.clickLast("Registrar")
        slow.type("Quanto?", "")
        reads.hold!!.complete(Unit)
        slow.idle()
        assertEquals(before, slow.before, "there is no quantity to log")
        slow.exists("Quanto?")
        reads.hold = null
        slow.type("Quanto?", "2")
        slow.clickLast("Registrar")
        slow.idle()
        assertEquals(before + 1, slow.before)
    }
}
