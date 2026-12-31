package com.myfamilypal.feature.goals

import androidx.activity.ComponentActivity
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import java.time.LocalDate
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-OBJETIVO-002, mocked layer (DEC-261): the steps of "Novo objetivo", drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauObjetivo002Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauObjetivo002ScreenTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun `(RF-SAU-OBJETIVO-002) C01 Objetivo de peso - created as active, with the start as the first entry of today`() {
        val app = HealthScreens(compose, World(viewer = "marina"))
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Peso corporal")
        app.tap("Continuar")
        app.type("Valor de partida", "86")
        app.type("Alvo", "78")
        app.date("Prazo", LocalDate.of(2027, 6, 30))
        app.field("Nome do objetivo").assertTextContains("Chegar a 78 kg")
        app.tap("Criar objetivo")
        val goal = app.state.goals.single { it.memberId == "marina" }
        assertEquals("Chegar a 78 kg", goal.title)
        assertEquals(GoalStatus.Active, goal.status)
        assertEquals(LocalDate.of(2027, 6, 30), goal.deadline)
        assertEquals(listOf(86.0 to app.state.today), app.state.entries.filter { it.memberId == "marina" }.map { it.value to it.date })
        app.sees("Chegar a 78 kg")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C02 Medida corporal - the waist chosen from the list names the goal`() {
        val app = HealthScreens(compose, World(viewer = "marina"))
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Medida corporal")
        app.tap("Continuar")
        app.tap("Cintura")
        app.tap("Continuar")
        app.type("Valor de partida", "96")
        app.type("Alvo", "86")
        app.field("Nome do objetivo").assertTextContains("Reduzir a cintura para 86 cm")
        app.tap("Criar objetivo")
        val goal = app.state.goals.single { it.memberId == "marina" }
        assertEquals(CatalogMetric("circumference-waist"), goal.metric)
        assertEquals(86.0, goal.target)
        app.sees("Reduzir a cintura para 86 cm")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C03 Desempenho - free name and unit`() {
        val app = HealthScreens(compose, World(viewer = "marina"))
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Desempenho")
        app.tap("Continuar")
        app.type("Nome do desempenho", "Corrida 5 km")
        app.type("Unidade", "min")
        app.tap("Continuar")
        app.type("Valor de partida", "36")
        app.type("Alvo", "28")
        app.tap("Criar objetivo")
        val goal = app.state.goals.single { it.memberId == "marina" }
        assertEquals(GoalType.Performance, goal.type)
        assertEquals(PerformanceMetric("Corrida 5 km", "min"), goal.metric)
        assertEquals(28.0, goal.target)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C04 Alvo igual ao valor atual - refused with the reason`() {
        val app = HealthScreens(compose, World(viewer = "marina"))
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Peso corporal")
        app.tap("Continuar")
        app.type("Valor de partida", "86")
        app.type("Alvo", "86")
        app.tap("Criar objetivo")
        app.sees("O alvo precisa ser diferente do valor de partida.")
        assertTrue(app.state.goals.none { it.memberId == "marina" })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C05 Dependente com conta vinculada - a new goal only for himself`() {
        val app = HealthScreens(compose, World(viewer = "theo"))
        app.goals()
        app.sees("Nadar 50 m contínuos")
        assertFalse(app.hasControl("Guilherme"))
        assertFalse(app.hasControl("Marina"))
        app.tap("Novo objetivo")
        // The warning of a dependent's goals is the guardian's: Theo goes straight to the type (DEC-643).
        app.doesNotSee("Entendi")
        app.sees("Novo objetivo", "Peso corporal")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C06 Outro objetivo da mesma medida - both goals show the value given`() {
        val app = HealthScreens(compose)
        app.goals()
        app.tap("Novo objetivo")
        app.tap("Peso corporal")
        app.tap("Continuar")
        app.type("Valor de partida", "81")
        app.type("Alvo", "76")
        app.tap("Criar objetivo")
        val other = app.state.goals.single { it.target == 76.0 }
        app.goal(other.id)
        app.sees("81,0 kg")
        app.goal("g-weight")
        app.sees("81,0 kg", "63% concluído")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C07 Voltar um passo - goes back with what was given, and leaves only from the first`() {
        val app = HealthScreens(compose, World(viewer = "marina"))
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Medida corporal")
        app.tap("Continuar")
        app.tap("Cintura")
        app.tap("Continuar")
        app.type("Valor de partida", "96")
        app.type("Alvo", "86")
        app.tap("Voltar")
        app.sees("Cintura")
        app.tap("Continuar")
        app.field("Valor de partida").assertTextContains("96")
        app.field("Alvo").assertTextContains("86")
        repeat(2) { app.tap("Voltar") }
        app.sees("Medida corporal", "Desempenho")
        app.tap("Voltar")
        app.sees("Criar o primeiro objetivo")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C08 Trocar a medida - the start and the target of the other one go away`() {
        val app = HealthScreens(compose, World(viewer = "marina"))
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Desempenho")
        app.tap("Continuar")
        app.type("Nome do desempenho", "Correr")
        app.type("Unidade", "min")
        app.tap("Continuar")
        app.type("Valor de partida", "36")
        app.type("Alvo", "28")
        app.tap("Voltar")
        app.type("Nome do desempenho", " correr")
        app.tap("Continuar")
        app.field("Alvo").assertTextContains("28")
        app.tap("Voltar")
        app.type("Nome do desempenho", "Correr na rua")
        app.tap("Continuar")
        listOf("Valor de partida", "Alvo").forEach { app.field(it).assert(hasText("")) }
        app.doesNotSee("36", "28")
    }

    /** The gesture or button of the phone, not the arrow (DIV-2656). */
    private fun systemBack() {
        compose.runOnIdle { compose.activity.onBackPressedDispatcher.onBackPressed() }
        compose.waitForIdle()
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) C07 Voltar um passo - the system back does it too, with what was typed`() {
        val app = HealthScreens(compose, World(viewer = "marina"))
        fun handled() = compose.runOnIdle { compose.activity.onBackPressedDispatcher.hasEnabledCallbacks() }
        app.goals()
        assertFalse(handled(), "the list leaves the back to the app")
        app.tap("Criar o primeiro objetivo")
        app.tap("Desempenho")
        app.tap("Continuar")
        app.type("Nome do desempenho", "Corrida 5 km")
        app.type("Unidade", "min")
        app.tap("Continuar")
        app.type("Valor de partida", "36")
        app.type("Alvo", "28")
        systemBack()
        app.field("Nome do desempenho").assertTextContains("Corrida 5 km")
        systemBack()
        app.sees("Desempenho")
        app.tap("Continuar")
        app.tap("Continuar")
        app.field("Valor de partida").assertTextContains("36")
        app.field("Alvo").assertTextContains("28")
        repeat(3) { systemBack() }
        app.sees("Criar o primeiro objetivo")
        assertFalse(handled())
    }
}
