package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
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
 * RF-SAU-OBJETIVO-007, mocked layer (DEC-261): the goals of a dependent, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauObjetivo007Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauObjetivo007ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-OBJETIVO-007) C01 Responsável cria o objetivo - created for Theo, without his approval`() {
        val app = HealthScreens(compose)
        app.goals("theo")
        app.tap("Novo objetivo para o Theo")
        app.tap("Entendi")
        app.tap("Peso corporal")
        app.tap("Continuar")
        app.type("Valor de partida", "50")
        app.type("Alvo", "56")
        app.type("Nome do objetivo", "Ganhar massa: 56 kg")
        app.tap("Criar objetivo")
        val goal = app.state.goals.single { it.title == "Ganhar massa: 56 kg" }
        assertEquals("theo", goal.memberId)
        assertEquals(GoalStatus.Active, goal.status)
        assertEquals("guilherme", app.state.entries.single { it.memberId == "theo" && it.value == 50.0 }.authorId)
        app.sees("Ganhar massa: 56 kg")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C01 Responsável cria o objetivo - whose data it is stays to choose with more than one person`() {
        val app = HealthScreens(compose)
        app.goals()
        assertTrue(app.hasControl("Você") && app.hasControl("Theo"))
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C02 Aviso de saúde - before creating, the app does not replace a professional`() {
        val app = HealthScreens(compose)
        app.goals("theo")
        app.seesPart("Você é responsável por ele")
        app.tap("Novo objetivo para o Theo")
        app.sees("Antes de criar um objetivo para o Theo")
        app.seesPart("não substitui a orientação")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C02 Aviso de saúde - also when the goal starts from a measure (DIV-2298)`() {
        val app = withWaistOfTheo()
        app.measure("circumference-waist", "theo")
        app.tap("Criar objetivo de cintura")
        app.follow()
        app.sees("Antes de criar um objetivo para o Theo")
        app.doesNotSee("Valor de partida")
        app.tap("Entendi")
        // The measure that was chosen is kept: the creation goes on from the values, with the latest entry.
        app.field("Valor de partida").assertTextContains("70,5")
        app.type("Alvo", "68")
        app.tap("Criar objetivo")
        assertEquals("theo", app.state.goals.single { it.target == 68.0 }.memberId)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C02 Aviso de saúde - Cancelar from a measure creates nothing and stays on the list (DIV-2298)`() {
        val app = withWaistOfTheo()
        app.measure("circumference-waist", "theo")
        app.tap("Criar objetivo de cintura")
        app.follow()
        app.tap("Cancelar")
        app.doesNotSee("Antes de criar um objetivo", "Valor de partida")
        app.sees("Novo objetivo para o Theo")
    }

    private fun withWaistOfTheo() = HealthScreens(compose, World {
        entries += entries.first { it.metric == FakeState.WAIST }.copy(id = "e-theo-waist", memberId = "theo", value = 70.5)
    })

    @Test
    fun `(RF-SAU-OBJETIVO-007) C03 Dependente com conta vinculada - Theo sees and changes his goals`() {
        val app = HealthScreens(compose, World(viewer = "theo"))
        app.goals()
        app.sees("Nadar 50 m contínuos")
        // Only him to choose: "De quem são os dados" is not there (RN-SAU-OBJETIVO-008).
        assertFalse(app.hasControl("Você"))
        app.goal("g-theo-swim")
        app.tap("Mais ações")
        app.tap("Editar nome, alvo ou prazo")
        // The health warning is the guardian's: Theo edits his own goal without it (DEC-643, DIV-170).
        app.doesNotSee("Antes de criar um objetivo", "Entendi")
        app.type("Alvo", "60")
        app.tap("Salvar")
        assertEquals(60.0, app.world.goal("g-theo-swim").target)
        app.sees("60 m")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-007) C03 Dependente com conta vinculada - Theo creates a goal without the guardian's warning`() {
        val app = HealthScreens(compose, World(viewer = "theo"))
        app.goals()
        app.tap("Novo objetivo")
        app.doesNotSee("Antes de criar um objetivo", "Entendi")
        app.sees("Peso corporal", "Desempenho")
    }
}
