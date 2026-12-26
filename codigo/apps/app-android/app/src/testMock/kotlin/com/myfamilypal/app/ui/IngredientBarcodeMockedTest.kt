package com.myfamilypal.app.ui

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.rules.ActivityScenarioRule
import com.myfamilypal.app.MainActivity
import com.myfamilypal.app.di.MockLaunch
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowNetworkCapabilities

private typealias IngredientApp = AndroidComposeTestRule<ActivityScenarioRule<MainActivity>, MainActivity>

/**
 * "Escolha o ingrediente" by barcode in the whole app of the mock variant: the reader opens over the form and the food
 * found comes back to it (RF-ALI-RECEITA-013, RF-ALI-ALIMENTO-022). Without a camera here, the code is typed.
 */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class IngredientBarcodeMockedTest {
    private val app: IngredientApp = createAndroidComposeRule<MainActivity>()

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

    private fun field(label: String) = hasSetTextAction() and (hasText(label, substring = true) or hasContentDescription(label, substring = true))

    private fun type(label: String, text: String) {
        see(field(label))
        app.onAllNodes(field(label)).onFirst().performTextReplacement(text)
    }

    private fun press(text: String) {
        see(text)
        app.onAllNodesWithText(text).onFirst().performScrollTo().performClick()
    }

    private fun label(text: String) {
        see(hasContentDescription(text))
        app.onAllNodes(hasContentDescription(text)).onFirst().performClick()
    }

    /** From "Escolha o ingrediente" to the code searched. */
    private fun lookUp(code: String) {
        see("Escolha o ingrediente")
        tap("Código de barras")
        tap("Digitar o código")
        type("Código de barras", code)
        tap("Buscar")
    }

    @Test
    fun `(RF-ALI-RECEITA-013) C02 Código digitado - o produto entra na receita, que continua como estava`() {
        signIn()
        tap("Alimentação")
        press("Receitas")
        tap("Adicionar")
        type("Nome", "Curry de grão-de-bico")
        press("Adicionar ingrediente")
        // A code nobody has: giving up the registration goes back to the choice.
        lookUp(UNKNOWN)
        tap("Cadastrar com este código")
        see(field("Porção do rótulo"))
        label("Voltar")
        lookUp(COCONUT_MILK)
        see("Leite de coco")
        type("Quanto?", "200")
        tap("Adicionar")
        see("380 kcal")
        see(hasSetTextAction() and hasText("Curry de grão-de-bico"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-022) C03 Código não encontrado - o produto cadastrado entra no alimento composto`() {
        signIn()
        tap("Alimentação")
        press("Alimentos")
        tap("Adicionar")
        type("Nome", "Iogurte com granola")
        press("Pelos ingredientes")
        press("Adicionar ingrediente")
        lookUp(UNKNOWN)
        tap("Cadastrar com este código")
        see(field("Porção do rótulo"))
        type("Nome", "Granola de pote")
        type("Porção do rótulo", "40")
        type("Carboidrato", "26")
        type("Proteína", "4")
        type("Gordura", "6")
        tap("Salvar")
        see("Granola de pote")
        type("Quanto?", "2")
        tap("Adicionar")
        see("Granola de pote")
        see(hasSetTextAction() and hasText("Iogurte com granola"))
    }

    private companion object {
        const val WAIT = 10_000L
        const val COCONUT_MILK = "7891234500014"
        const val UNKNOWN = "7891000100103"
    }
}
