package com.myfamilypal.feature.workouts

import androidx.activity.ComponentActivity
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** RF-APP-NAV-009 in Treinos: the system back leaves a day for the overview before it leaves the destination (DIV-2177). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfAppNav009Test {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()
    private val x by lazy { LibraryScreens(compose) }
    private val dispatcher get() = compose.activity.onBackPressedDispatcher

    private fun back() {
        compose.runOnIdle { dispatcher.onBackPressed() }
        compose.waitForIdle()
    }

    @Test
    fun `(RF-APP-NAV-009) C04 Voltar do Android no detalhe de um treino mostra a visao geral`() {
        x.plan()
        assertFalse("on the overview, back belongs to the navigation", dispatcher.hasEnabledCallbacks())
        x.tap("Pernas 1")
        x.sees("Iniciar este treino")
        assertTrue(dispatcher.hasEnabledCallbacks())
        back()
        x.doesNotSee("Iniciar este treino")
        x.sees("Pernas 1")
        assertFalse("the next back belongs to the navigation again", dispatcher.hasEnabledCallbacks())
    }

    @Test
    fun `(RF-APP-NAV-009) C04 Voltar de um treino livre, sem plano, tira o botao de iniciar o treino (DIV-2294)`() {
        x.world.store.archive(com.myfamilypal.feature.workouts.fake.FakeHealthStore.GUILHERME)
        x.plan()
        x.doesNotSee("Iniciar este treino")
        x.tap("Pernas 1")
        x.sees("Iniciar este treino")
        back()
        x.sees("Pernas 1")
        x.doesNotSee("Iniciar este treino")
    }

    @Test
    @Config(qualifiers = "pt-rBR-w1000dp-h2000dp")
    fun `(RF-APP-NAV-009) C04 Com os dois paineis lado a lado, o voltar e da navegacao`() {
        x.plan()
        x.tap("Pernas 1")
        x.label("Ações do treino").assertExists()
        assertFalse(dispatcher.hasEnabledCallbacks())
    }
}
