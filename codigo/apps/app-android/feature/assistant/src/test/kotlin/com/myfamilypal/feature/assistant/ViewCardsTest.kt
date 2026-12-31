package com.myfamilypal.feature.assistant

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.Role
import com.myfamilypal.feature.assistant.domain.ViewTarget
import com.myfamilypal.feature.assistant.fake.PrototypeViews
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals

/** The cards of data, mocked layer: the real screen over a scripted service, in Portuguese on a phone. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class ViewCardsTest {
    @get:Rule val compose = createComposeRule()

    private fun shown(card: MessagePart.View, workout: ScriptedWorkout = ScriptedWorkout()) = AssistantHarness(
        compose,
        initial = Conversation(
            "c1",
            listOf(
                Message("q", Role.User, MessageState.Complete, listOf(MessagePart.Text("como está meu dia?"))),
                Message("a", Role.Assistant, MessageState.Complete, listOf(MessagePart.Text("Aqui está."), card)),
            ),
        ),
        workout = workout,
    )

    @Test
    fun `(RF-IA-CONVERSA-016) C05 Números vêm do serviço`() {
        val app = shown(PrototypeViews.day)
        for (stat in PrototypeViews.day.stats) app.sees(stat.value, "/ ${stat.goal}")
        for (row in PrototypeViews.day.rows) {
            val node = compose.onNode(hasText(row.title)).assertIsDisplayed().fetchSemanticsNode()
            assertEquals(listOfNotNull(row.title, row.detail ?: "Não registrado", row.trailing), node.config[SemanticsProperties.Text].map { it.text })
        }
        app.tap("Abrir diário")
        assertEquals<List<Any>>(listOf(MfpRoute.Diary()), app.wentTo)
    }

    @Test
    fun `(RF-IA-CONVERSA-016) C06 Cartão de outro membro`() {
        val app = shown(PrototypeViews.dayOfLia)
        app.sees("Lia")
        app.tap("Abrir diário")
        assertEquals<List<Any>>(listOf(MfpRoute.Diary(memberId = "lia")), app.wentTo)
    }

    @Test
    fun `(RF-IA-CONVERSA-016) C07 Sem dados`() {
        val app = shown(PrototypeViews.emptyDay)
        app.sees("Nada registrado hoje.")
        app.doesNotSee("Calorias", "Café da manhã")
        app.hasButton("Abrir diário")
    }

    @Test
    fun `starts the workout of today, for the member of the card`() {
        val workout = ScriptedWorkout()
        val app = shown(PrototypeViews.workoutOfToday.copy(target = ViewTarget("lia", "Lia")), workout)
        app.tap("Começar treino")
        app.tap("Abrir treino")
        assertEquals(listOf<MfpRoute>(MfpRoute.WorkoutEdit("puxar-1")), app.wentTo)
        assertEquals(listOf("start puxar-1 lia null"), workout.done)
    }

    @Test
    fun `offers no way to the measures of another person, which the app cannot open yet`() {
        shown(PrototypeViews.weight.copy(target = ViewTarget("lia", "Lia"))).hasNoButton("Abrir medidas")
    }

    @Test
    fun `opens the measures of the person`() {
        val app = shown(PrototypeViews.weight)
        app.sees("Mais recente", "82,4 kg", "Em 30 dias", "−1,6 kg")
        app.tap("Abrir medidas")
        assertEquals<List<Any>>(listOf(MfpRoute.Measurements), app.wentTo)
    }

    @Test
    fun `teaches an exercise, step by step`() {
        val app = shown(PrototypeViews.guide)
        app.sees("Como fazer", "Dorsal", *PrototypeViews.guide.steps.toTypedArray())
        app.tap("Abrir exercício")
        assertEquals<List<Any>>(listOf(MfpRoute.ExerciseDetail("puxada-na-polia")), app.wentTo)
    }

    @Test
    fun `marks the record and the lack of sync of a workout`() {
        val app = shown(PrototypeViews.finishedWorkout.copy(isNotSynced = true))
        app.sees("Não sincronizado", "Recordes", "Maior carga: 32 kg × 8", "6.240 kg")
        app.seesTimes("Recorde", 2)
        app.tap("Abrir resumo")
        assertEquals<List<Any>>(listOf(MfpRoute.SavedWorkoutSummary("ses-puxar-1")), app.wentTo)
    }
}
