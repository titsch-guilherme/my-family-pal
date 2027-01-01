package com.myfamilypal.feature.foods

import android.app.Application
import android.content.ComponentName
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextReplacement
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.foods.adapters.inbound.AddFoodRoute
import com.myfamilypal.feature.foods.adapters.inbound.AddFoodViewModel
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodsGateway
import kotlinx.coroutines.CompletableDeferred
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** The device turned while "Registrar" waits for the restrictions: what counts is what the new screen has (DIV-2477). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class FoodsRotationTest {
    private class Slow(private val real: FoodsGateway) : FoodsGateway by real {
        val answer = CompletableDeferred<Unit>()
        override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> {
            answer.await()
            return real.getDietaryRestrictions(familyId, memberId)
        }
        override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> = real.getFood(familyId, foodId)
    }

    private lateinit var slow: Slow
    private lateinit var world: FoodsWorld
    private val app = createAndroidComposeRule<FoodsTurnedActivity>()

    private val prepared = object : ExternalResource() {
        override fun before() {
            val context = ApplicationProvider.getApplicationContext<Application>()
            shadowOf(context.packageManager).addActivityIfNotPresent(ComponentName(context, FoodsTurnedActivity::class.java))
            world = FoodsWorld { Slow(it).also { g -> slow = g } }
            val vm = AddFoodViewModel(world.diary, world.useCases, world.changes, world.pickedFoods, world.notices)
            FoodsTurnedActivity.screen = { CompositionLocalProvider(LocalMfpNavigator provides world.navigator) { MfpTheme { AddFoodRoute("guilherme", "2026-12-12", "snack", null, vm) } } }
        }
    }

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(prepared).around(app)

    private fun quantity(text: String) {
        app.onAllNodes(hasContentDescription("Quanto?", substring = true) and hasSetTextAction()).onFirst().performTextReplacement(text)
        app.waitForIdle()
    }

    @Test
    fun `(RF-ALI-DIARIO-005, RN-ALI-DIARIO-012) Girar com Registrar à espera das restrições e mudar a quantidade - vale a nova`() {
        val before = world.state.diary.entries.map { it.entry.entryId }.toSet()
        app.onAllNodesWithText("1 média · 95 kcal").onFirst().performScrollTo().performClick()
        app.waitForIdle()
        quantity("2")
        app.onAllNodesWithText("Registrar").onLast().performClick()
        app.waitForIdle()
        app.activityRule.scenario.recreate()
        app.waitForIdle()
        quantity("3")
        slow.answer.complete(Unit)
        app.waitForIdle()
        assertEquals(listOf(3.0), world.state.diary.entries.filter { it.entry.entryId !in before }.map { it.entry.quantity })
    }
}

class FoodsTurnedActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(ComposeView(this).apply {
            id = 1
            setContent { screen() }
        })
    }

    companion object {
        lateinit var screen: @Composable () -> Unit
    }
}
