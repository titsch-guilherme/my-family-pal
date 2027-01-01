package com.myfamilypal.feature.menu

import android.app.Application
import android.content.ComponentName
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.menu.adapters.inbound.MenuMealRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuMealViewModel
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.Slot
import kotlinx.coroutines.CompletableDeferred
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** The device turned while a command is being sent: its end closes the sheet (DIV-2477). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class MenuRotationTest {
    private class Slow(private val real: MenuGateway) : MenuGateway by real {
        val answer = CompletableDeferred<Unit>()
        override suspend fun duplicateMeal(familyId: String, menuId: String, from: Slot, to: List<Slot>): MfpResult<Unit> {
            answer.await()
            return real.duplicateMeal(familyId, menuId, from, to)
        }
    }

    private lateinit var slow: Slow
    private val app = createAndroidComposeRule<MenuTurnedActivity>()

    private val prepared = object : ExternalResource() {
        override fun before() {
            val context = ApplicationProvider.getApplicationContext<Application>()
            shadowOf(context.packageManager).addActivityIfNotPresent(ComponentName(context, MenuTurnedActivity::class.java))
            val world = MenuWorld { Slow(it).also { g -> slow = g } }.withDraft()
            val vm = MenuMealViewModel(world.useCases, world.changes, world.pickedFoods)
            MenuTurnedActivity.screen = { CompositionLocalProvider(LocalMfpNavigator provides world.navigator) { MfpTheme { MenuMealRoute(NEXT_WEEK.toString(), Meal.Dinner.wire, vm) } } }
        }
    }

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(prepared).around(app)

    private fun tap(text: String) {
        app.onNodeWithText(text).performScrollTo().performClick()
        app.waitForIdle()
    }

    @Test
    fun `(RF-ALI-CARDAPIO-006) Girar enquanto a refeição repetida é enviada - a folha fecha no fim`() {
        tap("Repetir em outros dias")
        tap("Terça, 15")
        tap("Repetir em 1 dia")
        app.activityRule.scenario.recreate()
        app.waitForIdle()
        app.onNodeWithText("Repetir o jantar de segunda em").assertExists()
        slow.answer.complete(Unit)
        app.waitForIdle()
        app.onNodeWithText("Repetir o jantar de segunda em").assertDoesNotExist()
        assert(app.onAllNodesWithText("Repetir em outros dias").fetchSemanticsNodes().isNotEmpty())
    }
}

class MenuTurnedActivity : ComponentActivity() {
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
