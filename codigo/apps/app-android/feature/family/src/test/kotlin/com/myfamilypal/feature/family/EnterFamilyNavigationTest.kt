package com.myfamilypal.feature.family

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpNavState
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.InviteRoute
import com.myfamilypal.feature.family.adapters.inbound.InviteViewModel
import com.myfamilypal.feature.family.fake.FakeFamilyGateway.FakeState.Companion.PEDRO_TOKEN
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** Who enters a family starts the app over: a screen left open below would still show the data of the family before. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class EnterFamilyNavigationTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-IDF-CONVITE-013) C02 the screens of the family before do not stay open below the Home (DIV-2761)`() {
        val w = World("u-casey")
        runBlocking { w.useCases.createFamily("Família de Casey") }
        val vm = InviteViewModel(w.useCases, w.session, testConfig)
        show(MfpRoute.Invite(PEDRO_TOKEN)) { InviteRoute(PEDRO_TOKEN, viewModel = vm) }
        vm.switchAndAccept()
        compose.waitForIdle()
        assertEquals("f-1", w.state.users.getValue("u-casey").familyId)
        startsOver()
    }

    @Test
    fun `(RF-IDF-FAMILIA-001) who creates a family after leaving another does not find its screens either (DIV-2761)`() {
        val w = World("u-casey")
        val vm = CreateFamilyViewModel(w.useCases, w.session)
        show(MfpRoute.FamilyCreate) { CreateFamilyRoute(vm) }
        vm.setName("Família de Casey")
        vm.create()
        compose.waitForIdle()
        assertNotNull(w.state.users.getValue("u-casey").familyId)
        startsOver()
    }

    @Test
    fun `(RN-IDF-AUTH-007) the session ends with the question of the invite open - nothing names the family any more (DIV-2773)`() {
        val w = World("u-casey")
        runBlocking { w.useCases.createFamily("Casa da Casey") }
        val vm = InviteViewModel(w.useCases, w.session, testConfig)
        show(MfpRoute.Invite(PEDRO_TOKEN)) { InviteRoute(PEDRO_TOKEN, viewModel = vm) }
        val text = { id: Int -> ApplicationProvider.getApplicationContext<Context>().getString(id) }
        compose.onNodeWithText(text(R.string.accept_switch)).performClick()
        compose.waitForIdle()
        val named = { compose.onAllNodesWithText("Casa da Casey", substring = true).fetchSemanticsNodes().size }
        assertTrue(named() > 1)
        runBlocking { w.session.signOut() }
        compose.waitForIdle()
        assertEquals(0, named())
        compose.onNodeWithText(text(R.string.accept_sign_in_and_accept)).assertExists()
    }

    private val nav = MfpNavState(MfpRoute.Home)

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) = nav.navigate(route)
        override fun back() { nav.back() }
        override fun replace(route: MfpRoute) = nav.replace(route)
        override fun reset(route: MfpRoute) = nav.reset(route)
    }

    /** [screen] over the app, with the shopping list and the goals of the family before left open. */
    private fun show(route: MfpRoute, screen: @Composable () -> Unit) {
        nav.navigate(MfpRoute.ShoppingList)
        nav.navigate(MfpRoute.Goals)
        nav.navigate(route)
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { screen() } } }
        compose.waitForIdle()
    }

    private fun startsOver() {
        assertEquals(MfpRoute.Home, nav.top)
        assertEquals(emptyList(), nav.stackOf(MfpDestination.Nutrition))
        assertEquals(emptyList(), nav.stackOf(MfpDestination.Health))
    }
}
