package com.myfamilypal.app.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.StateRestorationTester
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals

/**
 * What a screen keeps in memory is for the account it was opened with (RN-IDF-AUTH-007, DIV-2772): the real shell, with its
 * stacks and ViewModels, over three small screens. The talk stands for the conversation with the assistant.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class AccountChangeTest {
    @get:Rule val compose = createComposeRule()

    class Talk : ViewModel() {
        var said by mutableStateOf("nothing")
    }

    private val screens = NavEntryInstaller { scope ->
        with(scope) {
            entry<MfpRoute.AccountStart> { Text("start") }
            entry<MfpRoute.Home> {
                val navigator = LocalMfpNavigator.current
                Button({ navigator.navigate(MfpRoute.Assistant) }) { Text("open talk") }
            }
            entry<MfpRoute.Assistant> {
                val talk = viewModel { Talk() }
                Button({ talk.said = "weight of A" }) { Text("talk: ${talk.said}") }
            }
            entry<MfpRoute.AccountPassword> {
                val form = viewModel { Talk() }
                Button({ form.said = "password of A" }) { Text("form: ${form.said}") }
            }
            entry<MfpRoute.Invite> {
                val navigator = LocalMfpNavigator.current
                // As "Ir para o início do app" and, accepted, the invite (DIV-2761).
                Column {
                    Button({ navigator.reset(MfpRoute.Home) }) { Text("to the app") }
                    Button({ navigator.back() }) { Text("leave the invite") }
                }
            }
        }
    }

    private var user by mutableStateOf<String?>("a")
    private var link by mutableStateOf<MfpRoute?>(null)
    private val restoration by lazy { StateRestorationTester(compose) }

    /** The app of A, with the talk open and something in it. */
    private fun talkOfA() {
        link = MfpRoute.Invite("first")
        restoration.setContent {
            MfpTheme { MfpApp(setOf(screens), userId = user, deepLink = link, onDeepLinkConsumed = { link = null }) }
        }
        tap("to the app")
        tap("open talk")
        tap("talk: nothing")
        sees("talk: weight of A")
    }

    private fun tap(text: String) = compose.onNodeWithText(text).performClick()
    private fun sees(text: String) = assertEquals(1, compose.onAllNodes(hasText(text)).fetchSemanticsNodes().size, text)

    private fun openInvite() {
        link = MfpRoute.Invite("second")
        compose.waitForIdle()
        sees("leave the invite")
    }

    /** What the first account said is not below the invite, where the system's back goes. */
    private fun nothingBelowTheInvite() {
        tap("leave the invite")
        assertEquals(0, compose.onAllNodes(hasText("talk: ", substring = true)).fetchSemanticsNodes().size)
        sees("leave the invite")
        tap("to the app")
        tap("open talk")
        sees("talk: nothing")
    }

    @Test
    fun `(RN-IDF-AUTH-007) the account leaves with an invite open - none of its screens is below`() {
        talkOfA()
        openInvite()
        user = null
        compose.waitForIdle()
        nothingBelowTheInvite()
    }

    @Test
    fun `(RN-IDF-AUTH-007) another account signs in on the invite - none of the screens of the first is below`() {
        talkOfA()
        openInvite()
        user = null
        compose.waitForIdle()
        user = "b"
        compose.waitForIdle()
        nothingBelowTheInvite()
    }

    @Test
    fun `(RN-IDF-AUTH-007) the change reaches the app at once, back from the sign-in page - none of the screens of the first is below`() {
        talkOfA()
        openInvite()
        user = "b"
        compose.waitForIdle()
        nothingBelowTheInvite()
    }

    @Test
    fun `(RN-IDF-AUTH-007) the password form of the first account, also an entry screen, is not below the invite`() {
        talkOfA()
        link = MfpRoute.AccountPassword
        compose.waitForIdle()
        tap("form: nothing")
        sees("form: password of A")
        openInvite()
        user = null
        compose.waitForIdle()
        user = "b"
        compose.waitForIdle()
        tap("leave the invite")
        assertEquals(0, compose.onAllNodes(hasText("form: ", substring = true)).fetchSemanticsNodes().size)
        sees("leave the invite")
    }

    @Test
    fun `(RN-IDF-AUTH-007) another account with no invite open - the app starts over`() {
        talkOfA()
        user = "b"
        compose.waitForIdle()
        sees("start")
    }

    @Test
    fun `(RN-IDF-AUTH-007) the same account leaves the invite - what was said is still there`() {
        talkOfA()
        openInvite()
        tap("leave the invite")
        sees("talk: weight of A")
    }

    @Test
    fun `(RN-IDF-AUTH-007) another account signs in with the app closed meanwhile - none of the screens of the first comes back`() {
        talkOfA()
        openInvite()
        user = "b"
        restoration.emulateSavedInstanceStateRestore()
        nothingBelowTheInvite()
    }
}
