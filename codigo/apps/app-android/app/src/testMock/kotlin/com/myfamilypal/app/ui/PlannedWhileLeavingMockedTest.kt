package com.myfamilypal.app.ui

import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Text
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performSemanticsAction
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
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.foods.adapters.inbound.DiaryRoute
import com.myfamilypal.feature.foods.adapters.inbound.DiaryViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodsChanges
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.fake.FAKE_DIARY_NOW
import com.myfamilypal.feature.foods.fake.FakeFoodsGateway
import com.myfamilypal.feature.foods.fake.FakeFoodsState
import com.myfamilypal.feature.foods.fake.FakePersona
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.flow.MutableStateFlow
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The answer of "Registrar tudo" when the person is not looking at the diary: on its way out, with the real animation of the
 * app's `NavDisplay`, a frame at a time, or with the app itself in the background or turned.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class PlannedWhileLeavingMockedTest {
    @get:Rule val app = createAndroidComposeRule<ComponentActivity>()

    private val reading = CompletableDeferred<Unit>()
    private val real = FakeFoodsGateway(FakeFoodsState(FakePersona.Adult))
    private val gateway = object : FoodsGateway by real {
        override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> {
            reading.await()
            return real.getDietaryRestrictions(familyId, memberId)
        }
    }
    private val stack = mutableStateListOf<NavKey>(MfpRoute.Diary())
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { stack.add(route) }
        override fun back() { stack.removeAt(stack.lastIndex) }
    }

    private val notices = AppNotices()
    private val told = mutableListOf<AppNotice>()
    private val connected = object : ConnectivityMonitor { override val online = MutableStateFlow(true) }
    private val viewModel = DiaryViewModel(DiaryUseCases(gateway) { FAKE_DIARY_NOW }, FoodsUseCases(gateway), FoodsChanges(), connected, notices)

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
                                entry<MfpRoute.Diary> { DiaryRoute(viewModel = viewModel) }
                                entry<MfpRoute.Foods> { Text("another screen") }
                            },
                        )
                    }
                }
            }
        }
        app.waitForIdle()
    }

    /** "Registrar tudo" of the dinner of the menu, with the restrictions still on their way. */
    private fun log() {
        draw()
        tap("Comi o planejado")
        tap("Registrar tudo")
    }

    private fun tap(text: String) {
        app.onAllNodesWithText(text).onFirst().performSemanticsAction(SemanticsActions.OnClick)
        app.waitForIdle()
    }

    private fun answer() {
        app.runOnUiThread { reading.complete(Unit) }
        app.waitForIdle()
    }

    private fun shown(text: String) = app.onAllNodesWithText(text, substring = true).fetchSemanticsNodes().isNotEmpty()

    /** The answer comes [wait] ms after the other screen starts to come in: one message, on that screen. */
    private fun answeredAfter(wait: Long) {
        log()
        app.mainClock.autoAdvance = false
        app.runOnUiThread { navigator.navigate(MfpRoute.Foods) }
        Snapshot.sendApplyNotifications()
        repeat(2) { app.mainClock.advanceTimeByFrame() }
        app.mainClock.advanceTimeBy(wait)
        app.runOnUiThread { reading.complete(Unit) }
        app.mainClock.advanceTimeBy(2_000)
        app.mainClock.autoAdvance = true
        app.waitForIdle()
        assertEquals(1, told.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 a resposta chega com o Diário saindo - um aviso, na outra tela`() = answeredAfter(100)

    @Test
    fun `(RF-ALI-DIARIO-021) C05 a resposta chega no fim da troca de tela - um aviso, na outra tela`() = answeredAfter(600)

    @Test
    fun `(RF-ALI-DIARIO-021) C05 a resposta chega com a outra tela aberta - um aviso, nela`() = answeredAfter(1_500)

    @Test
    fun `(RF-ALI-DIARIO-021) C05 ir ao fundo e voltar não é sair - a folha espera e fecha com a resposta`() {
        log()
        app.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        app.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        assertTrue(shown("Registrar tudo"))
        answer()
        assertEquals(0, told.size)
        assertFalse(shown("Registrar tudo"))
        assertTrue(shown("do cardápio"))
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 girar o aparelho não é sair - a folha fecha com a resposta`() {
        log()
        app.activityRule.scenario.recreate()
        draw()
        answer()
        assertEquals(0, told.size)
        assertFalse(shown("Registrar tudo"))
    }
}
