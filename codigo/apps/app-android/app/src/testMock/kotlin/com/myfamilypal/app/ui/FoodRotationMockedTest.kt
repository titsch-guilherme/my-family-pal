package com.myfamilypal.app.ui

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.hasAnySibling
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performClick
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextReplacement
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.rules.ActivityScenarioRule
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowNetworkCapabilities

private typealias FoodApp = AndroidComposeTestRule<ActivityScenarioRule<MainActivity>, MainActivity>

/**
 * What the person was doing in the diary and in "Adicionar alimento" stays when the system recreates the activity: the
 * device turned, or another font size (DIV-2477). The whole app of the mock variant, because the activity is the one
 * that keeps what the screens had.
 */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class FoodRotationMockedTest {
    private val app: FoodApp = createAndroidComposeRule<MainActivity>()

    /** Persona and a validated network, before the Compose rule opens the Activity: the app starts online. */
    private val launch = object : ExternalResource() {
        override fun before() {
            MockLaunch.persona = "admin"
            val manager = ApplicationProvider.getApplicationContext<Context>().getSystemService(ConnectivityManager::class.java)
            val caps = ShadowNetworkCapabilities.newInstance()
            shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            shadowOf(caps).addCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
            shadowOf(manager).setNetworkCapabilities(manager.activeNetwork, caps)
        }
    }

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(launch).around(app)

    private fun see(matcher: SemanticsMatcher) = app.waitUntilAtLeastOneExists(matcher, WAIT)

    private fun see(text: String) = see(hasText(text))

    private fun tap(text: String) {
        see(text)
        app.onAllNodesWithText(text).onFirst().performClick()
    }

    private fun signIn() {
        tap("Continuar com Google")
        app.waitUntilDoesNotExist(hasText("Continuar com Google"), WAIT)
    }

    private val field = hasSetTextAction()

    private fun labelled(label: String) = field and (hasText(label, substring = true) or hasContentDescription(label, substring = true))

    private fun type(label: String, text: String) {
        see(labelled(label))
        app.onAllNodes(labelled(label)).onFirst().performTextReplacement(text)
        app.waitForIdle()
    }

    private fun typed(label: String): String {
        see(labelled(label))
        return app.onAllNodes(labelled(label)).onFirst().fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text.orEmpty()
    }

    private fun openDiary() {
        signIn()
        tap("Alimentação")
        tap("Diário")
        see(hasContentDescription("Consumido 1.247 de 2.200 kcal"))
    }

    private fun openAdd() {
        openDiary()
        app.onAllNodes(hasText("Adicionar") and hasAnySibling(hasText("Copiar de outro dia"))).onFirst().performScrollTo().performClick()
        see("Calorias rápidas")
    }

    private fun turn() = recreated { RuntimeEnvironment.setQualifiers("+w844dp-h390dp-land") }

    private fun biggerFont() = recreated { RuntimeEnvironment.setFontScale(2f) }

    private fun recreated(change: () -> Unit) {
        change()
        app.activityRule.scenario.recreate()
        app.waitForIdle()
    }

    @Test
    fun `(RF-ALI-DIARIO-005) Girar com a quantidade digitada em Quanto - the food stays open with what was typed`() = keepsHowMuch(::turn)

    @Test
    fun `(RF-ALI-DIARIO-005) Mudar a letra com a quantidade digitada em Quanto - the food stays open with what was typed`() = keepsHowMuch(::biggerFont)

    private fun keepsHowMuch(change: () -> Unit) {
        openAdd()
        val apple = hasText("1 média · 95 kcal")
        see(apple)
        app.onAllNodes(apple).onFirst().performScrollTo().performClick()
        type("Quanto?", "7")
        change()
        assertEquals("7", typed("Quanto?"))
    }

    @Test
    fun `(RF-ALI-DIARIO-007) Girar com as calorias rápidas digitadas - they stay, also after an earlier log`() {
        openAdd()
        tap("Calorias rápidas")
        type("Calorias", "89")
        tap("Registrar")
        // The screen knows of a log already made: drawing it again does not close what was opened after it.
        tap("Calorias rápidas")
        type("Calorias", "120")
        type("Proteína", "4")
        turn()
        assertEquals("120", typed("Calorias"))
        assertEquals("4", typed("Proteína"))
    }

    @Test
    fun `(DIV-2477) Girar com Cadastrar aberto em Adicionar alimento - the window stays`() {
        openAdd()
        tap("Cadastrar")
        see("Novo alimento")
        turn()
        see("Novo alimento")
    }

    @Test
    fun `(DIV-2477) Girar com as ações de um item do Diário abertas - the window stays`() {
        openDiary()
        app.onAllNodes(hasText("Pão italiano")).onFirst().performScrollTo().performClick()
        see("Remover")
        turn()
        see("Remover")
    }

    @Test
    fun `(RF-ALI-DIARIO-006) Girar com Comi o planejado aberto - the sheet stays with the quantity typed`() = keepsPlanned(::turn)

    @Test
    fun `(RF-ALI-DIARIO-006) Mudar a letra com Comi o planejado aberto - the sheet stays with the quantity typed`() = keepsPlanned(::biggerFont)

    private fun openPlanned() {
        openDiary()
        app.onAllNodes(hasText("Comi o planejado") and hasClickAction()).onFirst().performScrollTo().performSemanticsAction(SemanticsActions.OnClick)
        see("Registrar tudo")
    }

    private fun keepsPlanned(change: () -> Unit) {
        openPlanned()
        type("Quantidade", "3")
        change()
        see("Registrar tudo")
        assertEquals("3", typed("Quantidade"))
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RNF-USAB-004) Comi o planejado no leitor de tela - fora da folha se ouve Fechar`() {
        openPlanned()
        see(hasContentDescription("Fechar"))
        assertEquals("Compose calls the sheet a spreadsheet in Portuguese", 0, app.onAllNodes(hasContentDescription("planilha", substring = true)).fetchSemanticsNodes().size)
    }

    private companion object {
        const val WAIT = 10_000L
    }
}
