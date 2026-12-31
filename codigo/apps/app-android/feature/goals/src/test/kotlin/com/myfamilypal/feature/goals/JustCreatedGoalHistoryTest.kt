package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The history of a goal the read does not bring yet (RF-SAU-PROGRESSO-005): the app shows the goal it has just saved. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class JustCreatedGoalHistoryTest {
    @get:Rule val compose = createComposeRule()

    /** The read model without the goal just created nor its first entry. */
    private class Late(val inner: HealthGateway) : HealthGateway by inner {
        val hidden = mutableSetOf<String>()

        override suspend fun createGoal(command: CreateGoalCommand) = inner.createGoal(command).also { if (it is MfpResult.Success) hidden += it.value }

        override suspend fun snapshot() = inner.snapshot().map { s ->
            val starts = s.goals.filter { it.id in hidden }.map { it.initialEntryId }.toSet()
            s.copy(goals = s.goals.filter { it.id !in hidden }, entries = s.entries.filter { it.id !in starts }.map { it.copy(goalIds = emptySet()) })
        }

        override suspend fun goalEntries(goal: Goal): MfpResult<Set<String>> = MfpResult.Failure(MfpError.NotFound("goal-not-found"))
    }

    private fun open(measured: Boolean): HealthScreens {
        val world = World(service = { Late(it) }) {
            goals.removeAll { it.id == "g-waist" }
            if (!measured) entries.removeAll { it.metric.key == FakeState.WAIST.key }
        }
        val app = HealthScreens(compose, world)
        val id = runBlocking { world.useCases.createGoal(CreateGoalCommand("guilherme", GoalType.BodyMeasure, FakeState.WAIST, "Cintura 88", 90.5, 88.0, null)).ok() }
        app.goal(id)
        return app
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) objetivo recem-criado mostra os registros anteriores e Tudo abre`() {
        val app = open(measured = true)
        app.sees("91,2 cm")
        app.tap("Tudo")
        app.sees("91,2 cm")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) objetivo recem-criado de uma medida sem registro nao fecha o app em Tudo`() {
        val app = open(measured = false)
        app.tap("Tudo")
        app.sees("Tudo")
    }
}
