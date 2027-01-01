package com.myfamilypal.app.ui

import android.os.Looper
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Text
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.viewmodel.navigation3.rememberViewModelStoreNavEntryDecorator
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberSaveableStateHolderNavEntryDecorator
import androidx.navigation3.ui.NavDisplay
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AppNotice
import com.myfamilypal.core.navigation.AppNotices
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.PickedFoods
import com.myfamilypal.feature.foods.adapters.inbound.AddFoodRoute
import com.myfamilypal.feature.foods.adapters.inbound.AddFoodViewModel
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.adapters.inbound.FoodsChanges
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.fake.FAKE_DIARY_NOW
import com.myfamilypal.feature.foods.fake.FakeFoodsGateway
import com.myfamilypal.feature.foods.fake.FakeFoodsState
import com.myfamilypal.feature.foods.fake.FakePersona
import kotlinx.coroutines.CompletableDeferred
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.Duration
import kotlin.test.assertEquals

/**
 * The answer of "Registrar" when the person is not looking at the search: on its way out, with the real animation of the
 * app's `NavDisplay`, a frame at a time, or with the app itself in the background or turned.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class LogWhileLeavingMockedTest {
    @get:Rule val app = createAndroidComposeRule<ComponentActivity>()

    private val reading = CompletableDeferred<Unit>()
    private val real = FakeFoodsGateway(FakeFoodsState(FakePersona.Adult))
    private val gateway = object : FoodsGateway by real {
        override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> {
            reading.await()
            return real.getDietaryRestrictions(familyId, memberId)
        }
    }
    private val stack = mutableStateListOf<NavKey>(MfpRoute.Diary(), MfpRoute.Foods)
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { stack.add(route) }
        override fun back() { stack.removeAt(stack.lastIndex) }
    }

    private val notices = AppNotices()
    private val told = mutableListOf<AppNotice>()
    private val viewModel = AddFoodViewModel(DiaryUseCases(gateway) { FAKE_DIARY_NOW }, FoodsUseCases(gateway), FoodsChanges(), PickedFoods(), notices)

    private fun draw() {
        app.activityRule.scenario.onActivity { activity ->
            activity.setContent {
                LaunchedEffect(Unit) { notices.notices.collect { told += it } }
                CompositionLocalProvider(LocalMfpNavigator provides navigator) {
                    MfpTheme {
                        NavDisplay(
                            stack,
                            onBack = navigator::back,
                            entryDecorators = listOf(rememberSaveableStateHolderNavEntryDecorator(), rememberViewModelStoreNavEntryDecorator()),
                            entryProvider = entryProvider {
                                entry<MfpRoute.Diary> { Text("the diary") }
                                entry<MfpRoute.Foods> { AddFoodRoute("guilherme", "2026-12-12", "breakfast", null, viewModel) }
                            },
                        )
                    }
                }
            }
        }
        app.waitForIdle()
    }

    /** "Registrar" of a food with something the person cannot eat; the service has not answered yet. */
    private fun log() {
        draw()
        val search = hasContentDescription("Buscar alimento ou receita", substring = true)
        app.onAllNodes(search and hasSetTextAction()).onFirst().performTextReplacement("iogurte")
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(500))
        app.onAllNodesWithText("Iogurte natural integral").onFirst().performClick()
        app.onAllNodesWithText("Registrar").onFirst().performClick()
        app.waitForIdle()
    }

    private fun answer() {
        app.runOnUiThread { reading.complete(Unit) }
        app.waitForIdle()
    }

    private fun questions() = app.onAllNodesWithText("mesmo assim?", substring = true).fetchSemanticsNodes().size

    /** What the app said over the open screen, with the answer [wait] ms after the person left the search. */
    private fun told(wait: Long): Int {
        log()
        app.onAllNodesWithContentDescription("Voltar").onFirst().performClick()
        app.waitForIdle()
        app.mainClock.autoAdvance = false
        app.runOnUiThread { navigator.back() }
        Snapshot.sendApplyNotifications()
        repeat(2) { app.mainClock.advanceTimeByFrame() }
        app.mainClock.advanceTimeBy(wait)
        app.runOnUiThread { reading.complete(Unit) }
        app.mainClock.advanceTimeBy(2_000)
        app.mainClock.autoAdvance = true
        app.waitForIdle()
        return told.size
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C02 a resposta chega no começo da troca de tela - o aviso aparece na tela aberta`() = assertEquals(1, told(wait = 100))

    @Test
    fun `(RF-ALI-DIARIO-021) C02 a resposta chega no fim da troca de tela - o aviso aparece na tela aberta`() = assertEquals(1, told(wait = 600))

    @Test
    fun `(RF-ALI-DIARIO-021) C02 a resposta chega com a outra tela já parada - o aviso aparece nela`() = assertEquals(1, told(wait = 1_500))

    @Test
    fun `(RF-ALI-DIARIO-021) C02 o app vai ao fundo e volta sem sair da busca - pergunta na busca, sem aviso`() {
        log()
        app.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        app.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        answer()
        assertEquals(1 to 0, questions() to told.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C02 a resposta chega com o app pausado - a pergunta espera a volta, sem aviso`() {
        log()
        app.activityRule.scenario.moveToState(Lifecycle.State.STARTED)
        reading.complete(Unit)
        shadowOf(Looper.getMainLooper()).idle()
        app.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        app.waitForIdle()
        assertEquals(1 to 0, questions() to told.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C02 girar o aparelho não é sair da busca - nenhum aviso`() {
        log()
        app.activityRule.scenario.recreate()
        draw()
        answer()
        assertEquals(0, told.size)
    }
}
