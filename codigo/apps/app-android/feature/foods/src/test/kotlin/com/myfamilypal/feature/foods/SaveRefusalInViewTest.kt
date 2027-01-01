package com.myfamilypal.feature.foods

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotDisplayed
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.QuickChanges
import com.myfamilypal.feature.foods.domain.TargetsInput
import com.myfamilypal.feature.foods.fake.DIARY_TODAY
import kotlinx.coroutines.delay
import org.robolectric.annotation.Config
import java.time.LocalDate
import kotlin.test.Test

/**
 * DIV-2651: "Salvar" is always at hand, so a refusal out of view would look like nothing happened. The service answers
 * after a moment, as the real one does. A short phone, where every page rolls.
 */
@Config(qualifiers = "pt-rBR-w390dp-h400dp-port-notnight-xhdpi")
class SaveRefusalInViewTest : FoodsScreenTest() {
    override fun world() = FoodsWorld { real ->
        object : FoodsGateway by real {
            private suspend fun <T> refuse(): MfpResult<T> {
                delay(300)
                return MfpResult.Failure(MfpError.Network())
            }

            override suspend fun setFoodAllergens(familyId: String, foodId: String, allergens: List<String>, notForDiets: List<String>) = refuse<Unit>()
            override suspend fun setDietaryRestrictions(familyId: String, memberId: String, diet: String?, restrictions: List<String>) = refuse<Unit>()
            override suspend fun setMemberMacroTargets(familyId: String, memberId: String, targets: TargetsInput) = refuse<Unit>()
            override suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>) = refuse<LogResult>()
            override suspend fun updateDiaryEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?, ingredientAmounts: List<IngredientAmount>, quick: QuickChanges?) = refuse<Unit>()
            override suspend fun logPlannedMeal(familyId: String, memberId: String, date: LocalDate, meal: Meal, servings: Double?, replacement: LogItem?, ingredientAmounts: List<IngredientAmount>) = refuse<LogResult>()
        }
    }

    /** The one on top: behind a sheet, the page has its own. */
    private fun notice() = compose.onAllNodesWithText("conexão", substring = true).onLast()

    private fun refusedFrom(farFromTheNotice: String, save: String = "Salvar") = repeat(2) { attempt ->
        compose.onAllNodes(hasText(farFromTheNotice, substring = true) or hasContentDescription(farFromTheNotice, substring = true)).onLast().performScrollTo()
        s.idle()
        if (attempt > 0) notice().assertIsNotDisplayed()
        s.clickLast(save)
        s.idle(1_000)
        notice().assertIsDisplayed()
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) alergênicos e dietas - a recusa ao salvar vem para a vista, a cada tentativa (DIV-2651)`() {
        s.allergens("alimento-pao-de-queijo-da-vo")
        refusedFrom("Vegana")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-002) alergias - a recusa ao salvar vem para a vista, a cada tentativa (DIV-2651)`() {
        s.allergies()
        s.click("Amendoim")
        refusedFrom("Leite")
    }

    @Test
    fun `(RF-ALI-MACRO-002) meta - o que falta preencher vem para a vista, a cada tentativa (DIV-2651)`() {
        s.noTarget().targetsEdit()
        repeat(2) {
            compose.onNodeWithText("Calorias e %").performScrollTo()
            s.click("Salvar")
            s.idle(1_000)
            compose.onNodeWithText("pelo menos um macro", substring = true).assertIsDisplayed()
        }
    }

    @Test
    fun `(RF-ALI-MACRO-009) meta em calorias e % - as calorias fora do limite vêm para a vista, a cada tentativa (DIV-2651)`() {
        s.targetsEdit()
        s.click("Calorias e %")
        s.type("Calorias por dia", "100")
        repeat(2) {
            compose.onNodeWithContentDescription("Gordura", substring = true).performScrollTo()
            s.idle()
            compose.onNodeWithContentDescription("Calorias por dia", substring = true).assertIsNotDisplayed()
            s.click("Salvar")
            s.idle(1_000)
            compose.onNodeWithContentDescription("Calorias por dia", substring = true).assertIsDisplayed().assertIsFocused()
        }
    }

    @Test
    fun `(RF-ALI-DIARIO-003) Quanto - a recusa ao registrar vem para a vista, a cada tentativa (DIV-2651)`() {
        s.add(meal = "lunch")
        s.openFood("banana", "Banana")
        refusedFrom("Quanto?", "Registrar")
    }

    @Test
    fun `(RF-ALI-DIARIO-007) calorias rápidas - a recusa ao registrar vem para a vista, a cada tentativa (DIV-2651)`() {
        s.add(meal = "lunch")
        s.click("Calorias rápidas")
        s.type("Calorias", "250")
        refusedFrom("Calorias, kcal", "Registrar")
    }

    @Test
    fun `(RF-ALI-DIARIO-007) calorias rápidas - o que falta preencher vem para a vista (DIV-2651)`() {
        s.add(meal = "lunch")
        s.click("Calorias rápidas")
        compose.onNodeWithContentDescription("Gordura", substring = true).performScrollTo()
        s.idle()
        compose.onNodeWithContentDescription("Calorias, kcal", substring = true).assertIsNotDisplayed()
        s.clickLast("Registrar")
        s.idle(1_000)
        compose.onNodeWithContentDescription("Calorias, kcal", substring = true).assertIsDisplayed().assertIsFocused()
    }

    @Test
    fun `(RF-ALI-DIARIO-008) alterar registro - a recusa ao salvar vem para a vista, a cada tentativa (DIV-2651)`() {
        s.editEntry(s.logged().first { it.kind == EntryKind.Food }.entryId)
        s.type("Quantidade", "7")
        refusedFrom(" · G ")
    }

    @Test
    fun `(RF-ALI-DIARIO-006) comi o planejado - a recusa ao registrar vem para a vista, a cada tentativa (DIV-2651)`() {
        val dish = PlannedMeal(Meal.Dinner, "receita-omelete-de-legumes", "Omelete de legumes", 1.25, 512.5)
        s.world.state.diary.planned["guilherme"] = mapOf(DIARY_TODAY to List(4) { dish })
        s.diary()
        s.click("Comi o planejado")
        refusedFrom("Registrar tudo", "Registrar tudo")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-005) novo alimento - o primeiro campo a corrigir vem para a vista, a cada tentativa (DIV-1163)`() {
        s.form()
        repeat(2) {
            compose.onNodeWithContentDescription("Sódio", substring = true).performScrollTo()
            s.idle()
            compose.onNodeWithContentDescription("Nome", substring = true).assertIsNotDisplayed()
            s.click("Salvar")
            s.idle(1_000)
            compose.onNodeWithContentDescription("Nome", substring = true).assertIsDisplayed().assertIsFocused()
        }
    }
}
