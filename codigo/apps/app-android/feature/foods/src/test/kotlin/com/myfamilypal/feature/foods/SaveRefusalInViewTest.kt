package com.myfamilypal.feature.foods

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotDisplayed
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.TargetsInput
import kotlinx.coroutines.delay
import org.robolectric.annotation.Config
import kotlin.test.Test

/**
 * DIV-2651: "Salvar" is always at hand, so a refusal out of view would look like nothing happened. The service answers
 * after a moment, as the real one does. A short phone, where every page rolls.
 */
@Config(qualifiers = "pt-rBR-w390dp-h400dp-port-notnight-xhdpi")
class SaveRefusalInViewTest : FoodsScreenTest() {
    override fun world() = FoodsWorld { real ->
        object : FoodsGateway by real {
            private suspend fun refuse(): MfpResult<Unit> {
                delay(300)
                return MfpResult.Failure(MfpError.Network())
            }

            override suspend fun setFoodAllergens(familyId: String, foodId: String, allergens: List<String>, notForDiets: List<String>) = refuse()
            override suspend fun setDietaryRestrictions(familyId: String, memberId: String, diet: String?, restrictions: List<String>) = refuse()
            override suspend fun setMemberMacroTargets(familyId: String, memberId: String, targets: TargetsInput) = refuse()
        }
    }

    private fun refusedFrom(farFromTheNotice: String) = repeat(2) { attempt ->
        val place = compose.onNodeWithText(farFromTheNotice, substring = true)
        place.performScrollTo()
        s.idle()
        if (attempt > 0) compose.onNodeWithText("conexão", substring = true).assertIsNotDisplayed()
        s.click("Salvar")
        s.idle(1_000)
        compose.onNodeWithText("conexão", substring = true).assertIsDisplayed()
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
        refusedFrom("lactose")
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
}
