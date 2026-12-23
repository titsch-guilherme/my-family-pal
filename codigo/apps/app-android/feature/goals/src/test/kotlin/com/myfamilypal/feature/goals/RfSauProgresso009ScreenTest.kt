package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import kotlin.test.assertEquals
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-009, mocked layer (DEC-261): goals, entries and measures drawn in lb and in over the in-memory service,
 * in Portuguese on a phone. The rules alone are in [RfSauProgresso009Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauProgresso009ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Before fun imperial() = UnitsInUse.set(UnitChoice.Imperial)

    @After fun back() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-SAU-PROGRESSO-009) C01 Objetivo de peso em libras - the title as written, the values in lb`() {
        val app = HealthScreens(compose)
        app.goals()
        // 81,4 kg and 3,4 kg to go.
        app.sees("Chegar a 78 kg", "faltam 7,5 lb")
        app.seesPart("179,5")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-009) C02 Registrar peso em libras - typed in lb, kept in kg`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("Registrar peso")
        app.type("Peso", "180")
        app.tap("Salvar registro")
        assertEquals(app.state.today, app.state.entries.single { it.value == 81.65 }.date)
        app.sees("180,0 lb")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-009) C03 Medidas em polegadas`() {
        val app = HealthScreens(compose)
        app.measure("circumference-waist")
        // 90,5 cm
        app.seesPart("35,6 in")
        app.doesNotSee("90,5 cm")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-009) C05 Criar objetivo em libras - title in lb, target kept in kg`() {
        val app = HealthScreens(compose, World(viewer = "m-marina1"))
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Peso corporal")
        app.tap("Continuar")
        app.type("Valor de partida", "190")
        app.type("Alvo", "170")
        app.field("Nome do objetivo").assertTextContains("Chegar a 170 lb")
        app.tap("Criar objetivo")
        val goal = app.state.goals.single { it.memberId == "m-marina1" }
        assertEquals("Chegar a 170 lb", goal.title)
        assertEquals(77.11, goal.target)
        assertEquals(listOf(86.18), app.state.entries.filter { it.memberId == "m-marina1" }.map { it.value })
    }
}
