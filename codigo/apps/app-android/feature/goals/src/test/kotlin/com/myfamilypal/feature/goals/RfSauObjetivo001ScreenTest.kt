package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-OBJETIVO-001, mocked layer (DEC-261): the list of goals of a member, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauObjetivo001Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauObjetivo001ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-OBJETIVO-001) C01 Lista - each active goal with its value, percent and what is missing`() {
        val app = HealthScreens(compose)
        app.goals()
        app.sees("Chegar a 78 kg", "Reduzir a cintura para 86 cm", "58% concluído", "faltam 3,4 kg")
        app.seesPart("81,4", "90,5")
        app.doesNotSee("Chegar a 82 kg", "Supino com 80 kg")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) C02 Sem objetivos - the empty state and the way to create the first`() {
        val app = HealthScreens(compose, World(viewer = "m-marina1"))
        app.goals()
        app.sees("Nenhum objetivo ainda")
        app.tap("Criar o primeiro objetivo")
        app.sees("Novo objetivo")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-001) C03 Outro adulto - Marina sees the goals of Guilherme`() {
        val app = HealthScreens(compose, World(viewer = "m-marina1"))
        app.goals()
        app.tap("Guilherme")
        app.sees("Chegar a 78 kg", "Saúde · Guilherme")
        app.doesNotSee("Nenhum objetivo ainda")
    }
}
