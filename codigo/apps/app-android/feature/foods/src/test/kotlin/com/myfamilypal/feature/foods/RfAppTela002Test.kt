package com.myfamilypal.feature.foods

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickChanges
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlinx.coroutines.CompletableDeferred
import org.robolectric.shadows.ShadowDialog

/** RF-APP-TELA-002 in the food diary: each sheet that sends stays open until the service answers. */
class RfAppTela002Test : FoodsScreenTest() {
    /** The service takes its time: each change of the diary waits for [answer]. */
    private class Slow(private val real: FoodsGateway) : FoodsGateway by real {
        val answer = CompletableDeferred<Unit>()
        var sent = 0

        private suspend fun <T> later(block: suspend () -> MfpResult<T>): MfpResult<T> {
            sent++
            answer.await()
            return block()
        }

        override suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>): MfpResult<LogResult> =
            later { real.logFood(familyId, memberId, date, meal, items) }

        override suspend fun updateDiaryEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?, ingredientAmounts: List<IngredientAmount>, quick: QuickChanges?): MfpResult<Unit> =
            later { real.updateDiaryEntry(familyId, entryId, meal, measureId, quantity, ingredientAmounts, quick) }

        override suspend fun copyDiaryMeal(familyId: String, memberId: String, fromDate: LocalDate, fromMeal: Meal, toDate: LocalDate, toMeal: Meal): MfpResult<LogResult> =
            later { real.copyDiaryMeal(familyId, memberId, fromDate, fromMeal, toDate, toMeal) }
    }

    private lateinit var slow: Slow
    override fun world() = FoodsWorld { Slow(it).also { s -> slow = s } }

    /** Nothing closes the sheet while the action is being sent (RN-APP-TELA-006). */
    private fun assertHeld(field: String) {
        compose.onNodeWithContentDescription("Fechar").assertIsNotEnabled()
        compose.runOnIdle { @Suppress("DEPRECATION") ShadowDialog.getShownDialogs().last { it.isShowing }.onBackPressed() }
        compose.waitForIdle()
        s.exists(field)
        compose.onNodeWithText("Descartar o que você mudou?").assertDoesNotExist()
    }

    /** The answer arrives: the sheet closes, and what a second tap would send was not sent. */
    private fun answered(gone: String) {
        slow.answer.complete(Unit)
        s.idle()
        s.absent(gone)
        assertEquals(1, slow.sent)
    }

    @Test
    fun `(RF-APP-TELA-002) C05 Enviando as calorias rapidas`() {
        s.add(meal = "afternoon_snack")
        s.click("Calorias rápidas")
        s.type("Calorias", "250")
        s.clickLast("Registrar")
        s.clickLast("Registrar")
        // "Calorias rápidas" is a screen: going back while it is sent keeps it (prototype `caloriasRapidas`).
        s.tap("Voltar")
        s.exists("Descrição")
        assertEquals(0, s.world.navigator.backs)
        // Logged: the sheet closes and the person stays in "Adicionar alimento" (prototype `registrado`).
        slow.answer.complete(Unit)
        s.idle()
        s.absent("Descrição")
        assertEquals(0, s.world.navigator.backs)
        assertEquals(1, slow.sent)
        assertEquals(250.0, s.logged().last().values.kcal)
    }

    @Test
    fun `(RF-APP-TELA-002) C05 Enviando o registro alterado`() {
        s.diary()
        s.click("Pão italiano")
        s.click("Alterar quantidade, medida ou refeição")
        s.edit()
        s.type("Quantidade", "1")
        s.click("Salvar")
        s.click("Salvar")
        // "Alterar registro" is a screen: going back while it is sent keeps it (prototype Diario `editar`).
        s.tap("Voltar")
        s.exists("Alterar registro")
        assertEquals(0, s.world.navigator.backs)
        slow.answer.complete(Unit)
        s.idle()
        assertEquals(1, slow.sent)
        assertEquals(1, s.world.navigator.backs)
        assertEquals(1.0, s.logged().first { it.name == "Pão italiano" }.quantity)
    }

    @Test
    fun `(RF-APP-TELA-002) C05 Enviando a refeicao copiada`() {
        s.diary(date = "2026-12-12")
        s.copyFrom("Ontem · Lanche da tarde", meal = 2)
        s.click("Ontem · Lanche da tarde", substring = true)
        assertHeld("Copiar para o lanche da tarde de hoje")
        answered("Copiar para o lanche da tarde de hoje")
        s.exists("2 itens copiados para o lanche da tarde.")
    }
}
